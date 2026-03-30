import mongoose, { Schema } from 'mongoose';
import { TrequestList } from './req.interface';

const requestListSchema = new Schema<TrequestList>(
  {
    senderId: {
      type: Schema.Types.ObjectId,
      required: [true, 'sender id is required'],
      ref: 'usersTrees'
    },
    userId: {
      type: Schema.Types.ObjectId,
      required: [true, 'userId is required'],
      ref: 'usersTrees',
    },
  },
 
);

 
const RequestListModel = mongoose.model<TrequestList>('requestLists', requestListSchema);

export default RequestListModel;