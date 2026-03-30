import mongoose, { Schema } from 'mongoose';
import validator from 'validator';
import { TtempUser } from './tempSave.interface';




const TempUserSchema = new Schema<TtempUser>({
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
        validate: [validator.isEmail, 'Invalid email format'],
    },
    phoneNumber: {
        type: String,
        default: null,
        match: [/^\d{11,13}$/, 'Phone number must be at least 11 digits'],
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

}, { timestamps: true, strict: 'throw' });



const TempuserModel = mongoose.model<TtempUser>('tempUsers', TempUserSchema);


export default TempuserModel;