import Tesseract from 'tesseract.js';

const COMMON_ALLERGENS = [
  'milk',
  'dairy',
  'whey',
  'casein',
  'peanut',
  'peanuts',
  'tree nut',
  'almond',
  'cashew',
  'walnut',
  'soy',
  'soya',
  'wheat',
  'gluten',
  'egg',
  'fish',
  'shellfish',
  'sesame',
  'mustard',
];

export const DEFAULT_SCORING_CONFIG = {
  baseScore: 70,
  proteinBonusThresholdG: 10,
  proteinBonusMax: 12,
  fiberBonusThresholdG: 5,
  fiberBonusMax: 12,
  sugarPenaltyPer5G: 4,
  addedSugarPenaltyPer5G: 6,
  saturatedFatPenaltyPer3G: 4,
  sodiumPenaltyPer200Mg: 4,
  ultraProcessedIngredientPenalty: 3,
};

export async function extractTextFromImage(filePath) {
  const result = await Tesseract.recognize(filePath, 'eng');
  return result?.data?.text || '';
}

function parseFirstNumber(text, patterns) {
  for (const regex of patterns) {
    const match = text.match(regex);
    if (match && match[1]) {
      const val = Number.parseFloat(match[1].replace(',', '.'));
      if (!Number.isNaN(val)) return val;
    }
  }
  return null;
}

/**
 * Parse nutrition facts from raw OCR text without inventing missing values.
 */
