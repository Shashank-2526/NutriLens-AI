import mongoose from 'mongoose';

const knowledgeDocumentSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ['food_nutrition', 'laboratory', 'dietary_guideline', 'user_record'],
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    chunkIndex: { type: Number, default: 0 },
    metadata: {
      sourceName: { type: String, required: true },
      sourceUrl: { type: String },
      version: { type: String },
      publishedDate: { type: String },
      license: { type: String },
      tags: [{ type: String }],
    },
    embedding: { type: [Number], default: [] },
  },
  { timestamps: true }
);

knowledgeDocumentSchema.index({ title: 'text', content: 'text' });

export const KnowledgeDocument = mongoose.model('KnowledgeDocument', knowledgeDocumentSchema);
