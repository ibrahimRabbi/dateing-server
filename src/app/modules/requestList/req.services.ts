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
                senderId: req?.user?._id,
                ...req.body
            };

            const checkBefore = await RequestListModel.findOne({ senderId: req?.user?._id, userId: req?.body?.userId }).session(session);

            const checkBefore2 = await RequestListModel.findOne({ senderId: req?.body?.userId, userId: req?.user?._id }).session(session);

            if (checkBefore || checkBefore2) {
                throw new Error("request already sent");
            }



            const gettingSentUser = await userModel.findById(req?.body?.userId).session(session);

            if (!gettingSentUser?.fcmToken) {
                throw new Error("unauthorized user to send notification");
            }

            result = await RequestListModel.create([data], { session });
            if (!result?.length) {
                throw new Error("Failed to create request");
            }


            const notiFictionData: Partial<Tnotification> = {
                userId: req?.body?.userId,
                title: "New Friend Request",
                message: `${req?.user?.name} sent you a friend request.`,
                type: "friend_request",
                data: {
                    requestId: result[0]?._id
                },
                navigateTo: '',
            }


            await sendNotification(
                gettingSentUser?.fcmToken,
                "New Friend Request",
                `${req?.user?.name} sent you a friend request.`,
                {
                    type: "friend_request",
                    requestId: result[0]?._id,
                    senderId: req?.user?._id.toString(),
                    receiverId: req?.body?.userId.toString(),
                    navigateTo: '',
                }
            );

            const notification = await NotificationModel.create([notiFictionData], { session });

            if (!notification?.length) {
                throw new Error("Failed to create notification");
            }
        });
        await session.commitTransaction();
        session.endSession();
        return result[0];

    } catch (error: any) {
        // await session.abortTransaction();
        // session.endSession();
        throw new Error(error.message || "Failed to create request");
    }
};


export const acceptRequestServices = async (req: Request) => {
    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        const requestId = req.body?.requestId;
        const notificationId = req.body?.notificationId


        const findRequest = await RequestListModel.findById(requestId).session(session);
        if (!findRequest) {
            throw new Error('Request not found');
        }

        const updateSenderField = await userModel.findByIdAndUpdate(
            findRequest.senderId,
            { $push: { friends: findRequest.userId } },
            { new: true, session }
        );

        const updateReceiverField = await userModel.findByIdAndUpdate(
            findRequest.userId,
            { $push: { friends: findRequest.senderId } },
            { new: true, session }
        );


        const deletedRequest = await RequestListModel.findByIdAndDelete(requestId).session(session);
        const deletedNotification = await NotificationModel.findOneAndDelete({
            'data.requestId': new mongoose.Types.ObjectId(requestId)
        }).session(session);


        const senderUser = await userModel.findById(findRequest?.senderId).session(session);

        if (senderUser?.fcmToken) {
            throw new Error("unauthorized user to send notification");
        }

        if (senderUser?.fcmToken) {
            await sendNotification(
                senderUser?.fcmToken,
                "Friend Request Accepted",
                `${req?.user?.name} accepted your friend request.`,
                {
                    type: "friend_request",
                    senderId: findRequest.userId.toString(),
                    navigateTo: ''
                }
            );
        }



        const notification = await NotificationModel.create(
            [
                {
                    userId: findRequest.senderId,
                    title: "Friend Request Accepted",
                    message: `${req?.user?.name} accepted your friend request.`,
                    type: "accept_request",
                    data: {
                        senderId: findRequest.userId,
                        receiverId: findRequest.senderId
                    }
                }
            ],
            { session }
        );

        if (!notification?.length) {
            throw new Error("Failed to create notification");
        }
        await session.commitTransaction();
        session.endSession();

        return {
            senderUpdated: updateSenderField,
            receiverUpdated: updateReceiverField,
            deletedRequest: deletedRequest
        };
    } catch (err: any) {
        await session.abortTransaction();
        session.endSession();
        throw new Error(err.message || 'Failed to accept request');
    }
};





