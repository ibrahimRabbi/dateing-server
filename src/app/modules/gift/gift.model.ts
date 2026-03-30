import mongoose, { Schema } from "mongoose";
import { Tgift } from "./gift.interface";

const giftSchema = new Schema<Tgift>({
    sender: { type: Schema.Types.ObjectId, ref: 'usersTrees', required: true },
    receiver: { type: Schema.Types.ObjectId, ref: 'usersTrees', required: true },
    productId: {
        type: Schema.Types.ObjectId,
        required: [true, 'Product ID is required'],
        ref: 'products',
    },
    orderStatus: {
        type: String,
        enum: {
            values: ['pending', 'confirmed', 'delivered'],
            message: `{VALUE} is not valid enum`
        },
        default: 'pending'
    },
    isDeleted: { type: Boolean, default: false }
}, { timestamps: true, strict: 'throw' });

export const giftModel = mongoose.model<Tgift>('gifts', giftSchema);