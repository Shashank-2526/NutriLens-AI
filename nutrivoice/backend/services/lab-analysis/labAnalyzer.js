import fs from 'fs';
import pdfParse from 'pdf-parse';
import { extractTextFromImage } from '../food-analysis/labelAnalyzer.js';

export const LAB_PARAMETER_CATALOG = [
  {
    code: 'HEMOGLOBIN',
    name: 'Hemoglobin',
    aliases: ['hemoglobin', 'haemoglobin', 'hb', 'hgb'],
    defaultUnit: 'g/dL',
    referenceRange: 'Male: 13.5–17.5 g/dL | Female: 12.0–15.5 g/dL',
    min: 12.0,
    max: 17.5,
    nutritionalRelevance: 'Iron, vitamin B12, folate, and dietary protein support red blood cell hemoglobin synthesis.',
    sources: [{ name: 'MedlinePlus: Hemoglobin Test', url: 'https://medlineplus.gov/lab-tests/hemoglobin-test/' }],
  },
  {
    code: 'RBC',
    name: 'Red Blood Cell Count (RBC)',
    aliases: ['rbc', 'red blood cell', 'erythrocytes'],
    defaultUnit: 'million/mcL',
    referenceRange: '4.1–5.9 million/mcL',
    min: 4.1,
    max: 5.9,
    nutritionalRelevance: 'Adequate iron, vitamin B12, folate, and copper are important for erythropoiesis.',
    sources: [{ name: 'MedlinePlus: RBC Count', url: 'https://medlineplus.gov/lab-tests/red-blood-cell-rbc-count/' }],
  },
  {
    code: 'WBC',
    name: 'White Blood Cell Count (WBC)',
    aliases: ['wbc', 'white blood cell', 'leukocytes', 'total leukocyte count'],
    defaultUnit: 'cells/mcL',
    referenceRange: '4,500–11,000 cells/mcL',
    min: 4500,
    max: 11000,
    nutritionalRelevance: 'Balanced protein, zinc, vitamin C, and vitamin D support normal immune cell function.',
    sources: [{ name: 'MedlinePlus: WBC Count', url: 'https://medlineplus.gov/lab-tests/white-blood-count/' }],
  },
  {
    code: 'PLATELETS',
    name: 'Platelet Count',
    aliases: ['platelets', 'platelet count', 'plt'],
    defaultUnit: '10^3/mcL',
    referenceRange: '150–450 x10^3/mcL',
    min: 150,
    max: 450,
    nutritionalRelevance: 'Folate, vitamin B12, and vitamin K contribute to normal hematologic and clotting pathways.',
    sources: [{ name: 'MedlinePlus: Platelet Tests', url: 'https://medlineplus.gov/lab-tests/platelet-tests/' }],
  },
  {
    code: 'MCV',
    name: 'Mean Corpuscular Volume (MCV)',
    aliases: ['mcv'],
    defaultUnit: 'fL',
    referenceRange: '80–100 fL',
    min: 80,
    max: 100,
    nutritionalRelevance: 'Low MCV can be associated with iron status, while elevated MCV can be associated with vitamin B12 or folate status.',
    sources: [{ name: 'MedlinePlus: MCV', url: 'https://medlineplus.gov/lab-tests/mcv-mean-corpuscular-volume/' }],
  },
  {
    code: 'MCH',
    name: 'Mean Corpuscular Hemoglobin (MCH)',
    aliases: ['mch'],
    defaultUnit: 'pg',
    referenceRange: '27–33 pg',
    min: 27,
    max: 33,
    nutritionalRelevance: 'Reflects average hemoglobin per red blood cell; relates to iron and B-vitamin nutrition.',
    sources: [{ name: 'MedlinePlus: Red Blood Cell Indices', url: 'https://medlineplus.gov/lab-tests/complete-blood-count-cbc/' }],
  },
  {
    code: 'FASTING_GLUCOSE',
    name: 'Fasting Blood Glucose',
    aliases: ['fasting glucose', 'fasting blood sugar', 'fbs', 'glucose fasting'],
    defaultUnit: 'mg/dL',
    referenceRange: '70–99 mg/dL (normal fasting)',
    min: 70,
    max: 99,
    nutritionalRelevance: 'Dietary fiber, low-glycemic whole grains, balanced protein, and limiting refined sugars help glycemic stability.',
    sources: [{ name: 'MedlinePlus: Blood Glucose Test', url: 'https://medlineplus.gov/lab-tests/blood-glucose-test/' }],
  },
  {
    code: 'HBA1C',
    name: 'HbA1c (Glycated Hemoglobin)',
    aliases: ['hba1c', 'a1c', 'glycated hemoglobin'],
    defaultUnit: '%',
    referenceRange: 'Below 5.7% (normal)',
    min: 4.0,
    max: 5.6,
    nutritionalRelevance: 'Reflects ~2–3 month average blood glucose; influenced by overall carbohydrate quality, fiber, and meal timing.',
    sources: [{ name: 'MedlinePlus: A1C Test', url: 'https://medlineplus.gov/lab-tests/hemoglobin-a1c-hba1c-test/' }],
  },
  {
    code: 'TOTAL_CHOLESTEROL',
    name: 'Total Cholesterol',
    aliases: ['total cholesterol', 'cholesterol total', 'serum cholesterol'],
    defaultUnit: 'mg/dL',
    referenceRange: 'Desirable: < 200 mg/dL',
    min: 0,
    max: 199,
    nutritionalRelevance: 'Soluble fiber (oats, legumes) and replacing saturated fats with unsaturated fats support healthy lipid levels.',
    sources: [{ name: 'MedlinePlus: Cholesterol Levels', url: 'https://medlineplus.gov/lab-tests/cholesterol-levels/' }],
  },
  {
    code: 'LDL',
    name: 'LDL Cholesterol',
    aliases: ['ldl', 'ldl cholesterol', 'ldl-c'],
    defaultUnit: 'mg/dL',
    referenceRange: 'Optimal: < 100 mg/dL',
    min: 0,
    max: 99,
    nutritionalRelevance: 'Limiting trans and saturated fats while increasing viscous fiber and plant sterols supports healthy LDL.',
    sources: [{ name: 'MedlinePlus: Cholesterol Levels', url: 'https://medlineplus.gov/lab-tests/cholesterol-levels/' }],
  },
  {
    code: 'HDL',
    name: 'HDL Cholesterol',
    aliases: ['hdl', 'hdl cholesterol', 'hdl-c'],
    defaultUnit: 'mg/dL',
    referenceRange: 'Male: >= 40 mg/dL | Female: >= 50 mg/dL',
    min: 40,
    max: 120,
    nutritionalRelevance: 'Regular physical activity and monounsaturated fats (nuts, seeds, olive/mustard oils) support HDL.',
    sources: [{ name: 'MedlinePlus: Cholesterol Levels', url: 'https://medlineplus.gov/lab-tests/cholesterol-levels/' }],
  },
  {
    code: 'TRIGLYCERIDES',
    name: 'Triglycerides',
    aliases: ['triglycerides', 'tg', 'serum triglycerides'],
    defaultUnit: 'mg/dL',
    referenceRange: 'Normal: < 150 mg/dL',
    min: 0,
    max: 149,
    nutritionalRelevance: 'Reducing added sugars, refined carbohydrates, and alcohol while including omega-3 rich foods helps manage triglycerides.',
    sources: [{ name: 'MedlinePlus: Triglycerides Test', url: 'https://medlineplus.gov/lab-tests/triglycerides-test/' }],
  },
  {
    code: 'VITAMIN_B12',
    name: 'Vitamin B12',
    aliases: ['vitamin b12', 'b12', 'cobalamin'],
    defaultUnit: 'pg/mL',
    referenceRange: '200–900 pg/mL (lab-dependent)',
    min: 200,
    max: 900,
    nutritionalRelevance: 'Found primarily in animal-derived foods (dairy, eggs, fish, meat) and fortified foods; vegetarians may need fortified sources or clinician-guided supplementation.',
    sources: [{ name: 'NIH ODS: Vitamin B12', url: 'https://ods.od.nih.gov/factsheets/VitaminB12-HealthProfessional/' }],
  },
  {
    code: 'VITAMIN_D',
    name: 'Vitamin D (25-OH)',
    aliases: ['vitamin d', '25-oh vitamin d', '25 hydroxy vitamin d', 'vit d'],
    defaultUnit: 'ng/mL',
    referenceRange: '20–50 ng/mL (sufficient)',
    min: 20,
    max: 50,
    nutritionalRelevance: 'Obtained via sunlight exposure, fortified dairy/cereals, fatty fish, and mushrooms; supports calcium absorption and bone health.',
    sources: [{ name: 'NIH ODS: Vitamin D', url: 'https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/' }],
  },
  {
    code: 'FERRITIN',
    name: 'Serum Ferritin',
    aliases: ['ferritin', 'serum ferritin'],
    defaultUnit: 'ng/mL',
    referenceRange: 'Male: 30–400 ng/mL | Female: 15–150 ng/mL',
    min: 15,
    max: 400,
    nutritionalRelevance: 'Reflects body iron stores. Vitamin C enhances non-heme iron absorption from lentils, greens, and millets.',
    sources: [{ name: 'MedlinePlus: Ferritin Blood Test', url: 'https://medlineplus.gov/lab-tests/ferritin-blood-test/' }],
  },
  {
    code: 'SERUM_IRON',
    name: 'Serum Iron',
    aliases: ['serum iron', 'iron'],
    defaultUnit: 'mcg/dL',
    referenceRange: '60–170 mcg/dL',
    min: 60,
    max: 170,
    nutritionalRelevance: 'Iron-rich foods include legumes, spinach, sesame seeds, ragi, eggs, and lean meats.',
    sources: [{ name: 'NIH ODS: Iron', url: 'https://ods.od.nih.gov/factsheets/Iron-HealthProfessional/' }],
  },
  {
    code: 'CREATININE',
    name: 'Serum Creatinine',
    aliases: ['creatinine', 'serum creatinine'],
    defaultUnit: 'mg/dL',
    referenceRange: 'Male: 0.7–1.3 mg/dL | Female: 0.6–1.1 mg/dL',
    min: 0.6,
    max: 1.3,
    nutritionalRelevance: 'Hydration and clinician-guided protein intake are relevant when evaluating kidney function markers.',
    sources: [{ name: 'MedlinePlus: Creatinine Test', url: 'https://medlineplus.gov/lab-tests/creatinine-test/' }],
  },
  {
    code: 'BUN',
    name: 'Blood Urea Nitrogen (BUN)',
    aliases: ['bun', 'blood urea nitrogen', 'urea'],
    defaultUnit: 'mg/dL',
    referenceRange: '7–20 mg/dL',
    min: 7,
    max: 20,
    nutritionalRelevance: 'Influenced by hydration status and dietary protein metabolism.',
    sources: [{ name: 'MedlinePlus: BUN Test', url: 'https://medlineplus.gov/lab-tests/bun-blood-urea-nitrogen/' }],
  },
  {
    code: 'ALT',
    name: 'ALT (SGPT)',
    aliases: ['alt', 'sgpt', 'alanine transaminase'],
    defaultUnit: 'U/L',
    referenceRange: '7–56 U/L',
    min: 7,
    max: 56,
    nutritionalRelevance: 'Limiting excess fructose, refined sugars, and alcohol supports liver metabolic health.',
    sources: [{ name: 'MedlinePlus: ALT Blood Test', url: 'https://medlineplus.gov/lab-tests/alt-blood-test/' }],
  },
  {
    code: 'AST',
    name: 'AST (SGOT)',
    aliases: ['ast', 'sgot', 'aspartate transaminase'],
    defaultUnit: 'U/L',
    referenceRange: '10–40 U/L',
    min: 10,
    max: 40,
    nutritionalRelevance: 'Balanced whole-food nutrition and avoiding excess alcohol support healthy liver enzymes.',
    sources: [{ name: 'MedlinePlus: AST Test', url: 'https://medlineplus.gov/lab-tests/ast-test/' }],
  },
  {
    code: 'TSH',
    name: 'Thyroid Stimulating Hormone (TSH)',
    aliases: ['tsh', 'thyroid stimulating hormone'],
    defaultUnit: 'mIU/L',
    referenceRange: '0.4–4.0 mIU/L',
    min: 0.4,
    max: 4.0,
    nutritionalRelevance: 'Adequate iodine (iodized salt) and selenium support normal thyroid hormone metabolism.',
    sources: [{ name: 'MedlinePlus: TSH Test', url: 'https://medlineplus.gov/lab-tests/tsh-thyroid-stimulating-hormone-test/' }],
  },
  {
    code: 'T3',
    name: 'Triiodothyronine (T3)',
    aliases: ['t3', 'total t3', 'free t3'],
    defaultUnit: 'ng/dL',
    referenceRange: '80–200 ng/dL (total T3)',
    min: 80,
    max: 200,
    nutritionalRelevance: 'Selenium and zinc play roles in peripheral conversion of T4 to active T3.',
    sources: [{ name: 'MedlinePlus: Triiodothyronine (T3)', url: 'https://medlineplus.gov/lab-tests/triiodothyronine-t3-tests/' }],
  },
  {
    code: 'T4',
    name: 'Thyroxine (T4)',
    aliases: ['t4', 'total t4', 'free t4'],
    defaultUnit: 'mcg/dL',
    referenceRange: '5.0–12.0 mcg/dL (total T4)',
    min: 5.0,
    max: 12.0,
    nutritionalRelevance: 'Iodine is an essential structural component of thyroxine (T4).',
    sources: [{ name: 'MedlinePlus: Thyroxine (T4) Test', url: 'https://medlineplus.gov/lab-tests/thyroxine-t4-test/' }],
  },
  {
    code: 'SODIUM',
    name: 'Serum Sodium',
    aliases: ['sodium', 'na+', 'serum sodium'],
    defaultUnit: 'mEq/L',
    referenceRange: '136–145 mEq/L',
    min: 136,
    max: 145,
    nutritionalRelevance: 'Fluid balance and dietary sodium intake affect electrolyte homeostasis.',
    sources: [{ name: 'MedlinePlus: Sodium Blood Test', url: 'https://medlineplus.gov/lab-tests/sodium-blood-test/' }],
  },
  {
    code: 'POTASSIUM',
    name: 'Serum Potassium',
    aliases: ['potassium', 'k+', 'serum potassium'],
    defaultUnit: 'mEq/L',
    referenceRange: '3.5–5.0 mEq/L',
    min: 3.5,
    max: 5.0,
    nutritionalRelevance: 'Fruits, vegetables, and pulses provide dietary potassium; kidney function influences blood potassium.',
    sources: [{ name: 'MedlinePlus: Potassium Blood Test', url: 'https://medlineplus.gov/lab-tests/potassium-blood-test/' }],
  },
  {
    code: 'CALCIUM',
    name: 'Serum Calcium',
    aliases: ['calcium', 'serum calcium', 'ca'],
    defaultUnit: 'mg/dL',
    referenceRange: '8.5–10.2 mg/dL',
    min: 8.5,
    max: 10.2,
    nutritionalRelevance: 'Calcium-rich foods (dairy, ragi, sesame, fortified foods) and vitamin D support bone mineral balance.',
    sources: [{ name: 'MedlinePlus: Calcium Blood Test', url: 'https://medlineplus.gov/lab-tests/calcium-blood-test/' }],
  },
];

