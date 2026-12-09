import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  DEFAULT_LAB_REPORTS,
  FOOD_CATALOG,
  PRODUCT_SCANS,
  type FoodCatalogItem,
  type LabReportRecord,
  type MealCategory,
  type ProductScanItem,
} from '../data/nutrilensData'

export interface WorkspaceProfile {
  fullName: string
  age: number
  heightCm: number
  weightKg: number
  activityLevel: 'Sedentary' | 'Lightly active' | 'Moderately active' | 'Very active'
  dietaryPreference: string
  allergies: string
  healthGoal: string
}

export interface LoggedMealEntry {
  id: string
  foodId: string
  title: string
  category: MealCategory
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
  loggedAt: string
}

export interface ShoppingListItem {
  id: string
  name: string
  quantity: string
  checked: boolean
}

export interface WorkspaceSettings {
  notificationsEnabled: boolean
  exampleLogEnabled: boolean
  voiceAutoSpeak: boolean
  voiceLanguage: 'en' | 'hi' | 'kn'
}

export type PlannerSlotsByDate = Record<
  string,
  Record<MealCategory, FoodCatalogItem[]>
>

interface WorkspaceState {
  profile: WorkspaceProfile
  loggedMeals: LoggedMealEntry[]
  hydrationGlasses: number
  plannerByDate: PlannerSlotsByDate
  shoppingList: ShoppingListItem[]
  labReports: LabReportRecord[]
  productScans: ProductScanItem[]
  compareIds: string[]
  settings: WorkspaceSettings
}

const STORAGE_KEY = 'nutrilens_workspace_v2'

const DEFAULT_PROFILE: WorkspaceProfile = {
  fullName: 'Ananya Sharma',
  age: 29,
  heightCm: 166,
  weightKg: 64,
  activityLevel: 'Moderately active',
  dietaryPreference: 'Vegetarian',
  allergies: 'None',
  healthGoal: 'Eat a balanced diet',
}

const DEFAULT_SETTINGS: WorkspaceSettings = {
  notificationsEnabled: true,
  exampleLogEnabled: true,
  voiceAutoSpeak: true,
  voiceLanguage: 'en',
}

const DEFAULT_STATE: WorkspaceState = {
  profile: DEFAULT_PROFILE,
  loggedMeals: [],
  hydrationGlasses: 6,
  plannerByDate: {},
  shoppingList: [],
  labReports: DEFAULT_LAB_REPORTS,
  productScans: PRODUCT_SCANS,
  compareIds: ['rolled-oats', 'granola'],
  settings: DEFAULT_SETTINGS,
}

function loadInitialState(): WorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>
    return {
      profile: { ...DEFAULT_PROFILE, ...parsed.profile },
      loggedMeals: Array.isArray(parsed.loggedMeals) ? parsed.loggedMeals : [],
      hydrationGlasses:
        typeof parsed.hydrationGlasses === 'number'
          ? parsed.hydrationGlasses
          : 6,
      plannerByDate: parsed.plannerByDate ?? {},
      shoppingList: Array.isArray(parsed.shoppingList) ? parsed.shoppingList : [],
      labReports:
        Array.isArray(parsed.labReports) && parsed.labReports.length > 0
          ? parsed.labReports
          : DEFAULT_LAB_REPORTS,
      productScans:
        Array.isArray(parsed.productScans) && parsed.productScans.length > 0
          ? parsed.productScans
          : PRODUCT_SCANS,
      compareIds: Array.isArray(parsed.compareIds)
        ? parsed.compareIds
        : ['rolled-oats', 'granola'],
      settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
    }
  } catch {
    return DEFAULT_STATE
  }
}

export function computeBmi(heightCm: number, weightKg: number) {
  const h = Math.max(heightCm, 100) / 100
  const value = Math.round((weightKg / (h * h)) * 10) / 10
  let label = 'Healthy range'
  let tone: 'sage' | 'sand' | 'clay' = 'sage'
  if (value < 18.5) {
    label = 'Underweight'
    tone = 'sand'
  } else if (value >= 25 && value < 30) {
    label = 'Overweight'
    tone = 'sand'
  } else if (value >= 30) {
    label = 'Obesity'
    tone = 'clay'
  }
  return { value, label, tone }
}

