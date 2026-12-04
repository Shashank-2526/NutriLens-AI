import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { uploadDocument } from '../middleware/upload.js';
import { ProductAnalysis } from '../models/ProductAnalysis.js';
import {
  extractTextFromImage,
  parseNutritionLabelText,
  scorePackagedFood,
} from '../services/food-analysis/labelAnalyzer.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const analyses = await ProductAnalysis.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(15).lean();
    res.json({ analyses });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/analyze',
  (req, _res, next) => {
    req.uploadFolder = 'labels';
    next();
  },
  uploadDocument.single('image'),
  async (req, res, next) => {
    try {
      let rawText = req.body.rawText || '';
      if (req.file) {
        rawText = await extractTextFromImage(req.file.path);
      }
      if (!rawText.trim()) {
        return res.status(400).json({ error: 'Upload a nutrition label image or provide rawText.' });
      }

      const parsed = parseNutritionLabelText(rawText);
      const score = scorePackagedFood(parsed.nutritionPer100g, parsed.ingredients);

      const explanation =
        parsed.uncertainFields.length > 0
          ? `Score ${score.total}/100 (Grade ${score.grade}). Note: ${parsed.uncertainFields.join(', ')} could not be confidently read from OCR — please verify or enter them manually.`
          : `Score ${score.total}/100 (Grade ${score.grade}) based on extracted protein, fiber, sugar, saturated fat, sodium, and ingredient profile.`;

      const analysis = await ProductAnalysis.create({
        userId: req.user._id,
        productName: req.body.productName || 'Scanned Packaged Food',
        brand: req.body.brand || '',
        source: 'ocr',
        rawOcrText: rawText,
        nutritionPer100g: parsed.nutritionPer100g,
        uncertainFields: parsed.uncertainFields,
        ingredients: parsed.ingredients,
        allergensDetected: parsed.allergensDetected,
        score,
        aiExplanation: explanation,
      });

      res.status(201).json({ analysis });
    } catch (err) {
      next(err);
    }
  }
);

router.put('/:id/correct', async (req, res, next) => {
  try {
    const existing = await ProductAnalysis.findOne({ _id: req.params.id, userId: req.user._id });
    if (!existing) return res.status(404).json({ error: 'Analysis not found.' });

    const updatedNutrition = { ...existing.nutritionPer100g.toObject(), ...(req.body.nutritionPer100g || {}) };
    const updatedIngredients = Array.isArray(req.body.ingredients) ? req.body.ingredients : existing.ingredients;
    const score = scorePackagedFood(updatedNutrition, updatedIngredients);

    existing.nutritionPer100g = updatedNutrition;
    existing.ingredients = updatedIngredients;
    existing.uncertainFields = Object.entries(updatedNutrition)
      .filter(([, v]) => v === null || v === undefined)
      .map(([k]) => k);
    existing.score = score;
    existing.aiExplanation = `Updated score ${score.total}/100 (Grade ${score.grade}) after manual verification.`;
    await existing.save();

    res.json({ analysis: existing });
  } catch (err) {
    next(err);
  }
});

export default router;
