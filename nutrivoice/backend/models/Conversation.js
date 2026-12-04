import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant', 'tool', 'system'], required: true },
    content: { type: String, required: true },
    language: { type: String, enum: ['en', 'hi', 'kn'], default: 'en' },
    inputMode: { type: String, enum: ['text', 'voice'], default: 'text' },
    toolCalls: [{ name: String, arguments: mongoose.Schema.Types.Mixed, resultSummary: String }],
    citations: [{ title: String, source: String, url: String }],
    audioUrl: { type: String },
    pendingConfirmation: {
      type: {
        action: String,
        payload: mongoose.Schema.Types.Mixed,
      },
      default: null,
    },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const conversationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'New Nutrition Session' },
    language: { type: String, enum: ['en', 'hi', 'kn'], default: 'en' },
    messages: [messageSchema],
    lastMessageAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export const Conversation = mongoose.model('Conversation', conversationSchema);
