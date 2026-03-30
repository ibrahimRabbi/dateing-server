import { Types } from "mongoose"

export type Tmessage = {
    sender : Types.ObjectId;
    conversationId : Types.ObjectId
    messsage: string,
    readBy : Types.ObjectId[];
    isDeleted : boolean
}

export type Tconversations = {
    members: Types.ObjectId[];
    isDeleted?: boolean;
}