export async function extractTextFromLabFile(filePath, mimeType) {
  if (mimeType === 'application/pdf') {
    const buffer = fs.readFileSync(filePath);
    const parsed = await pdfParse(buffer);
    return parsed.text || '';
  }
  return extractTextFromImage(filePath);
}

/**
 * Extract structured lab biomarkers from report text without fabricating values.
 */
export function parseLabReportText(rawText = '') {
  const lines = rawText
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const parameters = [];
  const seenCodes = new Set();

  for (const line of lines) {
    const lowerLine = line.toLowerCase();
    for (const def of LAB_PARAMETER_CATALOG) {
      if (seenCodes.has(def.code)) continue;
      const matchedAlias = def.aliases.find((alias) => {
        const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`\\b${escaped}\\b`, 'i').test(lowerLine);
      });
      if (!matchedAlias) continue;

      const valueMatch = line.match(/[:\s]+(\d+(?:\.\d+)?)\s*([a-zA-Z%/^0-9]+)?/);
      const value = valueMatch ? Number.parseFloat(valueMatch[1]) : null;
      const unit = valueMatch && valueMatch[2] ? valueMatch[2] : def.defaultUnit;

      const rangeMatch = line.match(/(\d+(?:\.\d+)?\s*[-–]\s*\d+(?:\.\d+)?)/);
      const labReferenceRange = rangeMatch ? rangeMatch[1] : def.referenceRange;

      let flag = 'unknown';
      if (value !== null && typeof def.min === 'number' && typeof def.max === 'number') {
        if (value < def.min) flag = 'low';
        else if (value > def.max) flag = 'high';
        else flag = 'normal';
      }

      if (/\bhigh\b|\bH\b/.test(line)) flag = 'high';
      if (/\blow\b|\bL\b/.test(line)) flag = 'low';

      seenCodes.add(def.code);
      parameters.push({
        name: def.name,
        normalizedCode: def.code,
        value,
        rawValue: value !== null ? String(value) : '',
        unit,
        labReferenceRange,
        flag,
        confidence: value !== null ? 0.85 : 0.45,
        explanation: `Reference interval (general adult): ${def.referenceRange}. Lab-specific intervals on your report take precedence.`,
        nutritionalRelevance: def.nutritionalRelevance,
        sources: def.sources,
      });
    }
  }

  return parameters;
}

export function getReferenceInfoByCode(query = '') {
  const q = query.toLowerCase().trim();
  return (
    LAB_PARAMETER_CATALOG.find(
      (item) => item.code.toLowerCase() === q || item.name.toLowerCase().includes(q) || item.aliases.some((a) => a.toLowerCase() === q)
    ) || null
  );
}
