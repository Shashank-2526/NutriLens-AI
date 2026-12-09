import axios from 'axios'
import { AppError } from '../utils/AppError.js'
import type { NutritionFieldSet } from '../utils/healthLogic.js'
import { lookupBarcodeListCom } from './barcodeListClient.js'
import {
  enrichMissingMicronutrientsOnly,
  enrichProductNutritionByName,
} from './nutritionEnrichmentClient.js'

export interface MicronutrientFields {
  vitaminA_ug: number | null
  vitaminC_mg: number | null
  vitaminD_ug: number | null
  calcium_mg: number | null
  iron_mg: number | null
  potassium_mg: number | null
}

export interface MappedBarcodeProduct {
  barcode: string
  extractedNutrition: NutritionFieldSet
  micronutrients: MicronutrientFields
  ingredients: string[]
  allergens: string[]
  warnings: string[]
}

interface OffProductPayload {
  status?: number
  product?: {
    product_name?: string
    brands?: string
    serving_size?: string
    ingredients_text?: string
    allergens_tags?: string[]
    nutriments?: Record<string, unknown>
  }
}

function readNum(
  nutriments: Record<string, unknown>,
  key: string,
): number | null {
  const val = nutriments[key]
  if (typeof val === 'number' && Number.isFinite(val)) {
    return val
  }
  if (typeof val === 'string' && val.trim() !== '') {
    const parsed = Number(val)
    if (Number.isFinite(parsed)) {
      return parsed
    }
  }
  return null
}

function roundMacro(val: number | null): number | null {
  return val === null ? null : Math.round(val * 100) / 100
}

function toMilligrams(
  nutriments: Record<string, unknown>,
  baseKey: string,
  suffix: '_serving' | '_100g',
): number | null {
  const raw =
    readNum(nutriments, `${baseKey}${suffix}`) ??
    (suffix === '_serving' ? readNum(nutriments, `${baseKey}_100g`) : null)
  if (raw === null) return null
  const unit = String(nutriments[`${baseKey}_unit`] ?? 'g').toLowerCase()
  if (unit === 'mg') return Math.round(raw * 10) / 10
  if (unit === 'µg' || unit === 'ug' || unit === 'mcg') {
    return Math.round((raw / 1000) * 100) / 100
  }
  // Open Food Facts stores *_100g / *_serving values in grams by default.
  return Math.round(raw * 1000 * 10) / 10
}

function toMicrograms(
  nutriments: Record<string, unknown>,
  baseKey: string,
  suffix: '_serving' | '_100g',
): number | null {
  const raw =
    readNum(nutriments, `${baseKey}${suffix}`) ??
    (suffix === '_serving' ? readNum(nutriments, `${baseKey}_100g`) : null)
  if (raw === null) return null
  const unit = String(nutriments[`${baseKey}_unit`] ?? 'g').toLowerCase()
  if (unit === 'µg' || unit === 'ug' || unit === 'mcg') {
    return Math.round(raw * 10) / 10
  }
  if (unit === 'mg') return Math.round(raw * 1000 * 10) / 10
  return Math.round(raw * 1_000_000 * 10) / 10
}

function hasAnyMicronutrient(m: MicronutrientFields): boolean {
  return Object.values(m).some((v) => v !== null)
}

