import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['code_analysis', 'code_review', 'documentation', 'pr_summary'],
      required: true,
    },
    title: { type: String, required: true },
    content: { type: String, required: true },
    repository: { type: String },
    status: { type: String, enum: ['draft', 'saved', 'ready', 'queued'], default: 'saved' },
    metadata: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true },
);

export default mongoose.models.Report || mongoose.model('Report', reportSchema);
