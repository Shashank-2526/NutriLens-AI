import express from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import { FoodLog } from '../models/FoodLog.js';
import { FoodItem } from '../models/FoodItem.js';
import { calculateNutrientsForWeight, sumNutritionItems } from '../services/nutrition/calculator.js';

const router = express.Router();
router.use(authenticate);

const addLogSchema = z.object({
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack']).default('snack'),
  loggedAt: z.string().optional(),
  inputMethod: z.enum(['text', 'voice', 'search', 'scan']).default('search'),
  rawInput: z.string().optional(),
  language: z.enum(['en', 'hi', 'kn']).default('en'),
  items: z
    .array(
      z.object({
        foodItemId: z.string().optional(),
        name: z.string().min(1),
        quantity: z.number().positive().default(1),
        unit: z.string().default('serving'),
        weightG: z.number().positive(),
      })
    )
    .min(1),
  notes: z.string().optional(),
});

router.post('/', async (req, res, next) => {
  try {
    const data = addLogSchema.parse(req.body);
    const resolvedItems = [];

    for (const item of data.items) {
      let food = null;
      if (item.foodItemId) {
        food = await FoodItem.findById(item.foodItemId).lean();
      } else {
        const regex = new RegExp(item.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        food = await FoodItem.findOne({ $or: [{ name: regex }, { aliases: regex }] }).lean();
      }

      if (food) {
        const calc = calculateNutrientsForWeight(food.nutrientsPer100g, item.weightG);
        resolvedItems.push({
          foodItemId: food._id,
          name: food.name,
          quantity: item.quantity,
          unit: item.unit,
          weightG: item.weightG,
          ...calc,
          source: food.source?.name || 'database',
        });
      } else {
        resolvedItems.push({
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          weightG: item.weightG,
          calories: 0,
          proteinG: 0,
          carbsG: 0,
          fatG: 0,
          fiberG: 0,
          sugarG: 0,
          sodiumMg: 0,
          source: 'unverified_manual',
        });
      }
    }

    const totals = sumNutritionItems(resolvedItems);
    const log = await FoodLog.create({
      userId: req.user._id,
      mealType: data.mealType,
      loggedAt: data.loggedAt ? new Date(data.loggedAt) : new Date(),
      inputMethod: data.inputMethod,
      rawInput: data.rawInput,
      language: data.language,
      items: resolvedItems,
      totals,
      notes: data.notes,
      confirmedByUser: true,
    });

    res.status(201).json({ log });
  } catch (err) {
    next(err);
  }
});

router.get('/daily', async (req, res, next) => {
  try {
    const date = req.query.date ? new Date(String(req.query.date)) : new Date();
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const logs = await FoodLog.find({ userId: req.user._id, loggedAt: { $gte: start, $lte: end } })
      .sort({ loggedAt: -1 })
      .lean();
    const totals = sumNutritionItems(logs.flatMap((l) => l.items));
    res.json({ date: start.toISOString().slice(0, 10), totals, logs });
  } catch (err) {
    next(err);
  }
});

router.get('/weekly', async (req, res, next) => {
  try {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    const logs = await FoodLog.find({ userId: req.user._id, loggedAt: { $gte: start, $lte: end } })
      .sort({ loggedAt: 1 })
      .lean();

    const buckets = {};
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      buckets[d.toISOString().slice(0, 10)] = [];
    }

    for (const log of logs) {
      const key = new Date(log.loggedAt).toISOString().slice(0, 10);
      if (!buckets[key]) buckets[key] = [];
      buckets[key].push(...log.items);
    }

    const days = Object.entries(buckets).map(([date, items]) => ({
      date,
      ...sumNutritionItems(items),
    }));

    res.json({ days });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await FoodLog.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

export default router;