export function mapOpenFoodFactsProduct(
  barcode: string,
  payload: OffProductPayload,
): MappedBarcodeProduct {
  const product = payload.product
  if (!product || payload.status === 0) {
    throw new AppError(
      404,
      'PRODUCT_NOT_FOUND',
      `Barcode ${barcode} was not found in Open Food Facts. You can upload a photo of the nutrition label instead.`,
    )
  }

  const nutriments = product.nutriments ?? {}
  const hasServing =
    Boolean(product.serving_size) &&
    readNum(nutriments, 'energy-kcal_serving') !== null
  const suffix: '_serving' | '_100g' = hasServing ? '_serving' : '_100g'

  const brandPrefix = product.brands ? `${product.brands.split(',')[0].trim()} — ` : ''
  const rawName = product.product_name?.trim() || `Product (${barcode})`
  const productName = rawName.toLowerCase().startsWith(brandPrefix.toLowerCase().trim())
    ? rawName
    : `${brandPrefix}${rawName}`

  const extractedNutrition: NutritionFieldSet = {
    productName,
    servingSize: hasServing ? (product.serving_size ?? '100 g') : '100 g',
    calories: roundMacro(readNum(nutriments, `energy-kcal${suffix}`)),
    proteinG: roundMacro(readNum(nutriments, `proteins${suffix}`)),
    carbohydratesG: roundMacro(readNum(nutriments, `carbohydrates${suffix}`)),
    totalFatG: roundMacro(readNum(nutriments, `fat${suffix}`)),
    saturatedFatG: roundMacro(readNum(nutriments, `saturated-fat${suffix}`)),
    transFatG: roundMacro(readNum(nutriments, `trans-fat${suffix}`)),
    totalSugarG: roundMacro(readNum(nutriments, `sugars${suffix}`)),
    addedSugarG: roundMacro(readNum(nutriments, `added-sugars${suffix}`)),
    sodiumMg: toMilligrams(nutriments, 'sodium', suffix),
  }

  const micronutrients: MicronutrientFields = {
    vitaminA_ug: toMicrograms(nutriments, 'vitamin-a', suffix),
    vitaminC_mg: toMilligrams(nutriments, 'vitamin-c', suffix),
    vitaminD_ug: toMicrograms(nutriments, 'vitamin-d', suffix),
    calcium_mg: toMilligrams(nutriments, 'calcium', suffix),
    iron_mg: toMilligrams(nutriments, 'iron', suffix),
    potassium_mg: toMilligrams(nutriments, 'potassium', suffix),
  }

  const ingredients = product.ingredients_text
    ? product.ingredients_text
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 30)
    : []

  const allergens = (product.allergens_tags ?? [])
    .map((tag) => tag.replace(/^[a-z]{2}:/, '').trim())
    .filter(Boolean)

  const warnings: string[] = []
  if (!hasServing) {
    warnings.push(
      'Values shown are per 100 g from Open Food Facts. Verify against the package label before confirming.',
    )
  }

  return {
    barcode,
    extractedNutrition,
    micronutrients,
    ingredients,
    allergens,
    warnings,
  }
}

export async function lookupOpenFoodFactsBarcode(
  barcode: string,
): Promise<MappedBarcodeProduct> {
  const fields =
    'product_name,brands,serving_size,nutriments,ingredients_text,allergens_tags,nutriscore_grade,image_front_url'
  const endpoints = [
    `https://in.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`,
    `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`,
  ]

  let lastErr: unknown = null
  for (const url of endpoints) {
    try {
      const { data } = await axios.get<OffProductPayload>(url, {
        params: { fields },
        timeout: 8000,
        headers: {
          'User-Agent': 'NutriLens-AI/1.0 (https://nutrilens.ai)',
        },
      })
      if (data?.product && data.status !== 0) {
        return mapOpenFoodFactsProduct(barcode, data)
      }
    } catch (err) {
      lastErr = err
    }
  }

  if (lastErr instanceof AppError) {
    throw lastErr
  }
  if (axios.isAxiosError(lastErr) && lastErr.response?.status === 404) {
    throw new AppError(
      404,
      'PRODUCT_NOT_FOUND',
      `Barcode ${barcode} was not found in Open Food Facts. You can upload a photo of the nutrition label instead.`,
    )
  }
  throw new AppError(
    404,
    'PRODUCT_NOT_FOUND',
    `Barcode ${barcode} was not found in Open Food Facts India/World. Try searching by name or scanning the label.`,
  )
}

