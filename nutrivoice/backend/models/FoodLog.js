import mongoose from 'mongoose';

const foodLogItemSchema = new mongoose.Schema(
  {
    foodItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodItem' },
    name: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0.05 },
    unit: { type: String, default: 'serving' },
    weightG: { type: Number, required: true, min: 1 },
    calories: { type: Number, required: true, min: 0 },
    proteinG: { type: Number, default: 0 },
    carbsG: { type: Number, default: 0 },
    fatG: { type: Number, default: 0 },
    fiberG: { type: Number, default: 0 },
    sugarG: { type: Number, default: 0 },
    sodiumMg: { type: Number, default: 0 },
    source: { type: String, default: 'database' },
  },
  { _id: false }
);

const foodLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mealType: { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snack'], default: 'snack', index: true },
    loggedAt: { type: Date, default: Date.now, index: true },
    inputMethod: { type: String, enum: ['text', 'voice', 'search', 'scan'], default: 'text' },
    rawInput: { type: String, trim: true },
    language: { type: String, enum: ['en', 'hi', 'kn'], default: 'en' },
    items: { type: [foodLogItemSchema], required: true },
    totals: {
      calories: { type: Number, default: 0 },
      proteinG: { type: Number, default: 0 },
      carbsG: { type: Number, default: 0 },
      fatG: { type: Number, default: 0 },
      fiberG: { type: Number, default: 0 },
      sugarG: { type: Number, default: 0 },
      sodiumMg: { type: Number, default: 0 },
    },
    confirmedByUser: { type: Boolean, default: true },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

foodLogSchema.index({ userId: 1, loggedAt: -1 });

export const FoodLog = mongoose.model('FoodLog', foodLogSchema);
