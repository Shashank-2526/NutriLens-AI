import mongoose from 'mongoose';

const labParameterSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    aliases: [{ type: String, trim: true }],
    defaultUnit: { type: String, required: true },
    category: { type: String, trim: true },
    referenceIntervals: [
      {
        population: { type: String, default: 'adult' },
        min: { type: Number },
        max: { type: Number },
        unit: { type: String },
        source: { type: String },
      },
    ],
    educationalSummary: { type: String },
    nutritionalRelevance: { type: String },
    authoritativeSources: [
      {
        name: { type: String },
        url: { type: String },
      },
    ],
  },
  { timestamps: true }
);

export const LabParameter = mongoose.model('LabParameter', labParameterSchema);
