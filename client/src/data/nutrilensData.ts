import almondsImg from '../assets/almonds.jpg'
import berryOatsImg from '../assets/berry-oats.jpg'
import bowlLeftImg from '../assets/bowl-left.jpg'
import bowlRightImg from '../assets/bowl-right.jpg'
import dishCholeImg from '../assets/dish-chole.jpg'
import dishDosaImg from '../assets/dish-dosa.jpg'
import dishIdliImg from '../assets/dish-idli.jpg'
import dishSaladImg from '../assets/dish-salad.jpg'
import fruitYogurtImg from '../assets/fruit-yogurt.jpg'
import granolaImg from '../assets/granola.jpg'
import harvestBowlImg from '../assets/harvest-bowl.jpg'
import rolledOatsImg from '../assets/rolled-oats.jpg'

export type MealCategory = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks'

export interface FoodCatalogItem {
  id: string
  title: string
  category: MealCategory
  badge: string
  badgeTone: 'sage' | 'sand' | 'clay' | 'neutral'
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
  fiberG: number
  prepMin: number
  nutriScore: number
  glycemicIndex: 'Low' | 'Medium'
  bestTime: string
  nutritionTip: string
  micronutrients: Array<{ name: string; amount: string }>
  image: string
  description: string
  ingredients: string[]
  tags: string[]
}

export interface ProductScanItem {
  id: string
  name: string
  brand: string
  score: number
  grade: 'A' | 'B' | 'C' | 'D'
  retailer: 'Amazon' | 'Flipkart' | 'Blinkit'
  price: string
  image: string
  servingSize: string
  perServing: {
    calories: number
    protein: number
    carbs: number
    sugar: number
    addedSugar: number
    fat: number
    satFat: number
    fiber: number
    sodiumMg: number
  }
  per100g: {
    calories: number
    protein: number
    carbs: number
    sugar: number
    addedSugar: number
    fat: number
    satFat: number
    fiber: number
    sodiumMg: number
  }
  scoreDrivers: Array<{
    label: string
    impact: string
    percent: number
    tone: 'sage' | 'sand' | 'clay'
  }>
  ingredients: Array<{
    name: string
    note: string
    status: 'good' | 'moderate' | 'watch'
  }>
}

export interface LabMarkerRow {
  id: string
  name: string
  value: string
  unit: string
  referenceRange: string
  status: 'Normal' | 'Low' | 'High'
  note: string
}

export interface LabReportRecord {
  id: string
  title: string
  date: string
  isSample?: boolean
  markers: LabMarkerRow[]
}

export const HERO_HARVEST_BOWL_IMAGE = harvestBowlImg
export const HERO_IDLI_IMAGE = dishIdliImg

