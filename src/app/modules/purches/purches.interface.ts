import { Types } from "mongoose";

export type Tpurchess = {
    purchessType : 'subscription' | 'gift'| 'rings' | 'flowers';
    amount : number;
    userId : Types.ObjectId;
    transectionId: string
    isDeleted : boolean
}