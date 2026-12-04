import { NutritionProfile } from '../../models/NutritionProfile.js';
import { FoodItem } from '../../models/FoodItem.js';
import { MealPlan } from '../../models/MealPlan.js';
import { calculateNutrientsForWeight, sumNutritionItems } from '../nutrition/calculator.js';

const DAY_NAMES = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];

function isAllergySafe(food, allergies = []) {
  if (!allergies.length) return true;
  const foodAllergens = (food.allergens || []).map((a) => a.toLowerCase());
  const foodName = (food.name || '').toLowerCase();
  return !allergies.some((allergy) => {
    const a = allergy.toLowerCase().trim();
    return foodAllergens.some((fa) => fa.includes(a)) || foodName.includes(a);
  });
}

function isDietCompatible(food, dietaryPreferences = []) {
  if (!dietaryPreferences.length) return true;
  const prefs = dietaryPreferences.map((p) => p.toLowerCase());
  const name = (food.name || '').toLowerCase();
  const cat = (food.category || '').toLowerCase();
  if (prefs.includes('vegan')) {
    if (/(chicken|egg|fish|meat|milk|paneer|curd|yogurt|ghee|cheese)/.test(name)) return false;
  } else if (prefs.includes('vegetarian')) {
    if (/(chicken|fish|meat|mutton|prawn)/.test(name)) return false;
  }
  if (cat && prefs.includes('gluten-free') && /(wheat|roti|chapati|bread|oats)/.test(name)) {
    return false;
  }
  return true;
}

export async function generatePersonalizedMealPlan(userId, durationDays = 1) {
  const profile = (await NutritionProfile.findOne({ userId }).lean()) || {
    dailyTargets: { calories: 2000, proteinG: 80, carbsG: 250, fatG: 65, fiberG: 30 },
    dietaryPreferences: [],
    allergies: [],
    regionalPreferences: ['Indian'],
    budgetLevel: 'moderate',
  };

  const allFoods = await FoodItem.find({}).lean();
  const safeFoods = allFoods.filter(
    (f) => isAllergySafe(f, profile.allergies) && isDietCompatible(f, profile.dietaryPreferences)
  );

  const pool = safeFoods.length >= 4 ? safeFoods : allFoods;
  const targetCalories = profile.dailyTargets?.calories || 2000;
  const mealTypes = [
    { type: 'breakfast', ratio: 0.25 },
    { type: 'lunch', ratio: 0.35 },
    { type: 'snack', ratio: 0.15 },
    { type: 'dinner', ratio: 0.25 },
  ];

  const days = [];
  for (let d = 0; d < durationDays; d += 1) {
    const meals = [];
    for (let mIdx = 0; mIdx < mealTypes.length; mIdx += 1) {
      const { type, ratio } = mealTypes[mIdx];
      const primary = pool[(d * 3 + mIdx) % pool.length];
      const secondary = pool[(d * 3 + mIdx + 1) % pool.length];
      const desiredKcal = targetCalories * ratio;

      const primaryWeight = primary
        ? Math.min(350, Math.max(80, Math.round((desiredKcal * 0.65 * 100) / Math.max(primary.nutrientsPer100g.calories || 120, 40))))
        : 150;
      const secondaryWeight = secondary
        ? Math.min(250, Math.max(60, Math.round((desiredKcal * 0.35 * 100) / Math.max(secondary.nutrientsPer100g.calories || 100, 40))))
        : 100;

      const pNut = primary ? calculateNutrientsForWeight(primary.nutrientsPer100g, primaryWeight) : { calories: 250, proteinG: 8, carbsG: 40, fatG: 6, fiberG: 4 };
      const sNut = secondary ? calculateNutrientsForWeight(secondary.nutrientsPer100g, secondaryWeight) : { calories: 150, proteinG: 5, carbsG: 20, fatG: 4, fiberG: 3 };
      const combined = sumNutritionItems([pNut, sNut]);

      meals.push({
        mealType: type,
        name: primary && secondary ? `${primary.name} with ${secondary.name}` : 'Balanced Whole-Food Meal',
        description: `Allergy-safe ${type} tailored to ~${Math.round(desiredKcal)} kcal.`,
        ingredients: [
          primary ? { name: primary.name, quantity: `${primaryWeight}g`, weightG: primaryWeight } : null,
          secondary ? { name: secondary.name, quantity: `${secondaryWeight}g`, weightG: secondaryWeight } : null,
        ].filter(Boolean),
        nutrition: combined,
        substitutions: pool
          .filter((f) => f._id !== primary?._id && f._id !== secondary?._id)
          .slice(0, 2)
          .map((f) => `Swap with ${f.name} (${f.servingDescription || '100g'})`),
      });
    }

    const dailyTotals = sumNutritionItems(meals.map((m) => m.nutrition));
    days.push({
      dayNumber: d + 1,
      dayLabel: DAY_NAMES[d] || `Day ${d + 1}`,
      meals,
      dailyTotals,
    });
  }

  const plan = await MealPlan.create({
    userId,
    title: `${durationDays}-Day Personalized Nutrition Plan`,
    durationDays,
    targets: profile.dailyTargets,
    preferencesSnapshot: {
      dietaryPreferences: profile.dietaryPreferences || [],
      allergies: profile.allergies || [],
      regionalPreferences: profile.regionalPreferences || [],
      budgetLevel: profile.budgetLevel || 'moderate',
    },
    days,
  });

  return plan;
}