export function parseNutritionLabelText(rawText = '') {
  const normalized = rawText.replace(/\r/g, '\n');

  const nutritionPer100g = {
    calories: parseFirstNumber(normalized, [/energy\s*[:\-]?\s*(\d+(?:[.,]\d+)?)\s*kcal/i, /calories\s*[:\-]?\s*(\d+(?:[.,]\d+)?)/i]),
    proteinG: parseFirstNumber(normalized, [/protein\s*[:\-]?\s*(\d+(?:[.,]\d+)?)\s*g/i]),
    carbsG: parseFirstNumber(normalized, [/carbohydrate[s]?\s*[:\-]?\s*(\d+(?:[.,]\d+)?)\s*g/i, /total\s*carbs?\s*[:\-]?\s*(\d+(?:[.,]\d+)?)\s*g/i]),
    sugarG: parseFirstNumber(normalized, [/(?:total\s*)?sugars?\s*[:\-]?\s*(\d+(?:[.,]\d+)?)\s*g/i]),
    addedSugarG: parseFirstNumber(normalized, [/added\s*sugars?\s*[:\-]?\s*(\d+(?:[.,]\d+)?)\s*g/i]),
    fatG: parseFirstNumber(normalized, [/total\s*fat\s*[:\-]?\s*(\d+(?:[.,]\d+)?)\s*g/i, /\bfat\s*[:\-]?\s*(\d+(?:[.,]\d+)?)\s*g/i]),
    saturatedFatG: parseFirstNumber(normalized, [/saturated\s*fat\s*[:\-]?\s*(\d+(?:[.,]\d+)?)\s*g/i]),
    fiberG: parseFirstNumber(normalized, [/(?:dietary\s*)?fi(?:b|re)r\s*[:\-]?\s*(\d+(?:[.,]\d+)?)\s*g/i]),
    sodiumMg: parseFirstNumber(normalized, [/sodium\s*[:\-]?\s*(\d+(?:[.,]\d+)?)\s*mg/i]),
  };

  // Convert salt (g) to sodium (mg) if sodium not directly listed
  if (nutritionPer100g.sodiumMg === null) {
    const saltG = parseFirstNumber(normalized, [/salt\s*[:\-]?\s*(\d+(?:[.,]\d+)?)\s*g/i]);
    if (saltG !== null) {
      nutritionPer100g.sodiumMg = Math.round(saltG * 400);
    }
  }

  const uncertainFields = Object.entries(nutritionPer100g)
    .filter(([, value]) => value === null)
    .map(([key]) => key);

  const ingMatch = normalized.match(/ingredients?\s*[:\-]\s*([^\n]+(?:\n[^\n]+){0,3})/i);
  const ingredients = ingMatch
    ? ingMatch[1]
        .split(/,|;/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const lowerAll = normalized.toLowerCase();
  const allergensDetected = COMMON_ALLERGENS.filter((a) => lowerAll.includes(a));

  return {
    nutritionPer100g,
    uncertainFields,
    ingredients,
    allergensDetected: [...new Set(allergensDetected)],
  };
}

/**
 * Transparent, deterministic product scoring algorithm (0-100, Grade A-E).
 */
export function scorePackagedFood(nutritionPer100g, ingredients = [], config = DEFAULT_SCORING_CONFIG) {
  let score = config.baseScore;
  const breakdown = [];

  if (nutritionPer100g.proteinG !== null) {
    if (nutritionPer100g.proteinG >= config.proteinBonusThresholdG) {
      const bonus = Math.min(config.proteinBonusMax, Math.round(nutritionPer100g.proteinG * 0.8));
      score += bonus;
      breakdown.push({ criterion: 'Protein content', impact: bonus, reason: `Good protein (${nutritionPer100g.proteinG}g/100g)` });
    }
  }

  if (nutritionPer100g.fiberG !== null && nutritionPer100g.fiberG >= config.fiberBonusThresholdG) {
    const bonus = Math.min(config.fiberBonusMax, Math.round(nutritionPer100g.fiberG * 1.5));
    score += bonus;
    breakdown.push({ criterion: 'Dietary fiber', impact: bonus, reason: `High fiber (${nutritionPer100g.fiberG}g/100g)` });
  }

  if (nutritionPer100g.sugarG !== null && nutritionPer100g.sugarG > 5) {
    const penalty = Math.min(25, Math.round(((nutritionPer100g.sugarG - 5) / 5) * config.sugarPenaltyPer5G));
    score -= penalty;
    breakdown.push({ criterion: 'Total sugars', impact: -penalty, reason: `Elevated sugar (${nutritionPer100g.sugarG}g/100g)` });
  }

  if (nutritionPer100g.addedSugarG !== null && nutritionPer100g.addedSugarG > 2) {
    const penalty = Math.min(20, Math.round((nutritionPer100g.addedSugarG / 5) * config.addedSugarPenaltyPer5G));
    score -= penalty;
    breakdown.push({ criterion: 'Added sugars', impact: -penalty, reason: `Added sugar present (${nutritionPer100g.addedSugarG}g/100g)` });
  }

  if (nutritionPer100g.saturatedFatG !== null && nutritionPer100g.saturatedFatG > 3) {
    const penalty = Math.min(18, Math.round(((nutritionPer100g.saturatedFatG - 3) / 3) * config.saturatedFatPenaltyPer3G));
    score -= penalty;
    breakdown.push({ criterion: 'Saturated fat', impact: -penalty, reason: `High saturated fat (${nutritionPer100g.saturatedFatG}g/100g)` });
  }

  if (nutritionPer100g.sodiumMg !== null && nutritionPer100g.sodiumMg > 400) {
    const penalty = Math.min(20, Math.round(((nutritionPer100g.sodiumMg - 400) / 200) * config.sodiumPenaltyPer200Mg));
    score -= penalty;
    breakdown.push({ criterion: 'Sodium', impact: -penalty, reason: `High sodium (${nutritionPer100g.sodiumMg}mg/100g)` });
  }

  const additives = ingredients.filter((i) =>
    /palm oil|high fructose|corn syrup|artificial|maltodextrin|emulsifier|preservative|ins\s?\d+/i.test(i)
  );
  if (additives.length > 0) {
    const penalty = Math.min(15, additives.length * config.ultraProcessedIngredientPenalty);
    score -= penalty;
    breakdown.push({
      criterion: 'Additives / refined ingredients',
      impact: -penalty,
      reason: `Contains ${additives.slice(0, 3).join(', ')}`,
    });
  }

  score = Math.max(0, Math.min(100, Math.round(score)));
  let grade = 'E';
  if (score >= 80) grade = 'A';
  else if (score >= 65) grade = 'B';
  else if (score >= 50) grade = 'C';
  else if (score >= 35) grade = 'D';

  return { total: score, grade, breakdown };
}