export const FOOD_CATALOG: FoodCatalogItem[] = [
  {
    id: 'berry-oats',
    title: 'Berry & Seed Overnight Oats',
    category: 'Breakfast',
    badge: 'HIGH FIBRE',
    badgeTone: 'sage',
    calories: 340,
    proteinG: 14,
    carbsG: 48,
    fatG: 10,
    fiberG: 9,
    prepMin: 10,
    nutriScore: 92,
    glycemicIndex: 'Low',
    bestTime: 'Morning (7:30 – 9:30 AM)',
    nutritionTip: 'Soluble beta-glucan fibre slows glucose absorption and keeps you full for 4+ hours.',
    micronutrients: [
      { name: 'Magnesium', amount: '96 mg' },
      { name: 'Iron', amount: '2.8 mg' },
      { name: 'Omega-3 (ALA)', amount: '1.9 g' },
    ],
    image: berryOatsImg,
    description:
      'Creamy rolled oats soaked with chia seeds, Greek yogurt, blueberries, raspberries, and toasted pumpkin seeds.',
    ingredients: [
      'Wholegrain rolled oats (50 g)',
      'Chia & pumpkin seeds (18 g)',
      'Fresh blueberries & raspberries (80 g)',
      'Plain yogurt or almond milk (120 ml)',
    ],
    tags: ['Vegetarian', 'High Fibre', 'No Added Sugar'],
  },
  {
    id: 'steamed-idli',
    title: 'Steamed Idli with Sambar',
    category: 'Breakfast',
    badge: 'GUT FRIENDLY',
    badgeTone: 'sage',
    calories: 280,
    proteinG: 11,
    carbsG: 49,
    fatG: 4,
    fiberG: 6,
    prepMin: 25,
    nutriScore: 89,
    glycemicIndex: 'Low',
    bestTime: 'Breakfast or Light Dinner',
    nutritionTip: 'Natural fermentation boosts B-vitamin bioavailability and supports gut microbiome diversity.',
    micronutrients: [
      { name: 'Folate', amount: '58 mcg' },
      { name: 'Potassium', amount: '410 mg' },
      { name: 'Probiotics', amount: 'Natural' },
    ],
    image: dishIdliImg,
    description:
      'Fermented rice-and-lentil steamed cakes paired with lentil vegetable sambar and fresh coconut chutney.',
    ingredients: [
      '3 steamed idlis (fermented batter)',
      'Toor dal vegetable sambar (1 bowl)',
      'Fresh coconut & curry leaf chutney (2 tbsp)',
    ],
    tags: ['Vegetarian', 'Fermented', 'Low Fat'],
  },
  {
    id: 'chickpea-quinoa',
    title: 'Roasted Chickpea & Quinoa Bowl',
    category: 'Lunch',
    badge: 'PLANT PROTEIN',
    badgeTone: 'sage',
    calories: 420,
    proteinG: 18,
    carbsG: 54,
    fatG: 14,
    fiberG: 11,
    prepMin: 25,
    nutriScore: 94,
    glycemicIndex: 'Low',
    bestTime: 'Midday Lunch (12:30 – 2:00 PM)',
    nutritionTip: 'Complete plant amino acid profile from quinoa + chickpeas, plus vitamin C from lemon to boost iron uptake.',
    micronutrients: [
      { name: 'Iron', amount: '4.6 mg' },
      { name: 'Vitamin C', amount: '34 mg' },
      { name: 'Folate', amount: '142 mcg' },
    ],
    image: dishSaladImg,
    description:
      'Crisp spiced chickpeas over fluffy tri-color quinoa with cherry tomatoes, cucumber, avocado, and lemon-herb dressing.',
    ingredients: [
      'Cooked quinoa (120 g)',
      'Roasted spiced chickpeas (90 g)',
      'Avocado, cucumber & cherry tomatoes',
      'Cold-pressed olive oil & lemon',
    ],
    tags: ['Vegan', 'Gluten-Free', 'Plant Protein'],
  },
  {
    id: 'harvest-sweet-potato-bowl',
    title: 'The Harvest Sweet Potato Bowl',
    category: 'Lunch',
    badge: 'ANTIOXIDANT',
    badgeTone: 'sage',
    calories: 445,
    proteinG: 16,
    carbsG: 58,
    fatG: 15,
    fiberG: 12,
    prepMin: 25,
    nutriScore: 95,
    glycemicIndex: 'Low',
    bestTime: 'Lunch (12:30 – 2:30 PM)',
    nutritionTip: 'Rich in beta-carotene, potassium, and healthy avocado fats for sustained afternoon focus.',
    micronutrients: [
      { name: 'Vitamin A', amount: '780 mcg' },
      { name: 'Potassium', amount: '690 mg' },
      { name: 'Vitamin K', amount: '115 mcg' },
    ],
    image: harvestBowlImg,
    description:
      'Roasted sweet potato cubes, crispy spiced chickpeas, massaged kale, watermelon radish, quinoa, and fresh avocado.',
    ingredients: [
      'Roasted sweet potato (120 g)',
      'Spiced chickpeas & quinoa (130 g)',
      'Fresh kale, radish & avocado',
    ],
    tags: ['Vegan', 'High Fibre', 'Whole Foods'],
  },
  {
    id: 'masala-dosa-chutney',
    title: 'Crisp Masala Dosa & Sambar',
    category: 'Breakfast',
    badge: 'TRADITIONAL',
    badgeTone: 'sand',
    calories: 365,
    proteinG: 10,
    carbsG: 56,
    fatG: 11,
    fiberG: 6,
    prepMin: 20,
    nutriScore: 78,
    glycemicIndex: 'Medium',
    bestTime: 'Morning Breakfast',
    nutritionTip: 'Pair with an extra bowl of lentil sambar to balance carbs with plant protein and fibre.',
    micronutrients: [
      { name: 'Iron', amount: '2.4 mg' },
      { name: 'Potassium', amount: '390 mg' },
      { name: 'Vitamin B6', amount: '0.3 mg' },
    ],
    image: dishDosaImg,
    description:
      'Golden fermented rice-lentil crepe filled with mildly spiced potato masala, served with sambar and coconut chutney.',
    ingredients: [
      'Fermented rice & urad dal dosa',
      'Turmeric potato & onion filling (90 g)',
      'Vegetable sambar & coconut chutney',
    ],
    tags: ['Vegetarian', 'Fermented', 'South Indian'],
  },
  {
    id: 'chana-roti',
    title: 'Chana Masala & Whole-Wheat Roti',
    category: 'Dinner',
    badge: 'HIGH FIBRE',
    badgeTone: 'sand',
    calories: 460,
    proteinG: 17,
    carbsG: 68,
    fatG: 11,
    fiberG: 12,
    prepMin: 30,
    nutriScore: 86,
    glycemicIndex: 'Low',
    bestTime: 'Dinner (7:00 – 8:30 PM)',
    nutritionTip: 'High-fibre chickpeas and whole wheat support steady overnight blood sugar and iron stores.',
    micronutrients: [
      { name: 'Iron', amount: '5.1 mg' },
      { name: 'Folate', amount: '160 mcg' },
      { name: 'Zinc', amount: '2.6 mg' },
    ],
    image: dishCholeImg,
    description:
      'Slow-simmered Kabuli chana in tomato-ginger gravy served with two soft whole-wheat phulkas and crisp onion salad.',
    ingredients: [
      'Kabuli chana masala (180 g)',
      '2 whole-wheat rotis',
      'Tomato, ginger, cumin & coriander',
    ],
    tags: ['Vegetarian', 'Iron Rich', 'Balanced'],
  },
  {
    id: 'paneer-tikka-bowl',
    title: 'Paneer Tikka Grain Bowl',
    category: 'Dinner',
    badge: 'PROTEIN RICH',
    badgeTone: 'clay',
    calories: 510,
    proteinG: 26,
    carbsG: 46,
    fatG: 22,
    fiberG: 7,
    prepMin: 25,
    nutriScore: 84,
    glycemicIndex: 'Low',
    bestTime: 'Post-Workout or Dinner',
    nutritionTip: '26 g of complete dairy protein supports muscle recovery and bone calcium needs.',
    micronutrients: [
      { name: 'Calcium', amount: '340 mg' },
      { name: 'Vitamin B12', amount: '0.9 mcg' },
      { name: 'Phosphorus', amount: '280 mg' },
    ],
    image: bowlRightImg,
    description:
      'Charred tandoori-spiced paneer cubes over brown rice and sautéed bell peppers with mint-yogurt drizzle.',
    ingredients: [
      'Grilled paneer cubes (110 g)',
      'Steamed brown rice (110 g)',
      'Bell peppers, red onion & mint chutney',
    ],
    tags: ['Vegetarian', 'High Protein', 'Calcium'],
  },
  {
    id: 'mediterranean-grain-bowl',
    title: 'Herb Millet & Veggie Buddha Bowl',
    category: 'Lunch',
    badge: 'BALANCED',
    badgeTone: 'sage',
    calories: 390,
    proteinG: 15,
    carbsG: 50,
    fatG: 13,
    fiberG: 9,
    prepMin: 20,
    nutriScore: 91,
    glycemicIndex: 'Low',
    bestTime: 'Lunch (1:00 – 2:30 PM)',
    nutritionTip: 'Millet and colourful cruciferous vegetables provide prebiotic fibre for digestive comfort.',
    micronutrients: [
      { name: 'Magnesium', amount: '88 mg' },
      { name: 'Vitamin C', amount: '42 mg' },
      { name: 'Potassium', amount: '520 mg' },
    ],
    image: bowlLeftImg,
    description:
      'Warm foxtail millet tossed with roasted seasonal greens, edamame, sesame seeds, and citrus tahini dressing.',
    ingredients: [
      'Steamed foxtail millet (130 g)',
      'Edamame & roasted greens (100 g)',
      'Toasted sesame & lemon tahini',
    ],
    tags: ['Vegan', 'Gluten-Free', 'Gut Friendly'],
  },
  {
    id: 'fruit-yogurt-bowl',
    title: 'Fresh Fruit & Yogurt Bowl',
    category: 'Snacks',
    badge: 'WHOLE FOODS',
    badgeTone: 'sage',
    calories: 240,
    proteinG: 13,
    carbsG: 31,
    fatG: 6,
    fiberG: 4,
    prepMin: 5,
    nutriScore: 90,
    glycemicIndex: 'Low',
    bestTime: 'Afternoon Snack (4:00 – 5:30 PM)',
    nutritionTip: 'Probiotic Greek yogurt + pomegranate polyphenols curb evening sugar cravings naturally.',
    micronutrients: [
      { name: 'Calcium', amount: '210 mg' },
      { name: 'Vitamin C', amount: '28 mg' },
      { name: 'Probiotics', amount: 'Live cultures' },
    ],
    image: fruitYogurtImg,
    description:
      'Thick strained yogurt swirled with ripe mango cubes, ruby pomegranate arils, and fresh mint leaves.',
    ingredients: [
      'Plain Greek yogurt (150 g)',
      'Fresh mango & pomegranate (90 g)',
      'Fresh mint leaves',
    ],
    tags: ['Vegetarian', 'Probiotic', 'Quick Snack'],
  },
]

