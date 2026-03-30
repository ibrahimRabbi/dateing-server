import { model, Schema } from "mongoose";
import { Tpurchess } from "./purches.interface";

const purchesRecordSchema = new Schema<Tpurchess>({
    purchessType: { type: String, enum: ['subscription', 'gift', 'rings', 'flowers'], required: true },
    amount: { type: Number, required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'usersTrees', required: true },
    transectionId: { type: String, default: null },
    isDeleted: { type: Boolean, default: false }
}, { timestamps: true, strict: 'throw' })

const purchesModel = model('purchesRecord', purchesRecordSchema)

export default purchesModel