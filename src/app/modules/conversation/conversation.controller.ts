import { Server, Socket } from "socket.io";
import { Tconversations, Tmessage } from "./conversation.interface";
import { conversationModel, messageModel } from "./conversation.model";
import { catchAsync } from "../../helper/catchAsync";
import { NextFunction, Request, Response } from "express";
import status from "http-status";
// import { sendNotification } from "../../helper/PushNotification";
// import userModel from "../user/user.model";




export const conversationController = (io: Server, socket: Socket) => {

    socket.on('checkingAndjoinConversationRoom', async (payload) => {

        const conversationData: Tconversations = {
            members: [payload.senderId, payload.reciverId],
            isDeleted: false,
        }
        const members = [payload.senderId, payload.reciverId].sort();
        const checkExistancy = await conversationModel.findOne({ members: { $all: members } })

        if (!checkExistancy) {
            const createCoversation = await conversationModel.create(conversationData)
            socket.join(createCoversation._id.toString())
            socket.emit("joinedConversationRoom", { conversationId: createCoversation._id })
        } else {
            socket.join(checkExistancy._id.toString())
            socket.emit("joinedConversationRoom", { conversationId: checkExistancy._id })
        }
    })

    socket.on('sendMessage', async (payload) => {

        const messageData: Partial<Tmessage> = {
            conversationId: payload?.conversationId,
            sender: payload?.senderId,
            messsage: payload?.message,
            readBy: [payload.senderId],
        }

        const createMessage = await messageModel.create(messageData)

        if (createMessage) {
            // ✅ conversation room এ emit করো যাতে শুধু conversation এ থাকা member গুলো receiveMessage event পায়
            io.to(payload?.conversationId).emit("receiveMessage", { messageData: createMessage });

            const conversation: any = await conversationModel.findById(payload?.conversationId)

            // ✅ প্রতিটা member কে conversation list update পাঠাও
            for (const memberId of conversation.members as any) {
                const memberIdStr = memberId.toString();
                const isSender = memberIdStr === payload?.senderId.toString();

                // ✅ Sender এর unreadCount = 0, receiver এর জন্য count করো
                const unreadCount = isSender
                    ? 0
                    : await messageModel.countDocuments({
                        conversationId: conversation._id,
                        readBy: { $ne: memberId },
                        sender: { $ne: memberId }
                    });

                // ✅ Personal room এ emit — userId দিয়ে join করা আছে তাই কাজ করবে
                io.to(memberIdStr).emit("conversationUpdated", {
                    conversationId: conversation._id.toString(),
                    lastMessage: createMessage,
                    unreadCount,
                });
            }
        }
    })






    socket.on('getMessage', async (payload) => {
        const findConversation = await messageModel.find({ conversationId: payload?.conversationId })
        if (findConversation) {
            socket.emit("loadMessage", findConversation);
        }
    })
}





export const fetchAllConversationController = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {

        const conversations = await conversationModel
            .find({ members: { $in: [req.user?._id] } })
            .populate('members', 'name email profileImage');

        const conversationsWithLastMessage = await Promise.all(
            conversations.map(async (conv) => {
                const lastMessage = await messageModel
                    .findOne({ conversationId: conv._id })
                    .sort({ createdAt: -1 })
                    .lean();

                // ✅ Initial load এ unread count যোগ করো
                const unreadCount = await messageModel.countDocuments({
                    conversationId: conv._id,
                    readBy: { $ne: req.user?._id },
                    sender: { $ne: req.user?._id }
                });

                return {
                    ...conv.toObject(),
                    lastMessage: lastMessage || null,
                    unreadCount,
                };
            })
        );

        // ✅ Latest message অনুযায়ী sort করো
        const sorted = conversationsWithLastMessage.sort((a: any, b: any) => {
            const timeA = a.lastMessage?.createdAt
                ? new Date(a.lastMessage.createdAt).getTime()
                : new Date((a as any).createdAt).getTime();
            const timeB = b.lastMessage?.createdAt
                ? new Date(b.lastMessage.createdAt).getTime()
                : new Date((b as any).createdAt).getTime();
            return timeB - timeA;
        });

        res.status(status.OK).json({
            success: true,
            status: status.OK,
            message: "Conversations retrieved successfully",
            data: sorted,
        });
    }
);


// export const fetchAllConversationController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

//     const checkExistancy = await conversationModel.find({ members: { $in: req?.user?._id } }).populate('members','name email profileImage')

//     if (!checkExistancy) {
//         throw new Error("conversation not Found")
//     }
//     res.status(status.OK).json({
//         sucess: true,
//         status: status.OK,
//         message: "conversation retrived successfully",
//         data: checkExistancy
//     })
// })

// const findSender = await userModel.findById(payload?.senderId)
// await sendNotification(
//     payload?.userFcmToken,
//     "sent message",
//     `${findSender?.name} sent you a new message`,
//     {
//         type: 'message',
//         senderId: payload?.senderId,
//         navigateTo: '',
//     }
// );