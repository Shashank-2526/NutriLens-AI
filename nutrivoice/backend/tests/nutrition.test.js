import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBMI,
  calculateDailyTargets,
  calculateNutrientsForWeight,
  sumNutritionItems,
} from '../services/nutrition/calculator.js';
import { parseNutritionLabelText, scorePackagedFood } from '../services/food-analysis/labelAnalyzer.js';
import { parseLabReportText } from '../services/lab-analysis/labAnalyzer.js';
import { detectLanguage } from '../utils/language.js';

test('calculateBMI computes accurate BMI and category', () => {
  const { bmi, category } = calculateBMI(70, 175);
  assert.equal(bmi, 22.9);
  assert.equal(category, 'normal');
});

test('calculateDailyTargets returns positive macro targets', () => {
  const targets = calculateDailyTargets({ age: 30, gender: 'male', heightCm: 175, weightKg: 72, activityLevel: 'moderate', fitnessGoal: 'maintain' });
  assert.ok(targets.calories >= 2000);
  assert.ok(targets.proteinG > 80);
  assert.ok(targets.carbsG > 150);
  assert.ok(targets.fatG > 40);
});

test('calculateNutrientsForWeight and sumNutritionItems compute exact totals', () => {
  const idli = calculateNutrientsForWeight({ calories: 146, proteinG: 4.9, carbsG: 29.8, fatG: 0.6, fiberG: 1.4, sugarG: 0.5, sodiumMg: 190 }, 80);
  const sambar = calculateNutrientsForWeight({ calories: 68, proteinG: 3.2, carbsG: 10.4, fatG: 1.6, fiberG: 2.3, sugarG: 1.8, sodiumMg: 260 }, 150);
  const total = sumNutritionItems([idli, sambar]);
  assert.equal(total.calories, idli.calories + sambar.calories);
  assert.equal(total.proteinG, Number((idli.proteinG + sambar.proteinG).toFixed(1)));
});

test('parseNutritionLabelText does not invent missing values and flags uncertainFields', () => {
  const parsed = parseNutritionLabelText('Energy: 220 kcal\nProtein: 12 g\nSugars: 18 g\nIngredients: Oats, Sugar, Palm Oil');
  assert.equal(parsed.nutritionPer100g.calories, 220);
  assert.equal(parsed.nutritionPer100g.proteinG, 12);
  assert.equal(parsed.nutritionPer100g.sugarG, 18);
  assert.equal(parsed.nutritionPer100g.sodiumMg, null);
  assert.ok(parsed.uncertainFields.includes('sodiumMg'));
  const score = scorePackagedFood(parsed.nutritionPer100g, parsed.ingredients);
  assert.ok(score.total >= 0 && score.total <= 100);
  assert.ok(['A', 'B', 'C', 'D', 'E'].includes(score.grade));
});

test('parseLabReportText extracts biomarkers and flags abnormal values', () => {
  const sample = `
    Hemoglobin: 11.2 g/dL (12.0 - 15.5)
    Fasting Glucose: 108 mg/dL (70 - 99)
    HbA1c: 6.1 % (4.0 - 5.6)
    Vitamin D: 16 ng/mL (20 - 50)
  `;
  const params = parseLabReportText(sample);
  assert.equal(params.length, 4);
  const hb = params.find((p) => p.normalizedCode === 'HEMOGLOBIN');
  assert.equal(hb.value, 11.2);
  assert.equal(hb.flag, 'low');
  const fbs = params.find((p) => p.normalizedCode === 'FASTING_GLUCOSE');
  assert.equal(fbs.flag, 'high');
});

test('detectLanguage identifies English, Hindi, and Kannada', () => {
  assert.equal(detectLanguage('I ate two idlis'), 'en');
  assert.equal(detectLanguage('मैंने दो इडली खाई'), 'hi');
  assert.equal(detectLanguage('ನಾನು ಎರಡು ಇಡ್ಲಿ ತಿಂದೆ'), 'kn');
});