export interface IndianFoodSearchItem {
  barcode: string
  name: string
  brand: string
  servingSize: string
  calories: number | null
  proteinG: number | null
  carbsG: number | null
  fatG: number | null
  sugarG: number | null
  fiberG?: number | null
  saturatedFatG?: number | null
  sodiumMg: number | null
  grade?: string
  score?: number
  imageUrl?: string
  source: string
}

const CURATED_INDIAN_FOODS: IndianFoodSearchItem[] = [
  {
    barcode: '8901725111014',
    name: 'Saffola Rolled Oats',
    brand: 'Saffola',
    servingSize: '40 g',
    calories: 152,
    proteinG: 5.2,
    carbsG: 26.8,
    fatG: 2.9,
    sugarG: 0.4,
    sodiumMg: 3,
    grade: 'A',
    source: 'indian-food-db',
  },
  {
    barcode: '8901262010016',
    name: 'Amul Taaza Toned Milk',
    brand: 'Amul',
    servingSize: '200 ml',
    calories: 116,
    proteinG: 6.0,
    carbsG: 9.6,
    fatG: 6.0,
    sugarG: 9.6,
    sodiumMg: 90,
    grade: 'A',
    source: 'indian-food-db',
  },
  {
    barcode: '8901262150019',
    name: 'Amul Malai Paneer',
    brand: 'Amul',
    servingSize: '100 g',
    calories: 296,
    proteinG: 18.0,
    carbsG: 3.5,
    fatG: 23.0,
    sugarG: 1.5,
    sodiumMg: 22,
    grade: 'B',
    source: 'indian-food-db',
  },
  {
    barcode: '8901058851229',
    name: 'Maggi 2-Minute Masala Noodles',
    brand: 'Nestle India',
    servingSize: '70 g',
    calories: 298,
    proteinG: 6.2,
    carbsG: 44.5,
    fatG: 10.8,
    sugarG: 1.8,
    sodiumMg: 820,
    grade: 'D',
    source: 'indian-food-db',
  },
  {
    barcode: '8901063152106',
    name: 'Britannia Marie Gold Biscuits',
    brand: 'Britannia',
    servingSize: '30 g',
    calories: 134,
    proteinG: 2.4,
    carbsG: 23.2,
    fatG: 3.4,
    sugarG: 6.3,
    sodiumMg: 120,
    grade: 'C',
    source: 'indian-food-db',
  },
  {
    barcode: '8904063200013',
    name: 'Tata Sampann Unpolished Toor Dal',
    brand: 'Tata Sampann',
    servingSize: '100 g',
    calories: 343,
    proteinG: 22.3,
    carbsG: 62.8,
    fatG: 1.5,
    sugarG: 2.8,
    fiberG: 15.0,
    saturatedFatG: 0.3,
    sodiumMg: 17,
    grade: 'A',
    score: 91,
    source: 'open-food-facts-india',
  },
  {
    barcode: '8901491101837',
    name: 'Epigamia Natural Greek Yogurt',
    brand: 'Epigamia',
    servingSize: '90 g',
    calories: 92,
    proteinG: 8.5,
    carbsG: 5.2,
    fatG: 4.1,
    sugarG: 3.9,
    fiberG: 0,
    saturatedFatG: 2.5,
    sodiumMg: 48,
    grade: 'A',
    score: 86,
    source: 'open-food-facts-india',
  },
  {
    barcode: '8906067021014',
    name: 'Pintola All Natural Peanut Butter (Unsweetened)',
    brand: 'Pintola',
    servingSize: '32 g',
    calories: 198,
    proteinG: 9.6,
    carbsG: 6.0,
    fatG: 16.0,
    sugarG: 1.2,
    fiberG: 2.8,
    saturatedFatG: 2.4,
    sodiumMg: 5,
    grade: 'A',
    score: 88,
    source: 'open-food-facts-india',
  },
  {
    barcode: '8901063010017',
    name: 'Britannia 100% Whole Wheat Bread',
    brand: 'Britannia',
    servingSize: '50 g',
    calories: 128,
    proteinG: 4.8,
    carbsG: 24.5,
    fatG: 1.2,
    sugarG: 2.1,
    fiberG: 3.2,
    saturatedFatG: 0.3,
    sodiumMg: 210,
    grade: 'B',
    score: 76,
    source: 'open-food-facts-india',
  },
]

