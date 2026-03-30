import { Types } from "mongoose";

export type Tgift = {
    sender: Types.ObjectId;
    receiver: Types.ObjectId;
    productId: Types.ObjectId;
    orderStatus: 'pending' | 'confirmed' | 'delivered';
    isDeleted : boolean
}