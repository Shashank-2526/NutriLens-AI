const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_CALORIE_ADJUSTMENT = {
  lose_weight: -450,
  maintain: 0,
  gain_muscle: 300,
  improve_metabolic_health: -200,
};

export function calculateBMI(weightKg, heightCm) {
  if (!weightKg || !heightCm || heightCm <= 0) {
    return { bmi: null, category: 'unknown' };
  }
  const heightM = heightCm / 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));
  let category = 'normal';
  if (bmi < 18.5) category = 'underweight';
  else if (bmi < 25) category = 'normal';
  else if (bmi < 30) category = 'overweight';
  else category = 'obese';
  return { bmi, category };
}

/**
 * Mifflin-St Jeor Equation for BMR, scaled by activity & fitness goal.
 */
export function calculateDailyTargets({
  age = 28,
  gender = 'other',
  heightCm = 170,
  weightKg = 68,
  activityLevel = 'moderate',
  fitnessGoal = 'maintain',
}) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const bmr = gender === 'male' ? base + 5 : gender === 'female' ? base - 161 : base - 78;

  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] || 1.55;
  const tdee = bmr * multiplier;
  const adjustment = GOAL_CALORIE_ADJUSTMENT[fitnessGoal] || 0;
  const calories = Math.max(1200, Math.round(tdee + adjustment));

  // Macro split based on fitness goal
  let proteinRatio = 0.2;
  let fatRatio = 0.28;
  if (fitnessGoal === 'gain_muscle') {
    proteinRatio = 0.26;
    fatRatio = 0.25;
  } else if (fitnessGoal === 'lose_weight' || fitnessGoal === 'improve_metabolic_health') {
    proteinRatio = 0.24;
    fatRatio = 0.28;
  }
  const carbsRatio = 1 - proteinRatio - fatRatio;

  return {
    calories,
    proteinG: Math.round((calories * proteinRatio) / 4),
    carbsG: Math.round((calories * carbsRatio) / 4),
    fatG: Math.round((calories * fatRatio) / 9),
    fiberG: Math.max(25, Math.round((calories / 1000) * 14)),
    sodiumMg: 2300,
  };
}

/**
 * Scale per-100g nutrients to an exact gram weight.
 */
export function calculateNutrientsForWeight(nutrientsPer100g, weightG) {
  const factor = Number(weightG) / 100;
  const round1 = (val) => Number(((val || 0) * factor).toFixed(1));
  return {
    calories: Math.round((nutrientsPer100g.calories || 0) * factor),
    proteinG: round1(nutrientsPer100g.proteinG),
    carbsG: round1(nutrientsPer100g.carbsG),
    fatG: round1(nutrientsPer100g.fatG),
    fiberG: round1(nutrientsPer100g.fiberG),
    sugarG: round1(nutrientsPer100g.sugarG),
    sodiumMg: Math.round((nutrientsPer100g.sodiumMg || 0) * factor),
  };
}

export function sumNutritionItems(items = []) {
  const totals = items.reduce(
    (acc, item) => {
      acc.calories += Number(item.calories || 0);
      acc.proteinG += Number(item.proteinG || 0);
      acc.carbsG += Number(item.carbsG || 0);
      acc.fatG += Number(item.fatG || 0);
      acc.fiberG += Number(item.fiberG || 0);
      acc.sugarG += Number(item.sugarG || 0);
      acc.sodiumMg += Number(item.sodiumMg || 0);
      return acc;
    },
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0, sugarG: 0, sodiumMg: 0 }
  );

  return {
    calories: Math.round(totals.calories),
    proteinG: Number(totals.proteinG.toFixed(1)),
    carbsG: Number(totals.carbsG.toFixed(1)),
    fatG: Number(totals.fatG.toFixed(1)),
    fiberG: Number(totals.fiberG.toFixed(1)),
    sugarG: Number(totals.sugarG.toFixed(1)),
    sodiumMg: Math.round(totals.sodiumMg),
  };
}
