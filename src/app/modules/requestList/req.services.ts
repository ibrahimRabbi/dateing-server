import { Request } from 'express';
import { TrequestList } from './req.interface';
import RequestListModel from './req.model';
import mongoose from 'mongoose';
import userModel from '../user/user.model';
import { NotificationModel } from '../notification/notify.model';
import { Tnotification } from '../notification/notify.interface';
import { sendNotification } from '../../helper/PushNotification';




export const createRequestServices = async (req: Request) => {
    const session = await mongoose.startSession();

    try {
        let result: any;

        await session.withTransaction(async () => {

            const data: TrequestList = {
                ...req.body,
                senderId: new mongoose.Types.ObjectId(req?.user?._id),
            };

            // ─── Duplicate Check ───────────────────────────────────────────
            const checkBefore = await RequestListModel.findOne({
                senderId: req?.user?._id,
                userId: req?.body?.userId
            }).session(session);

            const checkBefore2 = await RequestListModel.findOne({
                senderId: req?.body?.userId,
                userId: req?.user?._id
            }).session(session);

            if (checkBefore || checkBefore2) {
                throw new Error("Request already sent");
            }

            // ─── Create Request ────────────────────────────────────────────
            result = await RequestListModel.create([data], { session });

            if (!result?.length) {
                throw new Error("Failed to create request");
            }

            // ─── DB Notification (always create) ──────────────────────────
            await NotificationModel.create(
                [
                    {
                        userId: req?.body?.userId,         // receiver এর কাছে যাবে
                        title: 'Friend Request',
                        message: `${req?.user?.name} sent you a friend request.`,
                        type: 'friend_request',
                        data: {
                            senderId: req?.user?._id,
                            receiverId: req?.body?.userId,
                            requestId: result[0]?._id,     // request reference
                        },
                        navigateTo: '',
                    },
                ],
                { session }
            );

        });

        // ─── FCM Notification (commit এর পরে, optional) ───────────────────
        // transaction এর বাইরে — FCM fail হলে request create affected হবে না
        const receiverUser = await userModel.findById(req?.body?.userId).select('fcmToken');
        if (receiverUser?.fcmToken) {
            await sendNotification(
                receiverUser.fcmToken,
                'Friend Request',
                `${req?.user?.name} sent you a friend request.`,
                {
                    type: 'friend_request',
                    senderId: req?.user?._id?.toString(),
                    requestId: result[0]?._id?.toString(),
                    navigateTo: '',
                }
            ).catch((err) => {
                // ❌ throw করো না — FCM fail হলেও response success হবে
                console.error('FCM notification failed:', err);
            });
        }

        return result[0];

    } catch (error: any) {
        throw new Error(error.message || "Failed to create request");
    }
};




export const acceptRequestServices = async (req: Request) => {
    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        const requestId = req.body?.requestId;
        const notificationId = req.body?.senderId;  // ✅ frontend থেকে আলাদা আসবে

        // ✅ validation
        if (!requestId || !mongoose.Types.ObjectId.isValid(requestId)) {
            throw new Error('Invalid or missing requestId');
        }
        if (!notificationId || !mongoose.Types.ObjectId.isValid(notificationId)) {
            throw new Error('Invalid or missing notificationId');
        }

        // ─── Request খোঁজো ────────────────────────────────────────────────
        const findRequest = await RequestListModel.findById(requestId).session(session);
        if (!findRequest) {
            throw new Error('Request not found');
        }

        // ─── উভয়ের friends array update ──────────────────────────────────
        const [updateSenderField, updateReceiverField] = await Promise.all([
            userModel.findByIdAndUpdate(
                findRequest.senderId,
                { $addToSet: { friends: findRequest.userId } },
                { new: true, session }
            ),
            userModel.findByIdAndUpdate(
                findRequest.userId,
                { $addToSet: { friends: findRequest.senderId } },
                { new: true, session }
            ),
        ]);

        if (!updateSenderField || !updateReceiverField) {
            throw new Error('Sender or receiver user not found');
        }

        // ─── DB Notification create ────────────────────────────────────────
        const notification = await NotificationModel.create(
            [
                {
                    userId: findRequest.senderId,
                    title: 'Friend Request Accepted',
                    message: `${req?.user?.name} accepted your friend request.`,
                    type: 'accept_request',
                    data: {
                        senderId: findRequest.userId,
                        receiverId: findRequest.senderId,
                        requestId: findRequest._id,
                    },
                    navigateTo: '',
                },
            ],
            { session }
        );

        if (!notification?.length) {
            throw new Error('Failed to create notification');
        }

        // ─── পুরনো friend_request notification delete ──────────────────────
        // ✅ frontend থেকে আসা notificationId দিয়ে directly delete
        const deletedNotification = await NotificationModel.findOneAndDelete(
            {userId: notificationId },
            { session }
        );

        if (!deletedNotification) {
            throw new Error('Notification not found');
        }

        // ─── Request delete ────────────────────────────────────────────────
        const deletedRequest = await RequestListModel.findByIdAndDelete(
            requestId,
            { session }
        );

        if (!deletedRequest) {
            throw new Error('Failed to delete request');
        }

        // ─── Commit ───────────────────────────────────────────────────────
        await session.commitTransaction();
        session.endSession();

        // ─── FCM (commit পরে, optional) ───────────────────────────────────
        const senderUser = await userModel.findById(findRequest.senderId).select('fcmToken');
        if (senderUser?.fcmToken) {
            await sendNotification(
                senderUser.fcmToken,
                'Friend Request Accepted',
                `${req?.user?.name} accepted your friend request.`,
                {
                    type: 'accept_request',
                    senderId: findRequest.userId.toString(),
                    requestId: requestId,
                    navigateTo: '',
                }
            ).catch((err) => {
                console.error('FCM notification failed:', err);
            });
        }

        return {
            senderUpdated: updateSenderField,
            receiverUpdated: updateReceiverField,
            deletedRequest,
        };

    } catch (err: any) {
        await session.abortTransaction();
        session.endSession();
        throw new Error(err.message || 'Failed to accept request');
    }
};





