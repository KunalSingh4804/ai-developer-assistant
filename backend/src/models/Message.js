import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    avatarUrl: { type: String },
    content: { type: String, required: true },
    room: { type: String, default: 'general' },
  },
  { timestamps: true },
);

export default mongoose.models.Message || mongoose.model('Message', messageSchema);
