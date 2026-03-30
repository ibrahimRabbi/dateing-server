import { RequestHandler } from "express";
import { catchAsync } from "../../helper/catchAsync";
import { NotificationModel } from "./notify.model";
import status from "http-status";



export const getAllNotifications: RequestHandler = catchAsync(async (req, res, next) => {

     const pageNumber: number = parseInt(req?.query?.page as string) || 1
    const limitValue: number = parseInt(req.query?.limit as string) || 2
    const skipValue = (pageNumber - 1) * limitValue

    const notifications = await NotificationModel.find({ userId: req.user?._id }).skip(skipValue).sort({ createdAt: -1 }).limit(limitValue);
    res.status(200).json({
        success: true,
        status: status.OK,
        message: "Notifications fetched successfully",
        data: notifications
    });
})


export const deleteNotifications: RequestHandler = catchAsync(async (req, res, next) => {

    const notifications = await NotificationModel.findByIdAndDelete(req.params?.id)
    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: "Notifications deleted successfully",
        data: notifications
    });
})

export const countlNotifications: RequestHandler = catchAsync(async (req, res, next) => {
    const notificationCount = await NotificationModel.countDocuments({ userId: req.user?._id, read:{$ne:true} })
   
    res.status(200).json({
        success: true,
        status: status.OK,
        message: "Notifications count successfully",
        count : notificationCount
    });
})

export const markNotificationAsRead: RequestHandler = catchAsync(async (req, res, next) => {

    const notification = await NotificationModel.findByIdAndUpdate(req.params.id, { read: true }, { new: true });
    if (!notification) {
        throw new Error("Notification not found");
    }

    res.status(200).json({
        success: true,
        status: status.OK,
        message: "Notification marked as read successfully",
        data: notification
    });
})



// export const sendNotification = async (fcmToken: string, title: string, body: string, data: Record<string, string> = {}) => {

//     const message = {
//         notification: {
//             title: title,
//             body: body
//         },
//         data: data,
//         token: fcmToken
//     };

//     const response = await firebaseAdmin.messaging().send(message);

//     return { success: true, response };

// };