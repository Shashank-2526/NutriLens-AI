import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { FoodItem } from '../models/FoodItem.js';
import { calculateNutrientsForWeight } from '../services/nutrition/calculator.js';
import { env } from '../config/env.js';

const router = express.Router();
router.use(authenticate);

router.get('/search', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    const limit = Math.min(30, Number(req.query.limit || 15));
    const filter = q
      ? {
          $or: [
            { name: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
            { aliases: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
            { category: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
          ],
        }
      : {};
    const foods = await FoodItem.find(filter).limit(limit).lean();
    res.json({ foods, count: foods.length });
  } catch (err) {
    next(err);
  }
});

router.get('/usda-search', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) return res.status(400).json({ error: 'Query parameter q is required.' });
    const url = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${encodeURIComponent(env.usdaFdcApiKey)}&query=${encodeURIComponent(q)}&pageSize=8`;
    const response = await fetch(url);
    if (!response.ok) {
      return res.status(502).json({ error: 'USDA FoodData Central API unavailable.', status: response.status });
    }
    const data = await response.json();
    const items = (data.foods || []).map((f) => {
      const getNut = (id) => f.foodNutrients?.find((n) => n.nutrientId === id)?.value || 0;
      return {
        fdcId: f.fdcId,
        name: f.description,
        category: f.foodCategory || 'USDA FoodData Central',
        servingDescription: '100g',
        servingWeightG: 100,
        nutrientsPer100g: {
          calories: getNut(1008),
          proteinG: getNut(1003),
          fatG: getNut(1004),
          carbsG: getNut(1005),
          fiberG: getNut(1079),
          sugarG: getNut(2000),
          sodiumMg: getNut(1093),
        },
        source: {
          name: 'USDA FoodData Central',
          url: `https://fdc.nal.usda.gov/fdc-app.html#/food-details/${f.fdcId}/nutrients`,
          datasetId: String(f.fdcId),
        },
      };
    });
    res.json({ foods: items });
  } catch (err) {
    next(err);
  }
});

router.post('/calculate', async (req, res, next) => {
  try {
    const { foodItemId, weightG } = req.body;
    const food = await FoodItem.findById(foodItemId).lean();
    if (!food) return res.status(404).json({ error: 'Food item not found.' });
    const nutrition = calculateNutrientsForWeight(food.nutrientsPer100g, Number(weightG || food.servingWeightG || 100));
    res.json({ foodName: food.name, weightG: Number(weightG || food.servingWeightG || 100), nutrition, source: food.source });
  } catch (err) {
    next(err);
  }
});

export default router;
