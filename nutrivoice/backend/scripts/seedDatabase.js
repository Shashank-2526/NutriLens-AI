import { connectDB } from '../config/db.js';
import { FoodItem } from '../models/FoodItem.js';
import { LabParameter } from '../models/LabParameter.js';
import { KnowledgeDocument } from '../models/KnowledgeDocument.js';
import { LAB_PARAMETER_CATALOG } from '../services/lab-analysis/labAnalyzer.js';

/**
 * Demonstration & reference seed data derived from USDA FoodData Central / IFCT 2017 reference values.
 * Clearly marked with isDemoSeed: true so production pipelines can replace with full dataset imports.
 */
const SEED_FOODS = [
  {
    name: 'Idli (steamed rice & urad dal cake)',
    aliases: ['idli', 'idlis', 'steamed idli'],
    localNames: { hi: 'इडली', kn: 'ಇಡ್ಲಿ' },
    category: 'South Indian Breakfast',
    region: 'South India',
    servingDescription: '1 medium idli (40g)',
    servingWeightG: 40,
    nutrientsPer100g: { calories: 146, proteinG: 4.9, carbsG: 29.8, fatG: 0.6, fiberG: 1.4, sugarG: 0.5, sodiumMg: 190 },
    allergens: [],
    source: { name: 'IFCT 2017 / NIN Reference (Demo Seed)', url: 'https://www.nin.res.in/', isDemoSeed: true },
  },
  {
    name: 'Sambar (lentil & vegetable stew)',
    aliases: ['sambar', 'sambhar'],
    localNames: { hi: 'सांभर', kn: 'ಸಾಂಬಾರ್' },
    category: 'Lentils & Stews',
    region: 'South India',
    servingDescription: '1 bowl (150g)',
    servingWeightG: 150,
    nutrientsPer100g: { calories: 68, proteinG: 3.2, carbsG: 10.4, fatG: 1.6, fiberG: 2.3, sugarG: 1.8, sodiumMg: 260 },
    allergens: [],
    source: { name: 'IFCT 2017 / NIN Reference (Demo Seed)', url: 'https://www.nin.res.in/', isDemoSeed: true },
  },
  {
    name: 'Plain Dosa',
    aliases: ['dosa', 'masala dosa'],
    localNames: { hi: 'डोसा', kn: 'ದೋಸೆ' },
    category: 'South Indian Breakfast',
    region: 'South India',
    servingDescription: '1 dosa (90g)',
    servingWeightG: 90,
    nutrientsPer100g: { calories: 168, proteinG: 4.5, carbsG: 28.0, fatG: 4.2, fiberG: 1.6, sugarG: 0.8, sodiumMg: 240 },
    allergens: [],
    source: { name: 'IFCT 2017 / NIN Reference (Demo Seed)', url: 'https://www.nin.res.in/', isDemoSeed: true },
  },
  {
    name: 'Whole Wheat Roti / Chapati',
    aliases: ['roti', 'chapati', 'phulka'],
    localNames: { hi: 'रोटी', kn: 'ರೊಟ್ಟಿ' },
    category: 'Cereals & Breads',
    region: 'Pan-India',
    servingDescription: '1 medium roti (35g)',
    servingWeightG: 35,
    nutrientsPer100g: { calories: 264, proteinG: 8.8, carbsG: 52.0, fatG: 2.2, fiberG: 7.1, sugarG: 1.1, sodiumMg: 120 },
    allergens: ['wheat', 'gluten'],
    source: { name: 'IFCT 2017 / NIN Reference (Demo Seed)', url: 'https://www.nin.res.in/', isDemoSeed: true },
  },
  {
    name: 'Cooked Toor Dal (Pigeon Pea Lentils)',
    aliases: ['dal', 'toor dal', 'arhar dal'],
    localNames: { hi: 'तूर दाल', kn: 'ತೊಗರಿ ಬೇಳೆ' },
    category: 'Pulses & Legumes',
    region: 'Pan-India',
    servingDescription: '1 bowl (150g)',
    servingWeightG: 150,
    nutrientsPer100g: { calories: 116, proteinG: 6.8, carbsG: 18.2, fatG: 1.8, fiberG: 3.9, sugarG: 0.7, sodiumMg: 210 },
    allergens: [],
    source: { name: 'IFCT 2017 / NIN Reference (Demo Seed)', url: 'https://www.nin.res.in/', isDemoSeed: true },
  },
  {
    name: 'Cooked White Rice',
    aliases: ['rice', 'steamed rice', 'chawal', 'anna'],
    localNames: { hi: 'चावल', kn: 'ಅನ್ನ' },
    category: 'Cereals & Grains',
    region: 'Global',
    servingDescription: '1 cup (150g)',
    servingWeightG: 150,
    nutrientsPer100g: { calories: 130, proteinG: 2.7, carbsG: 28.2, fatG: 0.3, fiberG: 0.4, sugarG: 0.1, sodiumMg: 1 },
    allergens: [],
    source: { name: 'USDA FoodData Central (Demo Seed)', url: 'https://fdc.nal.usda.gov/', isDemoSeed: true },
  },
  {
    name: 'Paneer (Indian Cottage Cheese)',
    aliases: ['paneer', 'cottage cheese'],
    localNames: { hi: 'पनीर', kn: 'ಪನೀರ್' },
    category: 'Dairy',
    region: 'Pan-India',
    servingDescription: '100g',
    servingWeightG: 100,
    nutrientsPer100g: { calories: 265, proteinG: 18.3, carbsG: 3.4, fatG: 20.8, saturatedFatG: 13.0, fiberG: 0, calciumMg: 480, sodiumMg: 22 },
    allergens: ['milk', 'dairy'],
    source: { name: 'IFCT 2017 / NIN Reference (Demo Seed)', url: 'https://www.nin.res.in/', isDemoSeed: true },
  },
  {
    name: 'Ragi Mudde (Finger Millet Ball)',
    aliases: ['ragi', 'ragi mudde', 'finger millet'],
    localNames: { hi: 'रागी', kn: 'ರಾಗಿ ಮುದ್ದೆ' },
    category: 'Millets',
    region: 'Karnataka / South India',
    servingDescription: '1 ball (180g)',
    servingWeightG: 180,
    nutrientsPer100g: { calories: 112, proteinG: 2.6, carbsG: 24.0, fatG: 0.5, fiberG: 3.8, calciumMg: 115, ironMg: 1.4, sodiumMg: 5 },
    allergens: [],
    source: { name: 'IFCT 2017 / NIN Reference (Demo Seed)', url: 'https://www.nin.res.in/', isDemoSeed: true },
  },
  {
    name: 'Rolled Oats (Dry)',
    aliases: ['oats', 'oatmeal'],
    localNames: { hi: 'ओट्स', kn: 'ಓಟ್ಸ್' },
    category: 'Whole Grains',
    region: 'Global',
    servingDescription: '1/2 cup (40g)',
    servingWeightG: 40,
    nutrientsPer100g: { calories: 389, proteinG: 16.9, carbsG: 66.3, fatG: 6.9, fiberG: 10.6, sugarG: 0.9, sodiumMg: 2 },
    allergens: [],
    source: { name: 'USDA FoodData Central (Demo Seed)', url: 'https://fdc.nal.usda.gov/', isDemoSeed: true },
  },
  {
    name: 'Boiled Egg (Whole)',
    aliases: ['egg', 'boiled egg', 'eggs'],
    localNames: { hi: 'उबला अंडा', kn: 'ಬೇಯಿಸಿದ ಮೊಟ್ಟೆ' },
    category: 'Eggs & Poultry',
    region: 'Global',
    servingDescription: '1 large egg (50g)',
    servingWeightG: 50,
    nutrientsPer100g: { calories: 155, proteinG: 12.6, carbsG: 1.1, fatG: 10.6, fiberG: 0, vitaminDMcg: 2.2, vitaminB12Mcg: 1.1, sodiumMg: 124 },
    allergens: ['egg'],
    source: { name: 'USDA FoodData Central (Demo Seed)', url: 'https://fdc.nal.usda.gov/', isDemoSeed: true },
  },
  {
    name: 'Banana (Raw)',
    aliases: ['banana', 'kela', 'balehannu'],
    localNames: { hi: 'केला', kn: 'ಬಾಳೆಹಣ್ಣು' },
    category: 'Fruits',
    region: 'Global',
    servingDescription: '1 medium banana (118g)',
    servingWeightG: 118,
    nutrientsPer100g: { calories: 89, proteinG: 1.1, carbsG: 22.8, fatG: 0.3, fiberG: 2.6, sugarG: 12.2, potassiumMg: 358, sodiumMg: 1 },
    allergens: [],
    source: { name: 'USDA FoodData Central (Demo Seed)', url: 'https://fdc.nal.usda.gov/', isDemoSeed: true },
  },
  {
    name: 'Poha (Flattened Rice)',
    aliases: ['poha', 'avalakki', 'chivda'],
    localNames: { hi: 'पोहा', kn: 'ಅವಲಕ್ಕಿ' },
    category: 'Indian Breakfast',
    region: 'Pan-India',
    servingDescription: '1 bowl (150g)',
    servingWeightG: 150,
    nutrientsPer100g: { calories: 130, proteinG: 2.6, carbsG: 26.5, fatG: 1.5, fiberG: 1.3, sugarG: 0.5, sodiumMg: 185 },
    allergens: [],
    source: { name: 'IFCT 2017 / NIN Reference (Demo Seed)', url: 'https://www.nin.res.in/', isDemoSeed: true },
  },
  {
    name: 'Upma (Semolina Porridge)',
    aliases: ['upma', 'uppittu', 'rava upma'],
    localNames: { hi: 'उपमा', kn: 'ಉಪ್ಪಿಟ್ಟು' },
    category: 'South Indian Breakfast',
    region: 'South India',
    servingDescription: '1 bowl (160g)',
    servingWeightG: 160,
    nutrientsPer100g: { calories: 138, proteinG: 3.4, carbsG: 21.8, fatG: 4.1, fiberG: 1.5, sugarG: 0.6, sodiumMg: 230 },
    allergens: ['wheat', 'gluten'],
    source: { name: 'IFCT 2017 / NIN Reference (Demo Seed)', url: 'https://www.nin.res.in/', isDemoSeed: true },
  },
  {
    name: 'Curd / Plain Yogurt (Whole Milk)',
    aliases: ['curd', 'yogurt', 'dahi', 'mosaru'],
    localNames: { hi: 'दही', kn: 'ಮೊಸರು' },
    category: 'Dairy',
    region: 'Pan-India',
    servingDescription: '1 bowl (150g)',
    servingWeightG: 150,
    nutrientsPer100g: { calories: 61, proteinG: 3.5, carbsG: 4.7, fatG: 3.3, fiberG: 0, calciumMg: 121, sodiumMg: 46 },
    allergens: ['milk', 'dairy'],
    source: { name: 'IFCT 2017 / USDA Reference (Demo Seed)', url: 'https://www.nin.res.in/', isDemoSeed: true },
  },
  {
    name: 'Cow Milk (Toned / 3% Fat)',
    aliases: ['milk', 'doodh', 'haalu'],
    localNames: { hi: 'दूध', kn: 'ಹಾಲು' },
    category: 'Dairy',
    region: 'Global',
    servingDescription: '1 glass (240g)',
    servingWeightG: 240,
    nutrientsPer100g: { calories: 60, proteinG: 3.2, carbsG: 4.8, fatG: 3.2, fiberG: 0, calciumMg: 120, sodiumMg: 44 },
    allergens: ['milk', 'dairy'],
    source: { name: 'USDA FoodData Central (Demo Seed)', url: 'https://fdc.nal.usda.gov/', isDemoSeed: true },
  },
  {
    name: 'Almonds (Raw)',
    aliases: ['almond', 'almonds', 'badam', 'badami'],
    localNames: { hi: 'बादाम', kn: 'ಬಾದಾಮಿ' },
    category: 'Nuts & Seeds',
    region: 'Global',
    servingDescription: '10 almonds (12g)',
    servingWeightG: 12,
    nutrientsPer100g: { calories: 579, proteinG: 21.2, carbsG: 21.6, fatG: 49.9, fiberG: 12.5, calciumMg: 269, ironMg: 3.7, sodiumMg: 1 },
    allergens: ['tree nut', 'almond'],
    source: { name: 'USDA FoodData Central (Demo Seed)', url: 'https://fdc.nal.usda.gov/', isDemoSeed: true },
  },
  {
    name: 'Grilled Chicken Breast',
    aliases: ['chicken', 'chicken breast', 'murgh'],
    localNames: { hi: 'चिकन', kn: 'ಚಿಕನ್' },
    category: 'Poultry',
    region: 'Global',
    servingDescription: '100g',
    servingWeightG: 100,
    nutrientsPer100g: { calories: 165, proteinG: 31.0, carbsG: 0, fatG: 3.6, fiberG: 0, sodiumMg: 74 },
    allergens: [],
    source: { name: 'USDA FoodData Central (Demo Seed)', url: 'https://fdc.nal.usda.gov/', isDemoSeed: true },
  },
  {
    name: 'Apple (Raw with Skin)',
    aliases: ['apple', 'seb', 'sebu'],
    localNames: { hi: 'सेब', kn: 'ಸೇಬು' },
    category: 'Fruits',
    region: 'Global',
    servingDescription: '1 medium apple (182g)',
    servingWeightG: 182,
    nutrientsPer100g: { calories: 52, proteinG: 0.3, carbsG: 13.8, fatG: 0.2, fiberG: 2.4, sugarG: 10.4, sodiumMg: 1 },
    allergens: [],
    source: { name: 'USDA FoodData Central (Demo Seed)', url: 'https://fdc.nal.usda.gov/', isDemoSeed: true },
  },
];

