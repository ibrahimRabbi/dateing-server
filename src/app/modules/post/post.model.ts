import mongoose, { Schema } from 'mongoose';
import { Tcomments, TLike, Tpost } from './post.interface';

const commentSchema = new Schema<Tcomments>({
  content: {
    type: String,
    required: [true, 'Comment text is required'],
    trim: true,
    minlength: [1, 'Comment must be at least 1 character long'],
    maxlength: [500, 'Comment cannot exceed 500 characters'],
  },
 commentorId: {
    type: Schema.Types.ObjectId,
    required: [true, 'User ID for comment is required'],
    ref: 'usersTrees',
  }
}, { _id: false, timestamps: true });



const likeSchema = new Schema<TLike>({
  perform: {
    type: String,
    enum: ['like', 'dislike'],
    required: [true, 'Like action is required'],
  },
  performerId: {
    type: Schema.Types.ObjectId,
    required: [true, 'User ID for like is required'],
    ref: 'usersTrees',
  }
}, { _id: false });


const postSchema = new Schema<Tpost>({
  userId: {
    type: Schema.Types.ObjectId,
    required: [true, 'User ID is required'],
    ref: 'usersTrees',
  },
  caption: {
    type: String,
    required: [true, 'Caption is required'],
    trim: true,
    minlength: [1, 'Caption must be at least 1 character long'],
    maxlength: [500, 'Caption cannot exceed 500 characters'],
  },
  images: {
    type: [{
      type: String,
      validate: {
        validator: function (value: string) {
          return /^(https?:\/\/.*\.(?:png|jpg|jpeg|gif|webp))$/.test(value);
        },
        message: 'Invalid image URL format',
      }
    }],
    required: [true, 'At least one image is required'],
    validate: {
      validator: function (images: string[]) {
        return images && images.length > 0;
      },
      message: 'Post must have at least one image'
    }
  },
  likes: {type : [likeSchema], default: []},
  comments: [commentSchema],
  isDeleted: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

const PostModel = mongoose.model<Tpost>('posts', postSchema);

export default PostModel;