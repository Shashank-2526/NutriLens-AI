import mongoose from 'mongoose';

const userMemorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: {
      type: String,
      enum: ['preference', 'allergy', 'goal', 'habit', 'report_summary', 'meal_pattern'],
      default: 'preference',
    },
    key: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    confidence: { type: Number, min: 0, max: 1, default: 0.9 },
    approvedByUser: { type: Boolean, default: true },
    sourceConversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation' },
  },
  { timestamps: true }
);

userMemorySchema.index({ userId: 1, category: 1 });

export const UserMemory = mongoose.model('UserMemory', userMemorySchema);
