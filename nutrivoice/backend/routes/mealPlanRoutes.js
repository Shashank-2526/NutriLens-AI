import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { MealPlan } from '../models/MealPlan.js';
import { generatePersonalizedMealPlan } from '../services/nutrition/mealPlannerService.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const plans = await MealPlan.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(10).lean();
    res.json({ plans });
  } catch (err) {
    next(err);
  }
});

router.post('/generate', async (req, res, next) => {
  try {
    const durationDays = req.body.durationDays === 7 ? 7 : 1;
    const plan = await generatePersonalizedMealPlan(req.user._id, durationDays);
    res.status(201).json({ plan });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await MealPlan.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

export default router;
