import { Types } from "mongoose"

export type TrequestList = {
    senderId : Types.ObjectId;
    userId : Types.ObjectId;
}