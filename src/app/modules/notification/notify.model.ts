import mongoose, { Schema } from 'mongoose';
import { Tnotification } from './notify.interface';

// export interface NotificationDocument extends Notification, Document {
//   id: string;
// }

const notificationSchema= new Schema<Tnotification>(
  {
    userId: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      required: true,
      enum: [
        'promotion',
        'order_status',
        'payment',
        'system',
        'subscription',
        'general',
        'alert',
        'send_gift',
        'post_like',
        'post_comment',
        'comment_reply',
        'new_follower',
        'mention',
        'message',
        'friend_request',
        'accept_request',
        'post_share'
      ],
      default: 'general'
    },
   data: {
  type: Schema.Types.Mixed,
  default: {}
},
    navigateTo : {type:String, default:''},
    read: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,  
    // toJSON: {
    //   transform: function (doc, ret) {
    //     ret?._id = ret._id.toString();
    //     delete ret._id;
    //     delete ret.__v;
    //     return ret;
    //   }
    // }
  }
);

 
notificationSchema.index({ userId: 1, read: 1 });
notificationSchema.index({ createdAt: -1 });  

export const NotificationModel = mongoose.model(
  'notifications',
  notificationSchema
);