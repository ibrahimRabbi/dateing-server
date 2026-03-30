import { RequestHandler } from "express";
import status from "http-status";
import { catchAsync } from "../../helper/catchAsync";
import userModel from "../user/user.model";
import { giftModel } from "./gift.model";
import productsModel from "../store/store.model";
import { sendNotification } from "../../helper/PushNotification";
import { NotificationModel } from "../notification/notify.model";
import mongoose from "mongoose";



export const sendGiftController: RequestHandler = catchAsync(async (req, res) => {
    const session = await mongoose.startSession();

    try {
        await session.withTransaction(async () => {

            // 1️⃣ Check user balance
            const checkBalance = await userModel
                .findById(req.user?._id)
                .select("flowers rings")
                .session(session);

            if (!checkBalance) {
                throw new Error("User not found");
            }

            // 2️⃣ Find product
            const findProduct = await productsModel.findById(req.body.productId).session(session);
            if (!findProduct) {
                throw new Error("Product not found");
            }

            // 3️⃣ Check if user has enough balance
            const productTitle = findProduct.title;
            const userBalance = (checkBalance as any)[productTitle];

            if (userBalance === 0) {
                throw new Error("Insufficient balance to send gift");
            }

            // 4️⃣ Create gift
            const sending = await giftModel.create(
                [
                    {
                        sender: req.user?._id,
                        ...req.body,
                    },
                ],
                { session }
            );

            if (!sending.length) {
                throw new Error("Failed to send gift");
            }

            // 5️⃣ Deduct balance (if not unlimited)
            if (userBalance !== "unlimited") {
                (checkBalance as any)[productTitle] -= 1;
                await checkBalance.save({ session });
            }

            // 6️⃣ Find receiver
            const gettingSentUser = await userModel.findById(req.body.receiver).session(session);
            if (!gettingSentUser) {
                throw new Error("Receiver user not found");
            }

            // 7️⃣ Prepare notification
            const notificationData = {
                userId: req.body.receiver,
                title: "Gift sent",
                message: `${req.user?.name} sent you a gift.`,
                type: "send_gift",
                data: {
                    senderId: req.user?._id,
                    receiverId: req.body.receiver,
                },
            };

            // 8️⃣ Send push notification
            await sendNotification(
                gettingSentUser.fcmToken,
                "New Gift",
                `${req.user?.name} sent you a gift.`,
                {
                    type: "gift",
                    senderId: req.user?._id.toString(),
                    receiverId: req.body.receiver.toString(),
                }
            );

            // 9️⃣ Save notification
            const notification = await NotificationModel.create([notificationData], { session });
            if (!notification.length) {
                throw new Error("Failed to create notification");
            }

            // ✅ Success response
            res.status(status.OK).json({
                status: status.OK,
                success: true,
                message: "Gift sent successfully",
                data: sending[0],
            });
        });
    } catch (error: any) {
        session.endSession();
        throw new Error(error.message || "Failed to send gift");
    }
});



export const getMyGiftsController: RequestHandler = catchAsync(async (req, res) => {

    const sending = await giftModel.find({ receiver: req.user?._id }).populate("sender", "name email profileImage");

    if (!sending) {
        throw new Error("No gifts found");
    }

    res.status(status.OK).json({
        status: status.OK,
        success: true,
        message: "my gift retrieved successfully",
        data: sending
    });
})


export const getAllGiftsForAdminController: RequestHandler = catchAsync(async (req, res) => {

    if (req?.user?.role !== 'admin') {
        throw new Error('unauthorized to get list')
    }

    const allGift = await giftModel.find({ isDeleted: { $ne: true } }).sort({ createdAt: -1 });


    if (!allGift) {
        throw new Error("No gifts found");
    }

    res.status(status.OK).json({
        status: status.OK,
        success: true,
        message: "sent gift retrieved successfully",
        data: allGift
    });
})



export const updateGiftsController: RequestHandler = catchAsync(async (req, res) => {

    if (req?.user?.role !== 'admin') {
        throw new Error('unauthorized to get list')
    }

    const updating = await giftModel.findByIdAndUpdate(req?.params?.id, req.body, { new: true, context: 'query', runValidators: true })

    if (!updating) {
        throw new Error("faild to updated order status");
    }

    res.status(status.OK).json({
        status: status.OK,
        success: true,
        message: "sent gift retrieved successfully",
        data: updating
    });
})

export const deleteGiftsController: RequestHandler = catchAsync(async (req, res) => {

    if (req?.user?.role !== 'admin') {
        throw new Error('unauthorized to get list')
    }

    const updating = await giftModel.findByIdAndUpdate(req?.params?.id, { isDeleted: true }, { new: true, context: 'query', runValidators: true })

    if (!updating) {
        throw new Error("faild to delete order");
    }

    res.status(status.OK).json({
        status: status.OK,
        success: true,
        message: "order deleted successfully",
        data: updating
    });
})