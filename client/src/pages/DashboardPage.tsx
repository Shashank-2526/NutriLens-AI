import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  ChevronRight,
  Droplets,
  Flame,
  Minus,
  Plus,
  Scale,
  ScanLine,
  Sprout,
  TrendingUp,
  UserRound,
  FileHeart,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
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
import {
  FOOD_CATALOG,
  HERO_HARVEST_BOWL_IMAGE,
  PREVIOUS_WEEK_TREND,
  WEEKLY_TREND_BASE,
  type MealCategory,
} from '../data/nutrilensData'
import { cn } from '../utils/cn'

const FILTER_TABS: Array<'All foods' | MealCategory> = [
  'All foods',
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snacks',
]

export function DashboardPage() {
  const {
    profile,
    bmi,
    targets,
    todayCalories,
    todayProtein,
    hydrationGlasses,
    setHydrationGlasses,
    profileCompleteness,
    labReports,
    productScans,
    setLogMealOpen,
    setSelectedFood,
  } = useWorkspace()

  const [foodFilter, setFoodFilter] = useState<'All foods' | MealCategory>('All foods')
  const [chartMetric, setChartMetric] = useState<'calories' | 'protein'>('calories')
  const [chartRange, setChartRange] = useState<'last7' | 'prev7'>('last7')

  const firstName = profile.fullName.split(' ')[0] || 'Ananya'
  const calPct = Math.min(100, Math.round((todayCalories / targets.calories) * 100))
  const calLeft = Math.max(0, targets.calories - todayCalories)

  const bmiMarkerPercent = Math.max(
    4,
    Math.min(96, ((bmi.value - 15) / (35 - 15)) * 100),
  )

  const filteredFoods = useMemo(() => {
    const list =
      foodFilter === 'All foods'
        ? FOOD_CATALOG
        : FOOD_CATALOG.filter((f) => f.category === foodFilter)
    return list.slice(0, 3)
  }, [foodFilter])

  const chartData = useMemo(() => {
    if (chartRange === 'prev7') return PREVIOUS_WEEK_TREND
    return [
      ...WEEKLY_TREND_BASE,
      { day: 'Fri', calories: todayCalories, protein: todayProtein },
    ]
  }, [chartRange, todayCalories, todayProtein])

  const latestReport = labReports[0]
  const outOfRangeCount = latestReport
    ? latestReport.markers.filter((m) => m.status !== 'Normal').length
    : 0

  return (
    <div className="space-y-8 pb-8">
      {/* Greeting Header */}
      <section className="animate-rise flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">
            <span className="h-1.5 w-1.5 rounded-full bg-green" />
            YOUR WELLNESS OVERVIEW
          </p>
          <h1 className="font-serif-display mt-1.5 text-[clamp(32px,3.4vw,46px)] leading-[1.07] tracking-[-0.03em] text-heading">
            Good morning, {firstName}.
          </h1>
          <p className="mt-1 text-sm text-muted">
            Let’s make healthier choices today.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-[10px] border border-line bg-surface px-3.5 py-2 text-[13px] font-medium text-ink shadow-2xs">
          <Calendar className="h-4 w-4 text-muted" aria-hidden="true" />
          <span>Friday, December 4</span>
        </div>
      </section>

      {/* Hero Banner */}
      <section className="animate-rise stagger-1 relative overflow-hidden rounded-[17px] bg-hero-green text-white shadow-md">
        <div className="grid min-h-[265px] items-center gap-6 p-7 sm:p-9 lg:grid-cols-12">
          <div className="relative z-10 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-white/90 uppercase backdrop-blur-xs">
              <Sprout className="h-3 w-3 text-[#9fd0ad]" aria-hidden="true" />
              THE DAILY NOURISH
            </span>

            <h2 className="font-serif-display mt-4 text-[clamp(30px,3vw,42px)] leading-[1.08] tracking-[-0.025em] text-white">
              Small choices.
              <br />
              Big nourishment.
            </h2>

            <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-white/80">
              Personalized insights to help you eat well and feel better, one meal at a time.
            </p>

            <div className="mt-6">
              <Link
                to="/analysis"
                className="text-link-arrow inline-flex items-center gap-2 rounded-lg bg-[#f8f7f2] px-4 py-2.5 text-[13.5px] font-semibold text-green-deep shadow-sm transition-all hover:bg-white"
              >
                <span>Explore my insights</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="relative flex justify-center lg:col-span-6 lg:justify-end">
            <div className="group relative h-56 w-full max-w-[440px] overflow-hidden rounded-2xl border border-white/15 shadow-xl sm:h-64">
              <img
                src={HERO_HARVEST_BOWL_IMAGE}
                alt="The Harvest Bowl — roasted sweet potato, chickpeas, kale, quinoa, and avocado"
                className="card-img-zoom h-full w-full object-cover"
              />
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-[#182d21]/85 px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-white uppercase backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#7fd399]" />
                THE HARVEST BOWL
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Your health at a glance */}
      <section className="animate-rise stagger-2 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-[26px] leading-tight tracking-[-0.016em] text-heading">
              Your health at a glance
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setLogMealOpen(true)}
            className="btn-secondary-cream"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Log a meal</span>
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {/* Daily Nutrition */}
          <div className="panel panel-interactive p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-sand-bg text-sand-ink">
                  <Flame className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-ink">Daily Nutrition</p>
                  <p className="text-[11px] text-muted">Today’s energy intake</p>
                </div>
              </div>
              <span className="rounded-full bg-sand-bg px-2 py-0.5 text-[11px] font-semibold text-sand-ink tabular-nums">
                {calPct}%
              </span>
            </div>

            <div className="mt-5 flex items-baseline gap-1.5 tabular-nums">
              <span className="font-serif-display text-3xl text-heading">
                {todayCalories.toLocaleString()}
              </span>
              <span className="text-xs text-muted">
                / {targets.calories.toLocaleString()} kcal
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-subtle">
              <div
                className="animate-fill-in h-full rounded-full bg-sand-accent transition-all duration-500"
                style={{ width: `${calPct}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted tabular-nums">
              {calLeft.toLocaleString()} kcal left today
            </p>
          </div>

          {/* BMI Overview */}
          <div className="panel panel-interactive p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-clay-bg text-clay-ink">
                  <Scale className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-ink">BMI Overview</p>
                  <p className="text-[11px] text-muted">
                    {profile.heightCm} cm · {profile.weightKg} kg
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-sage-bg px-2.5 py-0.5 text-[11px] font-semibold text-sage-ink">
                {bmi.label}
              </span>
            </div>

            <div className="mt-5 flex items-baseline gap-2 tabular-nums">
              <span className="font-serif-display text-3xl text-heading">
                {bmi.value.toFixed(1)}
              </span>
              <span className="text-xs text-muted">kg/m²</span>
            </div>

            <div className="relative mt-3.5">
              <div className="grid h-2 grid-cols-4 gap-1 overflow-hidden rounded-full">
                <div className="rounded-l-full bg-[#d6c29f]" />
                <div className="bg-[#5a8b68]" />
                <div className="bg-[#d6a34a]" />
                <div className="rounded-r-full bg-[#b96b57]" />
              </div>
              <span
                className="absolute -top-1 h-4 w-1.5 -translate-x-1/2 rounded-full border border-white bg-heading shadow-xs transition-all duration-500"
                style={{ left: `${bmiMarkerPercent}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-muted">
              <span>Underweight</span>
              <span>Healthy</span>
              <span>Overweight</span>
              <span>Obesity</span>
            </div>
          </div>

          {/* Health Profile */}
          <div className="panel panel-interactive p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-sage-bg text-sage-ink">
                  <UserRound className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-ink">Health Profile</p>
                  <p className="text-[11px] text-muted">{profile.dietaryPreference}</p>
                </div>
              </div>
              <Link
                to="/profile"
                className="text-link-arrow inline-flex items-center gap-1 text-xs font-semibold text-green hover:text-green-deep"
              >
                <span>Edit</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-5 flex items-baseline gap-1.5 tabular-nums">
              <span className="font-serif-display text-3xl text-heading">
                {profileCompleteness}%
              </span>
              <span className="text-xs text-muted">complete</span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-subtle">
              <div
                className="animate-fill-in h-full rounded-full bg-green transition-all duration-500"
                style={{ width: `${profileCompleteness}%` }}
              />
            </div>
            <p className="mt-2 truncate text-xs text-muted">
              Goal: {profile.healthGoal}
            </p>
          </div>
        </div>

        {/* Hydration & Macro Balance Strip */}
        <div className="panel grid items-center gap-5 p-5 md:grid-cols-12">
          <div className="flex items-center justify-between gap-4 md:col-span-5 md:border-r md:border-line md:pr-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-sage-bg text-sage-ink">
                <Droplets className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-ink">
                  Daily Hydration
                </p>
                <p className="text-[11px] text-muted tabular-nums">
                  {hydrationGlasses} / 8 glasses ({(hydrationGlasses * 0.25).toFixed(2)} L)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setHydrationGlasses(hydrationGlasses - 1)}
                aria-label="Remove one glass of water"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-subtle text-ink hover:bg-sage-bg/60"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setHydrationGlasses(hydrationGlasses + 1)}
                aria-label="Add one glass of water"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-green text-white hover:bg-green-deep"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 md:col-span-7">
            <div>
              <div className="flex justify-between text-[11px]">
                <span className="font-medium text-muted">Protein</span>
                <span className="font-semibold text-ink tabular-nums">
                  {todayProtein} / {targets.proteinG}g
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                <div
                  className="animate-fill-in h-full rounded-full bg-green"
                  style={{
                    width: `${Math.min(100, Math.round((todayProtein / targets.proteinG) * 100))}%`,
                  }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[11px]">
                <span className="font-medium text-muted">Fibre</span>
                <span className="font-semibold text-ink tabular-nums">
                  19 / {targets.fiberG}g
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                <div
                  className="animate-fill-in h-full rounded-full bg-sand-accent"
                  style={{
                    width: `${Math.min(100, Math.round((19 / targets.fiberG) * 100))}%`,
                  }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[11px]">
                <span className="font-medium text-muted">Hydration</span>
                <span className="font-semibold text-ink tabular-nums">
                  {Math.min(100, Math.round((hydrationGlasses / 8) * 100))}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                <div
                  className="animate-fill-in h-full rounded-full bg-[#3f664b]"
                  style={{
                    width: `${Math.min(100, Math.round((hydrationGlasses / 8) * 100))}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Good food, chosen for you */}
      <section className="animate-rise stagger-3 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-[26px] leading-tight tracking-[-0.016em] text-heading">
              Good food, chosen for you
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              A little inspiration for what to put on your plate.
            </p>
          </div>
          <Link
            to="/recommendations"
            className="text-link-arrow inline-flex items-center gap-1.5 text-[13px] font-semibold text-green hover:text-green-deep"
          >
            <span>Explore all foods</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => {
            const active = foodFilter === tab
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFoodFilter(tab)}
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
          {filteredFoods.map((food, idx) => (
            <button
              key={food.id}
              type="button"
              onClick={() => setSelectedFood(food)}
              className={cn(
                'panel panel-interactive group animate-rise overflow-hidden text-left',
                `stagger-${idx + 1}`,
              )}
            >
              <div className="relative h-44 w-full overflow-hidden bg-subtle">
                <img
                  src={food.image}
                  alt={food.title}
                  className="card-img-zoom h-full w-full object-cover"
                />
                <span className="absolute top-3 left-3 rounded-full bg-surface/95 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-sage-ink uppercase shadow-2xs">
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

      {/* A closer look */}
      <section className="animate-rise stagger-4 space-y-4">
        <div>
          <h2 className="font-serif-display text-[26px] leading-tight tracking-[-0.016em] text-heading">
            A closer look
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Keep up with the small changes that add up.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          {/* Weekly Nutrition Chart */}
          <div className="panel p-5 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-sage-bg text-sage-ink">
                  <TrendingUp className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[13.5px] font-semibold text-ink">
                    Weekly Nutrition
                  </p>
                  <p className="text-[11px] text-muted">
                    Example trend · latest point includes today’s log
                  </p>
                </div>
              </div>

              <select
                aria-label="Chart date range"
                value={chartRange}
                onChange={(e) => setChartRange(e.target.value as 'last7' | 'prev7')}
                className="rounded-lg border border-line bg-subtle px-2.5 py-1.5 text-xs font-medium text-ink outline-none"
              >
                <option value="last7">Last 7 days</option>
                <option value="prev7">Previous 7 days</option>
              </select>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setChartMetric('calories')}
                className={cn(
                  'rounded-md px-3 py-1 text-xs font-semibold transition-colors',
                  chartMetric === 'calories'
                    ? 'bg-sage-bg text-sage-ink'
                    : 'bg-subtle text-muted hover:text-ink',
                )}
              >
                Calories
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('protein')}
                className={cn(
                  'rounded-md px-3 py-1 text-xs font-semibold transition-colors',
                  chartMetric === 'protein'
                    ? 'bg-sage-bg text-sage-ink'
                    : 'bg-subtle text-muted hover:text-ink',
                )}
              >
                Protein
              </button>
            </div>

            <div className="mt-4 h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="sageFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#355e45" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#355e45" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e8e8df" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: '#626c63' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#626c63' }}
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
                    dataKey={chartMetric}
                    stroke="#355e45"
                    strokeWidth={2}
                    fill="url(#sageFill)"
                    dot={{ r: 3.5, fill: '#ffffff', stroke: '#355e45', strokeWidth: 2 }}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Right Stacked Insights */}
          <div className="panel flex flex-col justify-between p-5 lg:col-span-5">
            {/* Recent lab insights */}
            <div className="border-b border-line pb-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-clay-bg text-clay-ink">
                    <FileHeart className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-semibold text-ink">
                      Recent lab insights
                    </p>
                    <p className="text-[11px] text-muted">Sample report</p>
                  </div>
                </div>
                <Link
                  to="/reports"
                  aria-label="Open Health Reports"
                  className="rounded-lg p-1 text-muted transition-colors hover:bg-subtle hover:text-ink"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              {latestReport ? (
                <Link
                  to="/reports"
                  className="mt-3 flex items-center justify-between rounded-xl border border-line/70 bg-subtle/60 px-3 py-2.5 transition-colors hover:bg-subtle"
                >
                  <div>
                    <p className="text-[13px] font-semibold text-ink">
                      {latestReport.title}
                    </p>
                    <p className="text-[11px] text-muted">{latestReport.date}</p>
                  </div>
                  <span className="rounded-full bg-sand-bg px-2.5 py-0.5 text-[11px] font-semibold text-sand-ink">
                    {outOfRangeCount} out of range
                  </span>
                </Link>
              ) : null}
            </div>

            {/* Recently scanned */}
            <div className="pt-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-sage-bg text-sage-ink">
                    <ScanLine className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-semibold text-ink">
                      Recently scanned
                    </p>
                    <p className="text-[11px] text-muted">Your NutriScan history</p>
                  </div>
                </div>
                <Link
                  to="/nutriscan"
                  aria-label="Open NutriScan AI"
                  className="rounded-lg p-1 text-muted transition-colors hover:bg-subtle hover:text-ink"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-3 space-y-2">
                {productScans.slice(0, 2).map((scan) => (
                  <Link
                    key={scan.id}
                    to={`/nutriscan?product=${scan.id}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line/70 bg-subtle/50 p-2 transition-colors hover:bg-subtle"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <img
                        src={scan.image}
                        alt={scan.name}
                        className="h-10 w-10 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-ink">
                          {scan.name}
                        </p>
                        <p className="truncate text-[11px] text-muted">{scan.brand}</p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums',
                        scan.score >= 70
                          ? 'bg-sage-bg text-sage-ink'
                          : 'bg-clay-bg text-clay-ink',
                      )}
                    >
                      {scan.score}/100
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
