import mongoose, { Schema } from 'mongoose';
import { TStore } from './store.interface';

const storeSchema = new Schema<TStore>({
    title: {
        type: String,
        enum : {
            values : ['flowers' , "rings"],
            message : `{VALUE} is not valid title`
        }
    },
    price: {
        type: String,
        required: [true, 'Price is required'],
        trim: true,
    },
    image: {
        type: String,
        required: [true, 'Image is required'],
        validate: {
            validator: function (value: string) {
                return /^(https?:\/\/.*\.(?:png|jpg|jpeg|gif|webp|bmp))$/.test(value);
            },
            message: 'Invalid image URL',
        },
    },

    isDeleted: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true, strict:'throw' });




const productsModel = mongoose.model<TStore>('products', storeSchema);

export default productsModel;