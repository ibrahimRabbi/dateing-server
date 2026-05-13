import mongoose, {Schema } from 'mongoose';
import validator from 'validator';
import { Taddress, Tuser } from './user.interface';

const addressSchema = new Schema<Taddress>({
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }
}, { _id: false });



const userSchema = new Schema<Tuser>({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [3, 'Name must be at least 3 characters'],
        maxlength: [100, 'Name cannot exceed 100 characters'],
    },

    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: [true, 'user already exists, Email must be unique'],
        validate: [validator.isEmail, 'Invalid email format'],
    },

    phoneNumber: {
        type: String,
        unique: true,
        required : true
        // match: [/^\d{11,13}$/, 'Phone number must be at least 11 digits'],
    },

    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters'],
        match: [
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/,
            'Password must include uppercase, lowercase, number, and special character'
        ],

    },

    profileImage: {
        type: String,
        default: null
    },

    photos: [{
        type: String,
        validate: {
            validator: function (value: string) {
                return /^(https?:\/\/.*\.(?:png|jpg|jpeg|gif|webp))$/.test(value);
            },
            message: 'Invalid photo URL',
        },
        default: []
    }],

    address: {
        type: addressSchema,
        required: true,
        default: {
            type: 'Point',
            coordinates: [0, 0]
        }
    },

    birthday: {
        type: Date,
        default: null,
    },

    age: {
        type: Number,
        default: null
    },

    gender: {
        type: String,
        enum: ['male', 'female'],
        default : null
    },

    height: {
        unit: {
            type: String,
            enum: {
                values: ['cm', 'ft'],
                message: '{VALUE} is not a valid height unit',
            },
            default: 'cm'
        },
        value: {
            type: String,
            default: '0',
        },
    },

    aboutMe: {
        type: String,
        default: null
    },

    socialLinks: {
        facebook: String,
        twitter: String,
        instagram: String,
        linkedIn: String,
        pinterest: String,
        youtube: String,
        website: String,
    },

    orientation: {
        type: String,
        enum: ['loseWeight', 'maintainWeight', 'gainWeight', 'notSpecified'],
        default: null
    },

    relationshipStatus: {
        type: String,
        enum: ['single', 'married', 'complicated', 'preferNotToSay', 'divorced', 'widowed', 'separated', 'inARelationship', 'engaged'],
        default: null
    },

    savedUser: { type: [Schema.Types.ObjectId], ref: 'usersTrees', default: [] },
    friends: { type: [Schema.Types.ObjectId], ref: 'usersTrees', default: [] },
    blockedUsers: [{
        type: Schema.Types.ObjectId,
        ref: 'usersTrees',

    }],

    blockedMe: [{
        type: Schema.Types.ObjectId,
        ref: 'usersTrees',
    }],

    planType: {
        type: String,
        enum: {
            values: ['basic', 'premium', 'trial'],
            message: '{VALUE} is not a valid plan type',
        },
        default: 'trial'
    },
    plan_key: {
        type: String,
        enum: {
            values: ['free_trial_plan', 'premium_plan', 'vip_plan'],
            message: '{VALUE} is not a valid plan key',
        },
        default: 'free_trial_plan'
    },

    expiredAt: {
        type: Date,
        default: null,
    },

    subscriptionStatus: {
        type: String,
        enum: {
            values: ['active', 'inactive'],
            message: '{VALUE} is not a valid subscription status',
        },
        default: 'inactive'
    },

    transectionId: {
        type: String,
        default: null,
    },
    rings: {
        type: Schema.Types.Mixed,
        enum: {
            values: [1, 3, 'unlimited'],
            message: '{VALUE} is not a valid rings option',
        },
        default: 1,
    },

    flowers: {
        type: Schema.Types.Mixed,
        enum: {
            values: [1, 3, 'unlimited'],
            message: '{VALUE} is not a valid flowers option',
        },
        default: 1,
    },
    like: { type: [Schema.Types.ObjectId], ref: 'usersTrees', default:[] },
    likedMe : { type: [Schema.Types.ObjectId], ref: 'usersTrees', default:[] },
    dislike: { type: [Schema.Types.ObjectId], ref: 'usersTrees', default:[] },
    dislikedMe : { type: [Schema.Types.ObjectId], ref: 'usersTrees', default:[] },
    fcmToken: {
    type: String,
    unique: true,
    sparse: true,  // ✅ null হলে unique check skip করবে
    default: null,
},

    role: {
        type: String,
        required: [true, 'Role is required'],
        enum: {
            values: ['user', 'admin'],
            message: '{VALUE} is not valid role',
        },
        default: 'user'
    },

    isDeleted: {
        type: Boolean,
        default: false,
    },
    isEmailVerified: {
        type: Boolean,
        default: false,
    },

    isActive: {
        type: Boolean,
        default: true,
    },

    isCompelete: {
        type: Boolean,
        default: true,
    },

}, { timestamps: true, strict: 'throw' });





userSchema.index({ address: '2dsphere' });
// userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ phoneNumber: 1 }, { unique: true });
userSchema.index({ role: 1 });
userSchema.index({ isDeleted: 1 });
// userSchema.index({ planType: 1 });
userSchema.index({ createdAt: -1 });

const userModel = mongoose.model<Tuser>('usersTrees', userSchema);


export default userModel;
 