export function computeDailyTargets(profile: WorkspaceProfile) {
  const bmr = 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age - 161
  const multipliers: Record<WorkspaceProfile['activityLevel'], number> = {
    Sedentary: 1.2,
    'Lightly active': 1.375,
    'Moderately active': 1.55,
    'Very active': 1.725,
  }
  let calories = Math.round((bmr * multipliers[profile.activityLevel]) / 10) * 10
  if (profile.healthGoal.toLowerCase().includes('lose')) calories -= 300
  if (profile.healthGoal.toLowerCase().includes('gain') || profile.healthGoal.toLowerCase().includes('muscle')) {
    calories += 250
  }
  calories = Math.max(1400, Math.min(3200, calories))
  const proteinG = Math.round((calories * 0.19) / 4)
  const carbsG = Math.round((calories * 0.52) / 4)
  const fatG = Math.round((calories * 0.29) / 9)
  const fiberG = Math.round((calories / 1000) * 14)
  return { calories, proteinG, carbsG, fatG, fiberG }
}

interface WorkspaceContextValue extends WorkspaceState {
  bmi: ReturnType<typeof computeBmi>
  targets: ReturnType<typeof computeDailyTargets>
  todayCalories: number
  todayProtein: number
  profileCompleteness: number
  searchOpen: boolean
  setSearchOpen: (open: boolean) => void
  logMealOpen: boolean
  setLogMealOpen: (open: boolean) => void
  selectedFood: FoodCatalogItem | null
  setSelectedFood: (food: FoodCatalogItem | null) => void
  updateProfile: (next: WorkspaceProfile) => void
  setHydrationGlasses: (count: number) => void
  logFoodItem: (item: FoodCatalogItem) => void
  removeLoggedMeal: (id: string) => void
  addMealToPlan: (dateKey: string, slot: MealCategory, item: FoodCatalogItem) => void
  removeMealFromPlan: (dateKey: string, slot: MealCategory, index: number) => void
  generateShoppingFromPlan: (dateKey: string) => void
  toggleShoppingItem: (id: string) => void
  addShoppingItem: (name: string, quantity?: string) => void
  toggleCompareId: (id: string) => void
  addProductScan: (scan: ProductScanItem) => void
  addLabReport: (report: LabReportRecord) => void
  updateSettings: (patch: Partial<WorkspaceSettings>) => void
  clearWorkspace: () => void
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WorkspaceState>(loadInitialState)
  const [searchOpen, setSearchOpen] = useState(false)
  const [logMealOpen, setLogMealOpen] = useState(false)
  const [selectedFood, setSelectedFood] = useState<FoodCatalogItem | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors
    }
  }, [state])

  // Global "/" shortcut for search palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(
          (e.target as HTMLElement | null)?.tagName ?? '',
        )
      ) {
        e.preventDefault()
        setSearchOpen(true)
      }
      if (e.key === 'Escape') {
        setSearchOpen(false)
        setLogMealOpen(false)
        setSelectedFood(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const updateProfile = useCallback((next: WorkspaceProfile) => {
    setState((prev) => ({ ...prev, profile: next }))
  }, [])

  const setHydrationGlasses = useCallback((count: number) => {
    const clamped = Math.max(0, Math.min(12, count))
    setState((prev) => ({ ...prev, hydrationGlasses: clamped }))
  }, [])

  const logFoodItem = useCallback((item: FoodCatalogItem) => {
    const entry: LoggedMealEntry = {
      id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      foodId: item.id,
      title: item.title,
      category: item.category,
      calories: item.calories,
      proteinG: item.proteinG,
      carbsG: item.carbsG,
      fatG: item.fatG,
      loggedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }
    setState((prev) => ({
      ...prev,
      loggedMeals: [entry, ...prev.loggedMeals],
    }))
  }, [])

  const removeLoggedMeal = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      loggedMeals: prev.loggedMeals.filter((m) => m.id !== id),
    }))
  }, [])

  const addMealToPlan = useCallback(
    (dateKey: string, slot: MealCategory, item: FoodCatalogItem) => {
      setState((prev) => {
        const dayPlan = prev.plannerByDate[dateKey] ?? {
          Breakfast: [],
          Lunch: [],
          Dinner: [],
          Snacks: [],
        }
        return {
          ...prev,
          plannerByDate: {
            ...prev.plannerByDate,
            [dateKey]: {
              ...dayPlan,
              [slot]: [...dayPlan[slot], item],
            },
          },
        }
      })
    },
    [],
  )

  const removeMealFromPlan = useCallback(
    (dateKey: string, slot: MealCategory, index: number) => {
      setState((prev) => {
        const dayPlan = prev.plannerByDate[dateKey]
        if (!dayPlan) return prev
        return {
          ...prev,
          plannerByDate: {
            ...prev.plannerByDate,
            [dateKey]: {
              ...dayPlan,
              [slot]: dayPlan[slot].filter((_, i) => i !== index),
            },
          },
        }
      })
    },
    [],
  )

  const generateShoppingFromPlan = useCallback((dateKey: string) => {
    setState((prev) => {
      const dayPlan = prev.plannerByDate[dateKey]
      if (!dayPlan) return prev
      const meals = [
        ...dayPlan.Breakfast,
        ...dayPlan.Lunch,
        ...dayPlan.Dinner,
        ...dayPlan.Snacks,
      ]
      const ingredients = meals.flatMap((m) => m.ingredients)
      const existingNames = new Set(
        prev.shoppingList.map((s) => s.name.toLowerCase()),
      )
      const additions: ShoppingListItem[] = ingredients
        .filter((ing) => !existingNames.has(ing.toLowerCase()))
        .map((ing, idx) => ({
          id: `shop-${Date.now()}-${idx}`,
          name: ing,
          quantity: '1 portion',
          checked: false,
        }))
      return {
        ...prev,
        shoppingList: [...additions, ...prev.shoppingList],
      }
    })
  }, [])

  const toggleShoppingItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      shoppingList: prev.shoppingList.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item,
      ),
    }))
  }, [])

  const addShoppingItem = useCallback((name: string, quantity = '1 pack') => {
    const clean = name.trim()
    if (!clean) return
    setState((prev) => ({
      ...prev,
      shoppingList: [
        {
          id: `shop-${Date.now()}`,
          name: clean,
          quantity,
          checked: false,
        },
        ...prev.shoppingList,
      ],
    }))
  }, [])

  const toggleCompareId = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.compareIds.includes(id)
      const next = exists
        ? prev.compareIds.filter((c) => c !== id)
        : [...prev.compareIds.slice(-2), id]
      return { ...prev, compareIds: next }
    })
  }, [])

  const addProductScan = useCallback((scan: ProductScanItem) => {
    setState((prev) => {
      if (prev.productScans.some((p) => p.id === scan.id)) {
        return prev
      }
      return {
        ...prev,
        productScans: [scan, ...prev.productScans],
      }
    })
  }, [])

  const addLabReport = useCallback((report: LabReportRecord) => {
    setState((prev) => ({
      ...prev,
      labReports: [report, ...prev.labReports],
    }))
  }, [])

  const updateSettings = useCallback((patch: Partial<WorkspaceSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }))
  }, [])

  const clearWorkspace = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setState(DEFAULT_STATE)
  }, [])

  const bmi = useMemo(
    () => computeBmi(state.profile.heightCm, state.profile.weightKg),
    [state.profile.heightCm, state.profile.weightKg],
  )

  const targets = useMemo(
    () => computeDailyTargets(state.profile),
    [state.profile],
  )

  const loggedCalories = useMemo(
    () => state.loggedMeals.reduce((sum, m) => sum + m.calories, 0),
    [state.loggedMeals],
  )
  const loggedProtein = useMemo(
    () => state.loggedMeals.reduce((sum, m) => sum + m.proteinG, 0),
    [state.loggedMeals],
  )

  const todayCalories =
    state.loggedMeals.length > 0
      ? loggedCalories
      : state.settings.exampleLogEnabled
        ? 1240
        : 0

  const todayProtein =
    state.loggedMeals.length > 0
      ? loggedProtein
      : state.settings.exampleLogEnabled
        ? 54
        : 0

  const profileCompleteness = useMemo(() => {
    const fields = [
      state.profile.fullName,
      state.profile.age,
      state.profile.heightCm,
      state.profile.weightKg,
      state.profile.activityLevel,
      state.profile.dietaryPreference,
      state.profile.healthGoal,
    ]
    const filled = fields.filter(Boolean).length
    return Math.min(100, Math.round((filled / 9) * 100) + (state.profile.allergies !== 'None' ? 12 : 0))
  }, [state.profile])

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      ...state,
      bmi,
      targets,
      todayCalories,
      todayProtein,
      profileCompleteness,
      searchOpen,
      setSearchOpen,
      logMealOpen,
      setLogMealOpen,
      selectedFood,
      setSelectedFood,
      updateProfile,
      setHydrationGlasses,
      logFoodItem,
      removeLoggedMeal,
      addMealToPlan,
      removeMealFromPlan,
      generateShoppingFromPlan,
      toggleShoppingItem,
      addShoppingItem,
      toggleCompareId,
      addProductScan,
      addLabReport,
      updateSettings,
      clearWorkspace,
    }),
    [
      state,
      bmi,
      targets,
      todayCalories,
      todayProtein,
      profileCompleteness,
      searchOpen,
      logMealOpen,
      selectedFood,
      updateProfile,
      setHydrationGlasses,
      logFoodItem,
      removeLoggedMeal,
      addMealToPlan,
      removeMealFromPlan,
      generateShoppingFromPlan,
      toggleShoppingItem,
      addShoppingItem,
      toggleCompareId,
      addProductScan,
      addLabReport,
      updateSettings,
      clearWorkspace,
    ],
  )

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
      {/* Quick Food Detail Modal */}
      {selectedFood ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedFood.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs"
          onClick={() => setSelectedFood(null)}
        >
          <div
            className="animate-rise-fast panel max-h-[90vh] w-full max-w-lg overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-52 w-full overflow-hidden bg-subtle">
              <img
                src={selectedFood.image}
                alt={selectedFood.title}
                className="h-full w-full object-cover"
              />
              <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-sage-ink uppercase shadow-xs">
                {selectedFood.badge}
              </span>
            </div>
            <div className="p-6">
              <p className="eyebrow-label">{selectedFood.category}</p>
              <h3 className="font-serif-display mt-1 text-2xl text-heading">
                {selectedFood.title}
              </h3>
              <p className="mt-2 text-sm text-muted">{selectedFood.description}</p>
              <div className="mt-4 grid grid-cols-4 gap-2 rounded-xl bg-subtle p-3 text-center">
                <div>
                  <p className="text-xs text-muted">Calories</p>
                  <p className="font-semibold text-ink tabular-nums">
                    {selectedFood.calories} kcal
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Protein</p>
                  <p className="font-semibold text-ink tabular-nums">
                    {selectedFood.proteinG} g
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Carbs</p>
                  <p className="font-semibold text-ink tabular-nums">
                    {selectedFood.carbsG} g
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Fibre</p>
                  <p className="font-semibold text-ink tabular-nums">
                    {selectedFood.fiberG} g
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-sage-bg px-2.5 py-1 text-[11px] font-semibold text-sage-ink tabular-nums">
                  NutriScore {selectedFood.nutriScore}/100
                </span>
                <span className="rounded-full bg-sand-bg px-2.5 py-1 text-[11px] font-semibold text-sand-ink">
                  {selectedFood.glycemicIndex} GI
                </span>
                <span className="rounded-full bg-subtle px-2.5 py-1 text-[11px] font-medium text-muted">
                  Best: {selectedFood.bestTime}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {selectedFood.micronutrients.map((micro) => (
                  <span
                    key={micro.name}
                    className="rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] text-ink"
                  >
                    <strong className="font-semibold">{micro.name}:</strong> {micro.amount}
                  </span>
                ))}
              </div>
              <p className="mt-3 rounded-xl bg-sage-bg/50 px-3 py-2 text-xs text-sage-ink">
                <strong>Nutrition insight:</strong> {selectedFood.nutritionTip}
              </p>
              <div className="mt-4">
                <p className="text-xs font-semibold text-ink">Key ingredients</p>
                <ul className="mt-1.5 space-y-1 text-xs text-muted">
                  {selectedFood.ingredients.map((ing) => (
                    <li key={ing}>• {ing}</li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedFood(null)}
                  className="btn-secondary-cream"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    logFoodItem(selectedFood)
                    setSelectedFood(null)
                  }}
                  className="btn-primary-forest"
                >
                  + Log this meal
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Quick Log a Meal Modal */}
      {logMealOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs"
          onClick={() => setLogMealOpen(false)}
        >
          <div
            className="animate-rise-fast panel w-full max-w-lg p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow-label">
                  <span className="h-1.5 w-1.5 rounded-full bg-green" />
                  QUICK MEAL LOG
                </p>
                <h3 className="font-serif-display mt-1 text-2xl text-heading">
                  Log a meal for today
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLogMealOpen(false)}
                className="btn-secondary-cream min-h-8 px-3 text-xs"
              >
                Close
              </button>
            </div>
            <div className="mt-4 max-h-[60vh] space-y-2.5 overflow-y-auto pr-1">
              {FOOD_CATALOG.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line bg-subtle/60 p-2.5 transition-colors hover:bg-sage-bg/40"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-12 w-12 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {item.title}
                      </p>
                      <p className="text-xs text-muted tabular-nums">
                        {item.calories} kcal · {item.proteinG} g protein ·{' '}
                        {item.category}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logFoodItem(item)
                      setLogMealOpen(false)
                    }}
                    className="btn-primary-forest min-h-8 shrink-0 px-3 text-xs"
                  >
                    + Log
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </WorkspaceContext.Provider>
  )
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext)
  if (!ctx) {
    throw new Error('useWorkspace must be used inside WorkspaceProvider')
  }
  return ctx
}
