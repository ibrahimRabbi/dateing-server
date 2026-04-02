import mongoose, { Schema } from "mongoose";
import { TSetting } from "./settings.interface";

const settingSchema = new Schema<TSetting>({
    setting_title: {
        type: String,
        enum: {
            values: ['privacy policy', 'terms and conditions', 'about us', 'delete account'],
            message: '{VALUE} is not a valid setting title'
        },
        required: true, unique: true
    },
    value: { type: Schema.Types.Mixed, default: '', required: true },
    queryField : { type: String, enum : ['about','terms','privacy','delete_account'], required: true, unique: true }
}, {
    timestamps: true,
})

export const SettingsModel = mongoose.model<TSetting>('Settings', settingSchema);