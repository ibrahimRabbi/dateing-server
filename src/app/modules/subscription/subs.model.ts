import mongoose, { Schema } from 'mongoose';
import { Tsubscription } from './subs.interface';

const subscriptionSchema = new Schema<Tsubscription>({
    plan: {
        type: String,
        enum: {
            values: ['premium', 'basic', 'trial'],
            message: '{VALUE} is invalid subscription plan',
        },
        unique : true,
        required: [true, 'Subscription plan is required'],
    },
    plan_key: {
        type: String,
        enum: {
            values: ['free_trial_plan', 'premium_plan', 'vip_plan'],
            message: '{VALUE} is invalid subscription plan key',
        },
        unique : true,
        required: [true, 'Subscription plan key is required'],
    },
    duration: {
        type: Number,
        enum: {
            values: [7, 30, 365],
            message: '{VALUE} is invalid subscription duration',
        },
        required: [true, 'Subscription duration is required'],
    },
    price: {
        type: Number,
        required: [true, 'Subscription price is required'],
        min: [0, 'Price cannot be negative'],
        unique : true,
    },
   features: {
        type: [String],
        required: [true, 'Subscription description is required'],
    },

    rings: {
        type: Schema.Types.Mixed,
        enum: {
            values: [1, 3, 'unlimited'],
            message: '{VALUE} is invalid number of rings',
        },
        required: [true, 'Number of rings is required'],
        min: [1, 'Rings cannot be negative'],
    },

    flowers: {
        type: Schema.Types.Mixed,
        enum: {
            values: [1, 3, 'unlimited'],        
            message: '{VALUE} is invalid number of flowers',
        },
        required: [true, 'Number of flowers is required'],
        min: [1, 'Flowers cannot be negative'],
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true, strict: 'throw' });

const subscriptionModel = mongoose.model<Tsubscription>('Subscription', subscriptionSchema);

export default subscriptionModel;