const SEED_KNOWLEDGE = [
  {
    category: 'dietary_guideline',
    title: 'WHO Healthy Diet Guidelines',
    content:
      'A healthy diet includes fruits, vegetables, legumes, nuts, and whole grains. Limit free sugars to less than 10% of total energy intake (ideally < 5%), keep total fat below 30% of total energy intake, and limit salt intake to less than 5g per day (equivalent to < 2000 mg sodium).',
    metadata: { sourceName: 'World Health Organization (WHO)', sourceUrl: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet', version: '2024' },
  },
  {
    category: 'dietary_guideline',
    title: 'ICMR-NIN Dietary Guidelines for Indians',
    content:
      'ICMR-NIN recommends a balanced plate combining cereals/millets, pulses/lentils, vegetables, fruits, and dairy or eggs. Pairing vitamin C-rich foods with plant-based iron sources (such as pulses, green leafy vegetables, and ragi) enhances non-heme iron absorption.',
    metadata: { sourceName: 'ICMR-National Institute of Nutrition', sourceUrl: 'https://www.nin.res.in/', version: '2024' },
  },
  {
    category: 'laboratory',
    title: 'MedlinePlus Understanding HbA1c and Fasting Glucose',
    content:
      'HbA1c reflects average blood glucose over the past 2 to 3 months. A normal HbA1c is below 5.7%, while fasting blood glucose normal reference is typically 70–99 mg/dL. Always interpret results using your laboratory reference range and consult a clinician.',
    metadata: { sourceName: 'MedlinePlus / NIH', sourceUrl: 'https://medlineplus.gov/lab-tests/hemoglobin-a1c-hba1c-test/', version: '2024' },
  },
  {
    category: 'laboratory',
    title: 'NIH Office of Dietary Supplements: Vitamin B12 & Vitamin D',
    content:
      'Vitamin B12 is essential for red blood cell formation and neurologic function; plant-based eaters may require fortified foods or clinician-guided supplementation. Vitamin D supports calcium absorption and bone health; 25(OH)D levels of 20–50 ng/mL are generally considered sufficient.',
    metadata: { sourceName: 'NIH Office of Dietary Supplements', sourceUrl: 'https://ods.od.nih.gov/', version: '2024' },
  },
];

async function seed() {
  await connectDB();

  for (const food of SEED_FOODS) {
    await FoodItem.findOneAndUpdate({ name: food.name }, food, { upsert: true, new: true });
  }
  console.log(`[Seed] Upserted ${SEED_FOODS.length} FoodItem records.`);

  for (const param of LAB_PARAMETER_CATALOG) {
    await LabParameter.findOneAndUpdate(
      { code: param.code },
      {
        code: param.code,
        name: param.name,
        aliases: param.aliases,
        defaultUnit: param.defaultUnit,
        referenceIntervals: [{ population: 'adult', min: param.min, max: param.max, unit: param.defaultUnit, source: param.sources[0]?.name }],
        educationalSummary: param.referenceRange,
        nutritionalRelevance: param.nutritionalRelevance,
        authoritativeSources: param.sources,
      },
      { upsert: true, new: true }
    );
  }
  console.log(`[Seed] Upserted ${LAB_PARAMETER_CATALOG.length} LabParameter definitions.`);

  for (const doc of SEED_KNOWLEDGE) {
    await KnowledgeDocument.findOneAndUpdate({ title: doc.title, chunkIndex: 0 }, { ...doc, chunkIndex: 0 }, { upsert: true, new: true });
  }
  console.log(`[Seed] Upserted ${SEED_KNOWLEDGE.length} KnowledgeDocument chunks.`);

  process.exit(0);
}

seed().catch((err) => {
  console.error('[Seed] Failed:', err);
  process.exit(1);
});
