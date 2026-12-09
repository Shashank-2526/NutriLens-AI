import {
  ChevronLeft,
  ChevronRight,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWorkspace } from '../context/WorkspaceContext'
import { FOOD_CATALOG, type MealCategory } from '../data/nutrilensData'

const SLOTS: MealCategory[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks']

export function MealPlannerPage() {
  const navigate = useNavigate()
  const {
    plannerByDate,
    addMealToPlan,
    removeMealFromPlan,
    generateShoppingFromPlan,
  } = useWorkspace()

  const [dateKey, setDateKey] = useState('2026-12-04')
  const [pickingSlot, setPickingSlot] = useState<MealCategory | null>(null)

  const dayPlan = plannerByDate[dateKey] ?? {
    Breakfast: [],
    Lunch: [],
    Dinner: [],
    Snacks: [],
  }

  const plannedCalories = useMemo(() => {
    return SLOTS.flatMap((s) => dayPlan[s]).reduce(
      (sum, item) => sum + item.calories,
      0,
    )
  }, [dayPlan])

  function shiftDate(delta: number) {
    const d = new Date(`${dateKey}T12:00:00`)
    d.setDate(d.getDate() + delta)
    setDateKey(d.toISOString().slice(0, 10))
  }

  return (
    <div className="space-y-6 pb-8">
      <section className="animate-rise flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">
            <span className="h-1.5 w-1.5 rounded-full bg-green" />
            DAILY SCHEDULE
          </p>
          <h1 className="font-serif-display mt-1.5 text-[clamp(30px,3vw,42px)] leading-tight tracking-[-0.025em] text-heading">
            Meal Planner
          </h1>
          <p className="mt-1 text-sm text-muted">
            Organise your meals ahead of time and build a shopping list in one click.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            generateShoppingFromPlan(dateKey)
            navigate('/shopping')
          }}
          className="btn-secondary-cream"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>Shopping list</span>
        </button>
      </section>

      {/* Daily Plan Bar */}
      <div className="animate-rise stagger-1 panel flex flex-wrap items-center justify-between gap-4 px-5 py-4">
        <div>
          <p className="eyebrow-label">DAILY PLAN</p>
          <p className="font-serif-display mt-0.5 text-xl text-heading">
            {dateKey === '2026-12-04' ? 'Today · Dec 4, 2026' : dateKey}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shiftDate(-1)}
            aria-label="Previous day"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-subtle text-ink hover:bg-sage-bg/50"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <input
            type="date"
            value={dateKey}
            onChange={(e) => setDateKey(e.target.value)}
            className="h-9 rounded-lg border border-line bg-subtle px-3 text-xs font-medium text-ink outline-none"
          />
          <button
            type="button"
            onClick={() => shiftDate(1)}
            aria-label="Next day"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-subtle text-ink hover:bg-sage-bg/50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <span className="rounded-full bg-sage-bg px-3.5 py-1.5 text-xs font-semibold text-sage-ink tabular-nums">
          {plannedCalories.toLocaleString()} planned kcal
        </span>
      </div>

      {/* 2x2 Slot Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {SLOTS.map((slot, idx) => {
          const entries = dayPlan[slot]
          const slotKcal = entries.reduce((sum, i) => sum + i.calories, 0)
          return (
            <div
              key={slot}
              className={`animate-rise panel flex min-h-[210px] flex-col justify-between p-5 stagger-${idx + 1}`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="font-serif-display text-xl text-heading">{slot}</h2>
                  <span className="text-xs font-medium text-muted tabular-nums">
                    {slotKcal} kcal
                  </span>
                </div>

                {entries.length === 0 ? (
                  <div className="mt-4 flex h-28 flex-col items-center justify-center rounded-xl border border-dashed border-line bg-subtle/50 p-4 text-center">
                    <p className="text-xs text-muted">
                      Nothing planned for {slot.toLowerCase()} yet.
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 space-y-2">
                    {entries.map((meal, mealIdx) => (
                      <div
                        key={`${meal.id}-${mealIdx}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-line bg-subtle/60 p-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img
                            src={meal.image}
                            alt={meal.title}
                            className="h-10 w-10 shrink-0 rounded-lg object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-ink">
                              {meal.title}
                            </p>
                            <p className="text-[11px] text-muted tabular-nums">
                              {meal.calories} kcal · {meal.proteinG} g protein
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeMealFromPlan(dateKey, slot, mealIdx)}
                          aria-label={`Remove ${meal.title}`}
                          className="rounded-lg p-1.5 text-muted hover:bg-danger-bg hover:text-danger-ink"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setPickingSlot(slot)}
                className="btn-secondary-cream mt-4 w-full text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add meal</span>
              </button>
            </div>
          )
        })}
      </div>

      {/* Add Meal Picker Modal */}
      {pickingSlot ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs"
          onClick={() => setPickingSlot(null)}
        >
          <div
            className="animate-rise-fast panel w-full max-w-lg p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-2xl text-heading">
                Add to {pickingSlot}
              </h3>
              <button
                type="button"
                onClick={() => setPickingSlot(null)}
                className="btn-secondary-cream min-h-8 px-3 text-xs"
              >
                Close
              </button>
            </div>
            <div className="mt-4 max-h-[60vh] space-y-2.5 overflow-y-auto pr-1">
              {FOOD_CATALOG.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line bg-subtle/60 p-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-11 w-11 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-ink">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-muted tabular-nums">
                        {item.calories} kcal · {item.proteinG} g protein
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      addMealToPlan(dateKey, pickingSlot, item)
                      setPickingSlot(null)
                    }}
                    className="btn-primary-forest min-h-8 px-3 text-xs"
                  >
                    + Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
