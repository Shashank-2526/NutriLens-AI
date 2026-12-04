import mongoose from 'mongoose';

const nutritionProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    age: { type: Number, min: 10, max: 120, default: 28 },
    gender: { type: String, enum: ['male', 'female', 'other'], default: 'other' },
    heightCm: { type: Number, min: 80, max: 250, default: 170 },
    weightKg: { type: Number, min: 20, max: 350, default: 68 },
    bmi: { type: Number },
    bmiCategory: { type: String },
    activityLevel: {
      type: String,
      enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'],
      default: 'moderate',
    },
    fitnessGoal: {
      type: String,
      enum: ['lose_weight', 'maintain', 'gain_muscle', 'improve_metabolic_health'],
      default: 'maintain',
    },
    dietaryPreferences: [{ type: String, trim: true }],
    allergies: [{ type: String, trim: true }],
    intolerances: [{ type: String, trim: true }],
    regionalPreferences: [{ type: String, trim: true }],
    healthConditions: [{ type: String, trim: true }],
    dailyTargets: {
      calories: { type: Number, default: 2000 },
      proteinG: { type: Number, default: 80 },
      carbsG: { type: Number, default: 250 },
      fatG: { type: Number, default: 65 },
      fiberG: { type: Number, default: 30 },
      sodiumMg: { type: Number, default: 2300 },
    },
    budgetLevel: { type: String, enum: ['low', 'moderate', 'flexible'], default: 'moderate' },
    onboardingCompleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const NutritionProfile = mongoose.model('NutritionProfile', nutritionProfileSchema);
