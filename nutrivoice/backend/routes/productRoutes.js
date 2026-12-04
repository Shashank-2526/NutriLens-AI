import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { scorePackagedFood } from '../services/food-analysis/labelAnalyzer.js';

const router = express.Router();
router.use(authenticate);

function mapOffProduct(p) {
  const n = p.nutriments || {};
  const nutritionPer100g = {
    calories: n['energy-kcal_100g'] ?? null,
    proteinG: n.proteins_100g ?? null,
    carbsG: n.carbohydrates_100g ?? null,
    sugarG: n.sugars_100g ?? null,
    addedSugarG: null,
    fatG: n.fat_100g ?? null,
    saturatedFatG: n['saturated-fat_100g'] ?? null,
    fiberG: n.fiber_100g ?? null,
    sodiumMg: n.sodium_100g !== undefined ? Math.round(n.sodium_100g * 1000) : null,
  };
  const ingredients = (p.ingredients_text || '')
    .split(/,|;/)
    .map((s) => s.trim())
    .filter(Boolean);
  const score = scorePackagedFood(nutritionPer100g, ingredients);

  return {
    barcode: p.code,
    name: p.product_name || 'Unnamed Product',
    brand: p.brands || '',
    imageUrl: p.image_front_small_url || '',
    url: p.code ? `https://world.openfoodfacts.org/product/${p.code}` : '',
    nutriscoreGrade: p.nutriscore_grade || null,
    nutritionPer100g,
    ingredients: ingredients.slice(0, 15),
    allergens: p.allergens_tags || [],
    score,
    source: 'Open Food Facts',
  };
}

router.get('/search', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) return res.status(400).json({ error: 'Query parameter q is required.' });

    const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=8`;
    const response = await fetch(url, { headers: { 'User-Agent': 'NutriVoice/1.0' } });
    if (!response.ok) {
      return res.status(502).json({ error: 'Open Food Facts API unavailable.' });
    }
    const data = await response.json();
    const products = (data.products || []).map(mapOffProduct);
    res.json({ products });
  } catch (err) {
    next(err);
  }
});

router.get('/barcode/:code', async (req, res, next) => {
  try {
    const code = encodeURIComponent(req.params.code);
    const url = `https://world.openfoodfacts.org/api/v2/product/${code}.json`;
    const response = await fetch(url, { headers: { 'User-Agent': 'NutriVoice/1.0' } });
    if (!response.ok) return res.status(502).json({ error: 'Open Food Facts API unavailable.' });
    const data = await response.json();
    if (!data.product) return res.status(404).json({ error: 'Product not found.' });
    res.json({ product: mapOffProduct(data.product) });
  } catch (err) {
    next(err);
  }
});

export default router;