function computeQuickItemScore(item: {
  proteinG: number | null
  sugarG: number | null
  fiberG?: number | null
  saturatedFatG?: number | null
  sodiumMg: number | null
}): { score: number; grade: 'A' | 'B' | 'C' | 'D' } {
  let score = 72
  if (item.proteinG !== null && item.proteinG >= 10) score += 10
  if (item.fiberG !== null && item.fiberG !== undefined && item.fiberG >= 4) score += 10
  if (item.sugarG !== null && item.sugarG > 10) score -= Math.min(25, Math.round((item.sugarG - 10) * 1.4))
  if (item.saturatedFatG !== null && item.saturatedFatG !== undefined && item.saturatedFatG > 4) {
    score -= Math.min(15, Math.round((item.saturatedFatG - 4) * 2))
  }
  if (item.sodiumMg !== null && item.sodiumMg > 350) score -= Math.min(20, Math.round((item.sodiumMg - 350) / 30))
  score = Math.max(20, Math.min(98, score))
  const grade = score >= 80 ? 'A' : score >= 65 ? 'B' : score >= 50 ? 'C' : 'D'
  return { score, grade }
}

async function searchUsdaFoods(query: string): Promise<IndianFoodSearchItem[]> {
  const apiKey = process.env.USDA_API_KEY || 'DEMO_KEY'
  const { data } = await axios.get<{
    foods?: Array<{
      fdcId?: number
      description?: string
      brandOwner?: string
      servingSize?: number
      servingSizeUnit?: string
      foodNutrients?: Array<{ nutrientId?: number; value?: number; unitName?: string }>
    }>
  }>('https://api.nal.usda.gov/fdc/v1/foods/search', {
    params: { api_key: apiKey, query, pageSize: 6 },
    timeout: 6500,
  })

  return (data.foods ?? [])
    .filter((f) => Boolean(f.description))
    .map((f) => {
      const n = f.foodNutrients ?? []
      const getVal = (id: number) => {
        const hit = n.find((x) => x.nutrientId === id)
        return typeof hit?.value === 'number' ? roundMacro(hit.value) : null
      }
      const proteinG = getVal(1003)
      const sugarG = getVal(2000)
      const fiberG = getVal(1079)
      const saturatedFatG = getVal(1258)
      const sodiumMg = getVal(1093)
      const { score, grade } = computeQuickItemScore({
        proteinG,
        sugarG,
        fiberG,
        saturatedFatG,
        sodiumMg,
      })
      return {
        barcode: f.fdcId ? `USDA-${f.fdcId}` : '',
        name: f.description!.trim(),
        brand: f.brandOwner?.trim() || 'USDA FoodData Central',
        servingSize: f.servingSize ? `${f.servingSize} ${f.servingSizeUnit || 'g'}` : '100 g',
        calories: getVal(1008),
        proteinG,
        carbsG: getVal(1005),
        fatG: getVal(1004),
        sugarG,
        fiberG,
        saturatedFatG,
        sodiumMg,
        grade,
        score,
        source: 'usda-fdc',
      }
    })
}

