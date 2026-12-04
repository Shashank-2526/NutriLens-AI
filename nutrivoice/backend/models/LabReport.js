import mongoose from 'mongoose';

const extractedMarkerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    normalizedCode: { type: String },
    value: { type: Number },
    rawValue: { type: String },
    unit: { type: String },
    labReferenceRange: { type: String },
    flag: { type: String, enum: ['normal', 'low', 'high', 'critical', 'unknown'], default: 'unknown' },
    confidence: { type: Number, min: 0, max: 1, default: 0.7 },
    explanation: { type: String },
    nutritionalRelevance: { type: String },
    sources: [{ name: String, url: String }],
  },
  { _id: false }
);

const labReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'Laboratory Report' },
    reportDate: { type: Date },
    fileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    storagePath: { type: String, required: true, select: false },
    extractedText: { type: String, select: false },
    parameters: [extractedMarkerSchema],
    aiEducationalSummary: { type: String },
    disclaimer: {
      type: String,
      default:
        'Educational interpretation only. This is not a medical diagnosis or treatment plan. Consult a qualified clinician for clinical review.',
    },
    status: { type: String, enum: ['processed', 'needs_review', 'failed'], default: 'processed' },
  },
  { timestamps: true }
);

export const LabReport = mongoose.model('LabReport', labReportSchema);
