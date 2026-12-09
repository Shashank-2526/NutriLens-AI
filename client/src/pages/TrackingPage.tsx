import { Plus, Scale, Trash2, TrendingUp, Utensils } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useWorkspace } from '../context/WorkspaceContext'
import { PREVIOUS_WEEK_TREND, WEEKLY_TREND_BASE } from '../data/nutrilensData'
import { cn } from '../utils/cn'

export function TrackingPage() {
  const {
    todayCalories,
    todayProtein,
    loggedMeals,
    removeLoggedMeal,
    bmi,
    setLogMealOpen,
  } = useWorkspace()

  const [metric, setMetric] = useState<'calories' | 'protein'>('calories')
  const [range, setRange] = useState<'last7' | 'prev7'>('last7')

  const chartData = useMemo(() => {
    if (range === 'prev7') return PREVIOUS_WEEK_TREND
    return [
      ...WEEKLY_TREND_BASE,
      { day: 'Fri', calories: todayCalories, protein: todayProtein },
    ]
  }, [range, todayCalories, todayProtein])

  return (
    <div className="space-y-7 pb-8">
      <section className="animate-rise flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">
            <span className="h-1.5 w-1.5 rounded-full bg-green" />
            TRENDS &amp; HISTORY
          </p>
          <h1 className="font-serif-display mt-1.5 text-[clamp(30px,3vw,42px)] leading-tight tracking-[-0.025em] text-heading">
            Progress Tracking
          </h1>
          <p className="mt-1 text-sm text-muted">
            Follow your daily intake, logged meals, and BMI over time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLogMealOpen(true)}
          className="btn-primary-forest"
        >
          <Plus className="h-4 w-4" />
          <span>Log a meal</span>
        </button>
      </section>

      {/* 3 KPI Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="animate-rise stagger-1 panel p-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-sand-bg text-sand-ink">
              <TrendingUp className="h-4 w-4" />
            </span>
            <p className="text-xs font-semibold text-ink">Today’s calories</p>
          </div>
          <p className="font-serif-display mt-4 text-3xl text-heading tabular-nums">
            {todayCalories.toLocaleString()} kcal
          </p>
        </div>

        <div className="animate-rise stagger-2 panel p-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-sage-bg text-sage-ink">
              <Utensils className="h-4 w-4" />
            </span>
            <p className="text-xs font-semibold text-ink">Meals you’ve logged</p>
          </div>
          <p className="font-serif-display mt-4 text-3xl text-heading tabular-nums">
            {loggedMeals.length}
          </p>
        </div>

        <div className="animate-rise stagger-3 panel p-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-clay-bg text-clay-ink">
              <Scale className="h-4 w-4" />
            </span>
            <p className="text-xs font-semibold text-ink">Current BMI</p>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <p className="font-serif-display text-3xl text-heading tabular-nums">
              {bmi.value.toFixed(1)}
            </p>
            <span className="rounded-full bg-sage-bg px-2.5 py-0.5 text-[11px] font-semibold text-sage-ink">
              {bmi.label}
            </span>
          </div>
        </div>
      </div>

      {/* Full-width Weekly Nutrition Chart */}
      <div className="animate-rise stagger-4 panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-2xl text-heading">
              Weekly Nutrition
            </h2>
            <p className="text-xs text-muted">
              Switch between calories and protein across the last two weeks.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMetric('calories')}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                metric === 'calories'
                  ? 'bg-sage-bg text-sage-ink'
                  : 'bg-subtle text-muted hover:text-ink',
              )}
            >
              Calories
            </button>
            <button
              type="button"
              onClick={() => setMetric('protein')}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                metric === 'protein'
                  ? 'bg-sage-bg text-sage-ink'
                  : 'bg-subtle text-muted hover:text-ink',
              )}
            >
              Protein
            </button>
            <select
              value={range}
              onChange={(e) => setRange(e.target.value as 'last7' | 'prev7')}
              className="rounded-lg border border-line bg-subtle px-2.5 py-1.5 text-xs font-medium text-ink outline-none"
            >
              <option value="last7">Last 7 days</option>
              <option value="prev7">Previous 7 days</option>
            </select>
          </div>
        </div>

        <div className="mt-5 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="progressFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#355e45" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#355e45" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e8df" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 12, fill: '#626c63' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#626c63' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 10,
                  border: '1px solid #e8e8df',
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey={metric}
                stroke="#355e45"
                strokeWidth={2.2}
                fill="url(#progressFill)"
                dot={{ r: 4, fill: '#ffffff', stroke: '#355e45', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Meal log */}
      <div className="animate-rise stagger-5 panel p-6">
        <h2 className="font-serif-display text-2xl text-heading">Meal log</h2>
        {loggedMeals.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-subtle/50 p-8 text-center">
            <p className="text-sm font-medium text-ink">
              No meals logged manually yet today.
            </p>
            <p className="mt-1 text-xs text-muted">
              Click “Log a meal” to record what you ate and update your daily totals.
            </p>
            <button
              type="button"
              onClick={() => setLogMealOpen(true)}
              className="btn-secondary-cream mt-4 text-xs"
            >
              + Log a meal
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {loggedMeals.map((meal) => (
              <div
                key={meal.id}
                className="flex items-center justify-between rounded-xl border border-line bg-subtle/60 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">{meal.title}</p>
                  <p className="text-xs text-muted tabular-nums">
                    {meal.category} · {meal.calories} kcal · {meal.proteinG} g protein ·{' '}
                    {meal.loggedAt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeLoggedMeal(meal.id)}
                  aria-label={`Delete ${meal.title}`}
                  className="rounded-lg p-2 text-muted hover:bg-danger-bg hover:text-danger-ink"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
