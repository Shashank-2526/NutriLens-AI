import { z } from 'zod';
import { NutritionProfile } from '../../models/NutritionProfile.js';
import { FoodItem } from '../../models/FoodItem.js';
import { FoodLog } from '../../models/FoodLog.js';
import { LabReport } from '../../models/LabReport.js';
import { ProductAnalysis } from '../../models/ProductAnalysis.js';
import { UserMemory } from '../../models/UserMemory.js';
import { calculateNutrientsForWeight, sumNutritionItems } from '../nutrition/calculator.js';
import { retrieveKnowledge } from '../rag/ragService.js';
import { getReferenceInfoByCode } from '../lab-analysis/labAnalyzer.js';
import { generatePersonalizedMealPlan } from '../nutrition/mealPlannerService.js';

export const TOOL_DEFINITIONS = [
  {
    type: 'function',
    function: {
      name: 'getUserNutritionProfile',
      description: 'Get the authenticated user nutrition profile, BMI, allergies, dietary preferences, and daily targets.',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'searchFoodDatabase',
      description: 'Search foods in the verified nutrition database (USDA FDC, IFCT 2017, Open Food Facts).',
      parameters: {
        type: 'object',
        properties: { query: { type: 'string' }, limit: { type: 'number' } },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'calculateFoodNutrition',
      description: 'Calculate exact calories and macros for a food item and gram weight using backend math.',
      parameters: {
        type: 'object',
        properties: {
          foodName: { type: 'string' },
          weightG: { type: 'number' },
        },
        required: ['foodName', 'weightG'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'addFoodLog',
      description: 'Save a confirmed food log entry for the user. Only call when user has confirmed or quantities are explicit.',
      parameters: {
        type: 'object',
        properties: {
          mealType: { type: 'string', enum: ['breakfast', 'lunch', 'dinner', 'snack'] },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                quantity: { type: 'number' },
                unit: { type: 'string' },
                weightG: { type: 'number' },
              },
              required: ['name', 'weightG'],
            },
          },
        },
        required: ['items'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getDailyNutrition',
      description: 'Get today or a specific date daily nutrition totals and meal logs.',
      parameters: {
        type: 'object',
        properties: { date: { type: 'string', description: 'ISO date YYYY-MM-DD' } },
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getWeeklyNutritionSummary',
      description: 'Get 7-day nutrition summary for calories, protein, carbs, fat, and fiber.',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'analyzeFoodLabel',
      description: 'Retrieve the latest packaged food label analysis for the user.',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'generateMealPlan',
      description: 'Generate a personalized 1-day or 7-day meal plan respecting allergies and regional preferences.',
      parameters: {
        type: 'object',
        properties: { durationDays: { type: 'number', enum: [1, 7] } },
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'analyzeLabReport',
      description: 'Retrieve the user latest uploaded laboratory report and extracted biomarkers.',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getLabReferenceRange',
      description: 'Look up authoritative reference interval and nutritional relevance for a lab parameter.',
      parameters: {
        type: 'object',
        properties: { parameter: { type: 'string' } },
        required: ['parameter'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'retrieveNutritionKnowledge',
      description: 'Search the RAG knowledge base for authoritative dietary, food, or lab information.',
      parameters: {
        type: 'object',
        properties: { query: { type: 'string' }, category: { type: 'string' } },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getConversationMemory',
      description: 'Retrieve stored user preferences, habits, goals, and report summaries.',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
];

const schemas = {
  getUserNutritionProfile: z.object({}),
  searchFoodDatabase: z.object({ query: z.string().min(1), limit: z.number().min(1).max(20).optional() }),
  calculateFoodNutrition: z.object({ foodName: z.string().min(1), weightG: z.number().positive() }),
  addFoodLog: z.object({
    mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack']).optional(),
    items: z
      .array(
        z.object({
          name: z.string().min(1),
          quantity: z.number().positive().optional(),
          unit: z.string().optional(),
          weightG: z.number().positive(),
        })
      )
      .min(1),
  }),
  getDailyNutrition: z.object({ date: z.string().optional() }),
  getWeeklyNutritionSummary: z.object({}),
  analyzeFoodLabel: z.object({}),
  generateMealPlan: z.object({ durationDays: z.union([z.literal(1), z.literal(7)]).optional() }),
  analyzeLabReport: z.object({}),
  getLabReferenceRange: z.object({ parameter: z.string().min(1) }),
  retrieveNutritionKnowledge: z.object({ query: z.string().min(1), category: z.string().optional() }),
  getConversationMemory: z.object({}),
};

export async function executeTool(name, rawArgs, userId) {
  const validator = schemas[name];
  if (!validator) throw new Error(`Unknown tool: ${name}`);
  const args = validator.parse(rawArgs || {});

  switch (name) {
    case 'getUserNutritionProfile': {
      return (await NutritionProfile.findOne({ userId }).lean()) || { message: 'Profile not set up yet.' };
    }
    case 'searchFoodDatabase': {
      const regex = new RegExp(args.query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      return FoodItem.find({
        $or: [{ name: regex }, { aliases: regex }, { 'localNames.hi': regex }, { 'localNames.kn': regex }],
      })
        .limit(args.limit || 6)
        .lean();
    }
    case 'calculateFoodNutrition': {
      const regex = new RegExp(args.foodName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const food = await FoodItem.findOne({ $or: [{ name: regex }, { aliases: regex }] }).lean();
      if (!food) return { found: false, message: `No verified food record found for "${args.foodName}".` };
      const calculated = calculateNutrientsForWeight(food.nutrientsPer100g, args.weightG);
      return { found: true, foodName: food.name, weightG: args.weightG, source: food.source, nutrition: calculated };
    }
    case 'addFoodLog': {
      const resolvedItems = [];
      for (const item of args.items) {
        const regex = new RegExp(item.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        const food = await FoodItem.findOne({ $or: [{ name: regex }, { aliases: regex }] }).lean();
        if (food) {
          const calc = calculateNutrientsForWeight(food.nutrientsPer100g, item.weightG);
          resolvedItems.push({
            foodItemId: food._id,
            name: food.name,
            quantity: item.quantity || 1,
            unit: item.unit || food.servingDescription || 'serving',
            weightG: item.weightG,
            ...calc,
            source: food.source?.name || 'database',
          });
        } else {
          resolvedItems.push({
            name: item.name,
            quantity: item.quantity || 1,
            unit: item.unit || 'g',
            weightG: item.weightG,
            calories: 0,
            proteinG: 0,
            carbsG: 0,
            fatG: 0,
            fiberG: 0,
            sugarG: 0,
            sodiumMg: 0,
            source: 'unverified_pending_lookup',
          });
        }
      }
      const totals = sumNutritionItems(resolvedItems);
      const log = await FoodLog.create({
        userId,
        mealType: args.mealType || 'snack',
        inputMethod: 'text',
        items: resolvedItems,
        totals,
        confirmedByUser: true,
      });
      return { saved: true, logId: log._id, totals, items: resolvedItems };
    }
    case 'getDailyNutrition': {
      const targetDate = args.date ? new Date(args.date) : new Date();
      const start = new Date(targetDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(targetDate);
      end.setHours(23, 59, 59, 999);
      const logs = await FoodLog.find({ userId, loggedAt: { $gte: start, $lte: end } }).lean();
      const totals = sumNutritionItems(logs.flatMap((l) => l.items));
      return { date: start.toISOString().slice(0, 10), logCount: logs.length, totals, logs };
    }
    case 'getWeeklyNutritionSummary': {
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      const logs = await FoodLog.find({ userId, loggedAt: { $gte: start, $lte: end } }).lean();
      const byDay = {};
      for (const log of logs) {
        const key = new Date(log.loggedAt).toISOString().slice(0, 10);
        if (!byDay[key]) byDay[key] = [];
        byDay[key].push(...log.items);
      }
      const daily = Object.entries(byDay).map(([date, items]) => ({ date, ...sumNutritionItems(items) }));
      return { daysWithLogs: daily.length, daily };
    }
    case 'analyzeFoodLabel': {
      return (await ProductAnalysis.findOne({ userId }).sort({ createdAt: -1 }).lean()) || { message: 'No scanned food labels yet.' };
    }
    case 'generateMealPlan': {
      return generatePersonalizedMealPlan(userId, args.durationDays || 1);
    }
    case 'analyzeLabReport': {
      return (await LabReport.findOne({ userId }).sort({ createdAt: -1 }).lean()) || { message: 'No lab reports uploaded yet.' };
    }
    case 'getLabReferenceRange': {
      return getReferenceInfoByCode(args.parameter) || { message: `No reference entry found for "${args.parameter}".` };
    }
    case 'retrieveNutritionKnowledge': {
      return retrieveKnowledge(args.query, { category: args.category || null, limit: 4 });
    }
    case 'getConversationMemory': {
      return UserMemory.find({ userId }).sort({ updatedAt: -1 }).limit(15).lean();
    }
    default:
      throw new Error(`Unhandled tool: ${name}`);
  }
}
