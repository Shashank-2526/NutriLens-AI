import mongoose from 'mongoose';

const nutrientSchema = new mongoose.Schema(
  {
    calories: { type: Number, default: 0 },
    proteinG: { type: Number, default: 0 },
    carbsG: { type: Number, default: 0 },
    fatG: { type: Number, default: 0 },
    saturatedFatG: { type: Number, default: 0 },
    fiberG: { type: Number, default: 0 },
    sugarG: { type: Number, default: 0 },
    addedSugarG: { type: Number, default: 0 },
    sodiumMg: { type: Number, default: 0 },
    potassiumMg: { type: Number, default: 0 },
    calciumMg: { type: Number, default: 0 },
    ironMg: { type: Number, default: 0 },
    vitaminCMg: { type: Number, default: 0 },
    vitaminDMcg: { type: Number, default: 0 },
    vitaminB12Mcg: { type: Number, default: 0 },
  },
  { _id: false }
);

const foodItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    aliases: [{ type: String, trim: true }],
    localNames: {
      hi: { type: String, trim: true },
      kn: { type: String, trim: true },
    },
    category: { type: String, trim: true, index: true },
    region: { type: String, trim: true },
    servingDescription: { type: String, default: '100g' },
    servingWeightG: { type: Number, default: 100 },
    nutrientsPer100g: { type: nutrientSchema, required: true },
    allergens: [{ type: String, trim: true }],
    source: {
      name: { type: String, required: true },
      url: { type: String },
      datasetId: { type: String },
      version: { type: String },
      license: { type: String },
      isDemoSeed: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

foodItemSchema.index({ name: 'text', aliases: 'text', category: 'text' });

export const FoodItem = mongoose.model('FoodItem', foodItemSchema);
