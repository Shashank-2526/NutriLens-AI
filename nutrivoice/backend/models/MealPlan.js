import mongoose from 'mongoose';

const plannedMealSchema = new mongoose.Schema(
  {
    mealType: { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snack'], required: true },
    name: { type: String, required: true },
    description: { type: String },
    ingredients: [{ name: String, quantity: String, weightG: Number }],
    nutrition: {
      calories: { type: Number, default: 0 },
      proteinG: { type: Number, default: 0 },
      carbsG: { type: Number, default: 0 },
      fatG: { type: Number, default: 0 },
      fiberG: { type: Number, default: 0 },
    },
    substitutions: [{ type: String }],
  },
  { _id: true }
);

const mealPlanDaySchema = new mongoose.Schema(
  {
    dayNumber: { type: Number, required: true },
    dayLabel: { type: String, required: true },
    meals: [plannedMealSchema],
    dailyTotals: {
      calories: Number,
      proteinG: Number,
      carbsG: Number,
      fatG: Number,
      fiberG: Number,
    },
  },
  { _id: false }
);

const mealPlanSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'Personalized Meal Plan' },
    durationDays: { type: Number, enum: [1, 7], default: 1 },
    targets: {
      calories: Number,
      proteinG: Number,
      carbsG: Number,
      fatG: Number,
    },
    preferencesSnapshot: {
      dietaryPreferences: [String],
      allergies: [String],
      regionalPreferences: [String],
      budgetLevel: String,
    },
    days: [mealPlanDaySchema],
  },
  { timestamps: true }
);

export const MealPlan = mongoose.model('MealPlan', mealPlanSchema);
