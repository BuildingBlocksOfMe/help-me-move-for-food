import mongoose, { Schema, Document } from 'mongoose';

export interface IApplication extends Document {
  postId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  message: string;
  createdAt: Date;
  updatedAt: Date;
}

const applicationSchema = new Schema<IApplication>(
  {
    postId: {
      type: Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'cancelled'],
      default: 'pending',
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// 1つの投稿に対して1ユーザーは1つの応募のみ
applicationSchema.index({ postId: 1, userId: 1 }, { unique: true });
applicationSchema.index({ userId: 1 });
applicationSchema.index({ postId: 1, status: 1 });

export default mongoose.model<IApplication>('Application', applicationSchema);

