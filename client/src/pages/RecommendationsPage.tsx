import { ArrowRight, ChevronRight, Sprout } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useWorkspace } from '../context/WorkspaceContext'
import {
  FOOD_CATALOG,
  HERO_IDLI_IMAGE,
  type MealCategory,
} from '../data/nutrilensData'
import { cn } from '../utils/cn'

const CATEGORIES: Array<'All foods' | MealCategory> = [
  'All foods',
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snacks',
]

export function RecommendationsPage() {
  const { profile, setSelectedFood } = useWorkspace()
  const [filter, setFilter] = useState<'All foods' | MealCategory>('All foods')

  const items = useMemo(
    () =>
      filter === 'All foods'
        ? FOOD_CATALOG
        : FOOD_CATALOG.filter((f) => f.category === filter),
    [filter],
  )

  return (
    <div className="space-y-8 pb-8">
      {/* Header */}
      <section className="animate-rise flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">
            <span className="h-1.5 w-1.5 rounded-full bg-green" />
            FOOD DISCOVERY
          </p>
          <h1 className="font-serif-display mt-1.5 text-[clamp(30px,3vw,42px)] leading-tight tracking-[-0.025em] text-heading">
            A little goodness on your plate
          </h1>
          <p className="mt-1 text-sm text-muted">
            Discover colourful, nourishing meals inspired by Indian favourites and everyday ingredients.
          </p>
        </div>

        <Link to="/planner" className="btn-secondary-cream text-link-arrow">
          <span>Open meal planner</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>

      {/* Light Sage Editorial Hero */}
      <section className="animate-rise stagger-1 overflow-hidden rounded-[17px] border border-line bg-sage-bg/70">
        <div className="grid items-center lg:grid-cols-12">
          <div className="p-7 sm:p-9 lg:col-span-6">
            <span className="eyebrow-label text-sage-ink">
              <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
              THE NUTRILENS TABLE
            </span>
            <h2 className="font-serif-display mt-3 text-[clamp(28px,2.8vw,38px)] leading-[1.1] text-heading">
              Eat well.
              <br />
              Make it yours.
            </h2>
            <p className="mt-3 max-w-md text-sm text-muted">
              Easy ideas for every part of your day, including swaps that make them your own.
            </p>
          </div>
          <div className="h-60 overflow-hidden lg:col-span-6 lg:h-68">
            <img
              src={HERO_IDLI_IMAGE}
              alt="Steamed idli with sambar and coconut chutney"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Meal Grid */}
      <section className="animate-rise stagger-2 space-y-4">
        <div>
          <h2 className="font-serif-display text-2xl text-heading">
            Find your next meal
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Ideas for your goal: {profile.healthGoal.toLowerCase()}. Always check ingredient lists for allergens.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((tab) => {
            const active = filter === tab
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={cn(
                  'rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-all',
                  active
                    ? 'border-sage-bg bg-sage-bg font-semibold text-sage-ink'
                    : 'border-line bg-surface text-muted hover:bg-subtle hover:text-ink',
                )}
              >
                {tab}
              </button>
            )
          })}
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {items.map((food, idx) => (
            <button
              key={food.id}
              type="button"
              onClick={() => setSelectedFood(food)}
              className={cn(
                'panel panel-interactive group animate-rise overflow-hidden text-left',
                `stagger-${(idx % 6) + 1}`,
              )}
            >
              <div className="relative h-44 w-full overflow-hidden bg-subtle">
                <img
                  src={food.image}
                  alt={food.title}
                  className="card-img-zoom h-full w-full object-cover"
                />
                <span
                  className={cn(
                    'absolute top-3 left-3 rounded-full bg-surface/95 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase shadow-2xs',
                    food.badgeTone === 'sand'
                      ? 'text-sand-ink'
                      : food.badgeTone === 'clay'
                        ? 'text-clay-ink'
                        : 'text-sage-ink',
                  )}
                >
                  {food.badge}
                </span>
              </div>
              <div className="flex items-end justify-between gap-2 p-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold tracking-[0.11em] text-muted uppercase">
                    {food.category}
                  </p>
                  <h3 className="font-serif-display mt-0.5 truncate text-[19px] leading-snug text-heading">
                    {food.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted tabular-nums">
                    {food.calories} kcal · {food.proteinG} g protein · {food.prepMin} min
                  </p>
                </div>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-green"
                  aria-hidden="true"
                />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
