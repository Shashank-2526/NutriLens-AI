import express from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { NutritionProfile } from '../models/NutritionProfile.js';
import { UserMemory } from '../models/UserMemory.js';
import { calculateBMI, calculateDailyTargets } from '../services/nutrition/calculator.js';

const router = express.Router();
router.use(authenticate);

const profileSchema = z.object({
  age: z.number().min(10).max(120).optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  heightCm: z.number().min(80).max(250).optional(),
  weightKg: z.number().min(20).max(350).optional(),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']).optional(),
  fitnessGoal: z.enum(['lose_weight', 'maintain', 'gain_muscle', 'improve_metabolic_health']).optional(),
  dietaryPreferences: z.array(z.string()).optional(),
  allergies: z.array(z.string()).optional(),
  intolerances: z.array(z.string()).optional(),
  regionalPreferences: z.array(z.string()).optional(),
  healthConditions: z.array(z.string()).optional(),
  budgetLevel: z.enum(['low', 'moderate', 'flexible']).optional(),
  preferredLanguage: z.enum(['en', 'hi', 'kn']).optional(),
  onboardingCompleted: z.boolean().optional(),
});

router.get('/me', async (req, res, next) => {
  try {
    const profile = await NutritionProfile.findOne({ userId: req.user._id }).lean();
    res.json({ user: req.user, profile });
  } catch (err) {
    next(err);
  }
});

router.put('/profile', async (req, res, next) => {
  try {
    const data = profileSchema.parse(req.body);
    if (data.preferredLanguage) {
      await User.findByIdAndUpdate(req.user._id, { preferredLanguage: data.preferredLanguage });
    }

    const existing = (await NutritionProfile.findOne({ userId: req.user._id }).lean()) || {};
    const merged = {
      age: data.age ?? existing.age ?? 28,
      gender: data.gender ?? existing.gender ?? 'other',
      heightCm: data.heightCm ?? existing.heightCm ?? 170,
      weightKg: data.weightKg ?? existing.weightKg ?? 68,
      activityLevel: data.activityLevel ?? existing.activityLevel ?? 'moderate',
      fitnessGoal: data.fitnessGoal ?? existing.fitnessGoal ?? 'maintain',
    };

    const { bmi, category } = calculateBMI(merged.weightKg, merged.heightCm);
    const dailyTargets = calculateDailyTargets(merged);

    const updated = await NutritionProfile.findOneAndUpdate(
      { userId: req.user._id },
      {
        ...data,
        ...merged,
        bmi,
        bmiCategory: category,
        dailyTargets,
      },
      { new: true, upsert: true }
    );

    res.json({ profile: updated });
  } catch (err) {
    next(err);
  }
});

router.get('/memory', async (req, res, next) => {
  try {
    const memories = await UserMemory.find({ userId: req.user._id }).sort({ updatedAt: -1 }).lean();
    res.json({ memories });
  } catch (err) {
    next(err);
  }
});

router.post('/memory', async (req, res, next) => {
  try {
    const { category = 'preference', key, value } = req.body;
    if (!key || !value) return res.status(400).json({ error: 'key and value are required.' });
    const memory = await UserMemory.create({ userId: req.user._id, category, key, value, approvedByUser: true });
    res.status(201).json({ memory });
  } catch (err) {
    next(err);
  }
});

router.delete('/memory/:id', async (req, res, next) => {
  try {
    await UserMemory.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

export default router;