export const PRODUCT_SCANS: ProductScanItem[] = [
  {
    id: 'rolled-oats',
    name: 'Wholegrain Rolled Oats',
    brand: 'The Whole Pantry',
    score: 93,
    grade: 'A',
    retailer: 'Amazon',
    price: '₹245',
    image: rolledOatsImg,
    servingSize: '40 g (1/2 cup)',
    perServing: {
      calories: 152,
      protein: 5.4,
      carbs: 27,
      sugar: 0.4,
      addedSugar: 0,
      fat: 2.8,
      satFat: 0.5,
      fiber: 4.2,
      sodiumMg: 2,
    },
    per100g: {
      calories: 380,
      protein: 13.5,
      carbs: 67.5,
      sugar: 1.0,
      addedSugar: 0,
      fat: 7.0,
      satFat: 1.3,
      fiber: 10.5,
      sodiumMg: 5,
    },
    scoreDrivers: [
      { label: 'Beta-glucan dietary fibre', impact: '+24 pts', percent: 92, tone: 'sage' },
      { label: 'Zero added sugar', impact: '+20 pts', percent: 96, tone: 'sage' },
      { label: 'Single wholegrain ingredient', impact: '+18 pts', percent: 90, tone: 'sage' },
      { label: 'Very low sodium', impact: '+12 pts', percent: 95, tone: 'sage' },
    ],
    ingredients: [
      {
        name: '100% Wholegrain Rolled Oats',
        note: 'Minimally processed whole grain rich in soluble beta-glucan fibre.',
        status: 'good',
      },
    ],
  },
  {
    id: 'granola',
    name: 'Honey Nut Granola',
    brand: 'Morning Harvest',
    score: 49,
    grade: 'D',
    retailer: 'Flipkart',
    price: '₹360',
    image: granolaImg,
    servingSize: '45 g (1/2 cup)',
    perServing: {
      calories: 215,
      protein: 4.5,
      carbs: 31,
      sugar: 11.5,
      addedSugar: 9.8,
      fat: 8.2,
      satFat: 2.9,
      fiber: 2.6,
      sodiumMg: 145,
    },
    per100g: {
      calories: 478,
      protein: 10,
      carbs: 69,
      sugar: 25.5,
      addedSugar: 21.8,
      fat: 18.2,
      satFat: 6.4,
      fiber: 5.8,
      sodiumMg: 322,
    },
    scoreDrivers: [
      { label: 'High added sugar (honey & cane syrup)', impact: '-22 pts', percent: 78, tone: 'clay' },
      { label: 'Refined palm oil blend', impact: '-11 pts', percent: 62, tone: 'sand' },
      { label: 'Wholegrain oat base', impact: '+14 pts', percent: 65, tone: 'sage' },
      { label: 'Almond & cashew crunch', impact: '+8 pts', percent: 48, tone: 'sage' },
    ],
    ingredients: [
      {
        name: 'Rolled Oats (54%)',
        note: 'Wholegrain base providing slow-release carbohydrates and fibre.',
        status: 'good',
      },
      {
        name: 'Liquid Glucose & Honey Blend (18%)',
        note: 'Primary source of added free sugars — increases glycemic load.',
        status: 'watch',
      },
      {
        name: 'Refined Palmolein Oil',
        note: 'Higher in saturated fat compared to cold-pressed nut or seed oils.',
        status: 'moderate',
      },
      {
        name: 'Roasted Almonds & Cashews (10%)',
        note: 'Adds vitamin E, crunch, and monounsaturated fats. Contains tree nuts.',
        status: 'good',
      },
    ],
  },
  {
    id: 'almonds',
    name: 'Dry Roasted Almonds',
    brand: 'NutriRoots',
    score: 82,
    grade: 'A',
    retailer: 'Blinkit',
    price: '₹420',
    image: almondsImg,
    servingSize: '28 g (23 almonds)',
    perServing: {
      calories: 164,
      protein: 6.0,
      carbs: 6.1,
      sugar: 1.2,
      addedSugar: 0,
      fat: 14.2,
      satFat: 1.1,
      fiber: 3.5,
      sodiumMg: 1,
    },
    per100g: {
      calories: 586,
      protein: 21.4,
      carbs: 21.8,
      sugar: 4.3,
      addedSugar: 0,
      fat: 50.7,
      satFat: 3.9,
      fiber: 12.5,
      sodiumMg: 4,
    },
    scoreDrivers: [
      { label: 'Healthy monounsaturated fats', impact: '+22 pts', percent: 88, tone: 'sage' },
      { label: 'High plant protein & vitamin E', impact: '+18 pts', percent: 84, tone: 'sage' },
      { label: 'No added oil or salt', impact: '+16 pts', percent: 94, tone: 'sage' },
      { label: 'Calorie-dense portion', impact: '-4 pts', percent: 35, tone: 'sand' },
    ],
    ingredients: [
      {
        name: '100% California Almonds (Dry Roasted)',
        note: 'No added salt or oil. Tree nut allergen.',
        status: 'good',
      },
    ],
  },
]

