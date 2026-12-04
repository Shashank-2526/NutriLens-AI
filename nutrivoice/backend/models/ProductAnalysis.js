import mongoose from 'mongoose';

const productAnalysisSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    productName: { type: String, default: 'Scanned Packaged Food' },
    brand: { type: String },
    barcode: { type: String, index: true },
    source: { type: String, enum: ['ocr', 'open_food_facts', 'manual'], default: 'ocr' },
    rawOcrText: { type: String },
    servingSize: { type: String, default: '100g' },
    nutritionPer100g: {
      calories: { type: Number, default: null },
      proteinG: { type: Number, default: null },
      carbsG: { type: Number, default: null },
      sugarG: { type: Number, default: null },
      addedSugarG: { type: Number, default: null },
      fatG: { type: Number, default: null },
      saturatedFatG: { type: Number, default: null },
      fiberG: { type: Number, default: null },
      sodiumMg: { type: Number, default: null },
    },
    uncertainFields: [{ type: String }],
    ingredients: [{ type: String }],
    allergensDetected: [{ type: String }],
    score: {
      total: { type: Number, min: 0, max: 100 },
      grade: { type: String, enum: ['A', 'B', 'C', 'D', 'E'] },
      breakdown: [
        {
          criterion: String,
          impact: Number,
          reason: String,
        },
      ],
    },
    aiExplanation: { type: String },
    healthierAlternatives: [
      {
        name: String,
        brand: String,
        barcode: String,
        reason: String,
        url: String,
      },
    ],
  },
  { timestamps: true }
);

export const ProductAnalysis = mongoose.model('ProductAnalysis', productAnalysisSchema);