export async function searchIndianOpenFoodFacts(
  query: string,
): Promise<IndianFoodSearchItem[]> {
  const q = query.trim().toLowerCase()
  const localMatches = CURATED_INDIAN_FOODS.filter(
    (item) =>
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.brand.toLowerCase().includes(q) ||
      item.barcode.includes(q),
  )

  if (!q) return localMatches

  const [offSettled, usdaSettled] = await Promise.allSettled([
    axios.get<{
      products?: Array<{
        code?: string
        product_name?: string
        brands?: string
        serving_size?: string
        nutriscore_grade?: string
        image_front_small_url?: string
        nutriments?: Record<string, unknown>
      }>
    }>('https://in.openfoodfacts.org/cgi/search.pl', {
      params: {
        search_terms: query,
        search_simple: 1,
        action: 'process',
        json: 1,
        page_size: 6,
        fields:
          'code,product_name,brands,serving_size,nutriscore_grade,image_front_small_url,nutriments',
      },
      timeout: 6500,
      headers: {
        'User-Agent': 'NutriLens-AI/1.0 (https://nutrilens.ai)',
      },
    }),
    searchUsdaFoods(query),
  ])

  const offItems: IndianFoodSearchItem[] =
    offSettled.status === 'fulfilled'
      ? (offSettled.value.data.products ?? [])
          .filter((p) => Boolean(p.product_name?.trim()))
          .map((p) => {
            const n = p.nutriments ?? {}
            const proteinG = roundMacro(readNum(n, 'proteins_100g'))
            const sugarG = roundMacro(readNum(n, 'sugars_100g'))
            const fiberG = roundMacro(readNum(n, 'fiber_100g'))
            const saturatedFatG = roundMacro(readNum(n, 'saturated-fat_100g'))
            const sodiumMg = toMilligrams(n, 'sodium', '_100g')
            const { score, grade } = computeQuickItemScore({
              proteinG,
              sugarG,
              fiberG,
              saturatedFatG,
              sodiumMg,
            })
            return {
              barcode: p.code || '',
              name: p.product_name!.trim(),
              brand: p.brands?.split(',')[0]?.trim() || 'Open Food Facts',
              servingSize: p.serving_size || '100 g',
              calories: roundMacro(readNum(n, 'energy-kcal_100g')),
              proteinG,
              carbsG: roundMacro(readNum(n, 'carbohydrates_100g')),
              fatG: roundMacro(readNum(n, 'fat_100g')),
              sugarG,
              fiberG,
              saturatedFatG,
              sodiumMg,
              grade: p.nutriscore_grade?.toUpperCase() || grade,
              score,
              imageUrl: p.image_front_small_url,
              source: 'open-food-facts',
            }
          })
      : []

  const usdaItems: IndianFoodSearchItem[] =
    usdaSettled.status === 'fulfilled' ? usdaSettled.value : []

  const seen = new Set(localMatches.map((m) => m.barcode || m.name.toLowerCase()))
  const merged = [...localMatches]
  for (const item of [...offItems, ...usdaItems]) {
    const key = item.barcode || item.name.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      merged.push(item)
    }
  }
  return merged.slice(0, 12)
}

export async function lookupBarcodeProduct(
  barcode: string,
): Promise<MappedBarcodeProduct> {
  try {
    const offResult = await lookupOpenFoodFactsBarcode(barcode)
    if (offResult.extractedNutrition.productName === `Product (${barcode})`) {
      const alt = await lookupBarcodeListCom(barcode)
      if (alt?.extractedNutrition.productName) {
        offResult.extractedNutrition.productName =
          alt.extractedNutrition.productName
      }
    }
    if (offResult.extractedNutrition.calories === null) {
      return await enrichProductNutritionByName(offResult)
    }
    if (!hasAnyMicronutrient(offResult.micronutrients)) {
      return await enrichMissingMicronutrientsOnly(offResult)
    }
    return offResult
  } catch (offErr) {
    const fallback = await lookupBarcodeListCom(barcode)
    if (fallback) {
      return await enrichProductNutritionByName(fallback)
    }
    if (offErr instanceof AppError && offErr.code === 'PRODUCT_NOT_FOUND') {
      throw new AppError(
        404,
        'PRODUCT_NOT_FOUND',
        `Barcode ${barcode} was not found in Open Food Facts or barcode-list.com. You can capture or upload a photo of the nutrition label instead.`,
      )
    }
    throw offErr
  }
}