export const DEFAULT_LAB_REPORTS: LabReportRecord[] = [
  {
    id: 'wellness-panel-may-2025',
    title: 'Wellness Blood Panel',
    date: 'May 16, 2025',
    isSample: true,
    markers: [
      {
        id: 'hb',
        name: 'Haemoglobin',
        value: '13.1',
        unit: 'g/dL',
        referenceRange: '12.0 – 15.5 g/dL',
        status: 'Normal',
        note: 'Within healthy adult female range.',
      },
      {
        id: 'vit-d',
        name: 'Vitamin D (25-OH)',
        value: '22',
        unit: 'ng/mL',
        referenceRange: '30 – 100 ng/mL',
        status: 'Low',
        note: 'Mildly insufficient. Morning sunlight & fortified foods or clinician-guided supplementation can help.',
      },
      {
        id: 'glucose',
        name: 'Fasting glucose',
        value: '89',
        unit: 'mg/dL',
        referenceRange: '70 – 99 mg/dL',
        status: 'Normal',
        note: 'Healthy fasting glycemic balance.',
      },
      {
        id: 'b12',
        name: 'Vitamin B12',
        value: '482',
        unit: 'pg/mL',
        referenceRange: '200 – 900 pg/mL',
        status: 'Normal',
        note: 'Optimal B12 reserve.',
      },
    ],
  },
]

export const WEEKLY_TREND_BASE = [
  { day: 'Sat', calories: 1620, protein: 72 },
  { day: 'Sun', calories: 1840, protein: 84 },
  { day: 'Mon', calories: 1710, protein: 78 },
  { day: 'Tue', calories: 1920, protein: 91 },
  { day: 'Wed', calories: 1760, protein: 82 },
  { day: 'Thu', calories: 1850, protein: 88 },
]

export const PREVIOUS_WEEK_TREND = [
  { day: 'Sat', calories: 1740, protein: 68 },
  { day: 'Sun', calories: 1960, protein: 74 },
  { day: 'Mon', calories: 1680, protein: 79 },
  { day: 'Tue', calories: 1810, protein: 85 },
  { day: 'Wed', calories: 1890, protein: 81 },
  { day: 'Thu', calories: 1720, protein: 77 },
  { day: 'Fri', calories: 1650, protein: 73 },
]
