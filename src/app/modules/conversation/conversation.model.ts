import { model, Schema } from "mongoose";
import { Tconversations, Tmessage } from "./conversation.interface";

const messageSchema = new Schema<Tmessage>({
    conversationId: { type: Schema.Types.ObjectId, ref: 'conversations', required: true },
    sender: { type: Schema.Types.ObjectId, ref: 'usersTrees', required: true },
    messsage: { type: String, required: true },
    readBy: { type: [Schema.Types.ObjectId], ref: 'usersTrees' },
    isDeleted: { type: Boolean, default: false }
}, { timestamps: true, })



const conversationSchema = new Schema<Tconversations>({
    members: { type: [Schema.Types.ObjectId], required: true, ref: 'usersTrees' },
    isDeleted: { type: Boolean, default: false }
}, { timestamps: true })


export const conversationModel = model("conversations", conversationSchema);
export const messageModel = model("messages", messageSchema);