import { AlertTriangle, ArrowRight, ChevronRight, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  computeBmi,
  computeDailyTargets,
  useWorkspace,
} from '../context/WorkspaceContext'
import { FOOD_CATALOG } from '../data/nutrilensData'
import { cn } from '../utils/cn'

export function NutritionAnalysisPage() {
  const { profile, updateProfile, setSelectedFood } = useWorkspace()

  const [heightCm, setHeightCm] = useState(profile.heightCm)
  const [weightKg, setWeightKg] = useState(profile.weightKg)
  const [activityLevel, setActivityLevel] = useState(profile.activityLevel)
  const [healthGoal, setHealthGoal] = useState(profile.healthGoal)
  const [savedFlag, setSavedFlag] = useState(false)

  const previewProfile = useMemo(
    () => ({ ...profile, heightCm, weightKg, activityLevel, healthGoal }),
    [profile, heightCm, weightKg, activityLevel, healthGoal],
  )
  const bmi = useMemo(
    () => computeBmi(previewProfile.heightCm, previewProfile.weightKg),
    [previewProfile.heightCm, previewProfile.weightKg],
  )
  const targets = useMemo(
    () => computeDailyTargets(previewProfile),
    [previewProfile],
  )

  const ringCircumference = 270.18
  const bmiRatio = Math.min(1, Math.max(0.15, (bmi.value - 12) / 28))
  const bmiOffset = ringCircumference * (1 - bmiRatio)
  const bmiMarkerPercent = Math.max(4, Math.min(96, ((bmi.value - 15) / 20) * 100))

  function handleSaveToProfile() {
    updateProfile(previewProfile)
    setSavedFlag(true)
    setTimeout(() => setSavedFlag(false), 2200)
  }

  return (
    <div className="space-y-8 pb-8">
      <section className="animate-rise">
        <p className="eyebrow-label">
          <span className="h-1.5 w-1.5 rounded-full bg-green" />
          METABOLIC &amp; MACRO INSIGHTS
        </p>
        <h1 className="font-serif-display mt-1.5 text-[clamp(30px,3vw,42px)] leading-tight tracking-[-0.025em] text-heading">
          Nutrition Analysis
        </h1>
        <p className="mt-1 text-sm text-muted">
          Adjust your measurements below to preview live BMI and daily macronutrient targets.
        </p>
      </section>

      {/* Top 2-column: Make it personal + Body mass index */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="animate-rise stagger-1 panel p-6 lg:col-span-7">
          <h2 className="font-serif-display text-2xl text-heading">
            Make it personal
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Preview how changes to weight or activity shift your daily targets.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Height (cm)
              </label>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value) || 166)}
                className="h-10 w-full rounded-lg border border-line bg-subtle/60 px-3 text-sm text-ink tabular-nums outline-none focus:border-green"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Weight (kg)
              </label>
              <input
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value) || 64)}
                className="h-10 w-full rounded-lg border border-line bg-subtle/60 px-3 text-sm text-ink tabular-nums outline-none focus:border-green"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Activity level
              </label>
              <select
                value={activityLevel}
                onChange={(e) =>
                  setActivityLevel(e.target.value as typeof activityLevel)
                }
                className="h-10 w-full rounded-lg border border-line bg-subtle/60 px-3 text-sm text-ink outline-none focus:border-green"
              >
                <option value="Sedentary">Sedentary</option>
                <option value="Lightly active">Lightly active</option>
                <option value="Moderately active">Moderately active</option>
                <option value="Very active">Very active</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Health goal
              </label>
              <select
                value={healthGoal}
                onChange={(e) => setHealthGoal(e.target.value)}
                className="h-10 w-full rounded-lg border border-line bg-subtle/60 px-3 text-sm text-ink outline-none focus:border-green"
              >
                <option value="Eat a balanced diet">Eat a balanced diet</option>
                <option value="Steady weight loss">Steady weight loss</option>
                <option value="Build lean muscle">Build lean muscle</option>
                <option value="Support glycemic balance">Support glycemic balance</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSaveToProfile}
              className="btn-primary-forest text-link-arrow"
            >
              <span>Save to profile</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            {savedFlag ? (
              <span className="animate-rise-fast text-xs font-semibold text-sage-ink">
                Saved to My Health Profile
              </span>
            ) : null}
          </div>
        </div>

        {/* BMI Circular Ring */}
        <div className="animate-rise stagger-2 panel flex flex-col justify-between p-6 lg:col-span-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-serif-display text-2xl text-heading">
                Body mass index
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Estimated from {heightCm} cm &amp; {weightKg} kg
              </p>
            </div>
            <span className="rounded-full bg-sage-bg px-2.5 py-0.5 text-[11px] font-semibold text-sage-ink">
              {bmi.label}
            </span>
          </div>

          <div className="my-4 flex items-center justify-center">
            <div className="relative flex h-36 w-36 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="43"
                  fill="none"
                  stroke="#e9f0e5"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="43"
                  fill="none"
                  stroke="#355e45"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={bmiOffset}
                  className="animate-ring-fill"
                />
              </svg>
              <div className="absolute text-center">
                <span className="font-serif-display block text-3xl text-heading tabular-nums">
                  {bmi.value.toFixed(1)}
                </span>
                <span className="text-[10px] font-semibold tracking-wider text-muted uppercase">
                  BMI
                </span>
              </div>
            </div>
          </div>

          <div>
            <div className="relative">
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
              <span>&lt;18.5</span>
              <span>18.5–24.9</span>
              <span>25–29.9</span>
              <span>30+</span>
            </div>
          </div>
        </div>
      </div>

      {/* Middle 2-column: Daily nutrition targets + Macro split */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="animate-rise stagger-3 panel p-6 lg:col-span-7">
          <h2 className="font-serif-display text-2xl text-heading">
            Daily nutrition targets
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Balanced for {activityLevel.toLowerCase()} routines
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              { label: 'Energy', value: `${targets.calories}`, unit: 'kcal', bg: 'bg-sand-bg/60' },
              { label: 'Protein', value: `${targets.proteinG} g`, unit: '19%', bg: 'bg-sage-bg/70' },
              { label: 'Carbs', value: `${targets.carbsG} g`, unit: '52%', bg: 'bg-sand-bg/45' },
              { label: 'Fats', value: `${targets.fatG} g`, unit: '29%', bg: 'bg-clay-bg/60' },
              { label: 'Fibre', value: `${targets.fiberG} g`, unit: 'daily', bg: 'bg-subtle' },
            ].map((item) => (
              <div
                key={item.label}
                className={cn('rounded-xl border border-line/70 p-3.5', item.bg)}
              >
                <p className="text-[11px] font-medium text-muted">{item.label}</p>
                <p className="font-serif-display mt-1 text-2xl text-heading tabular-nums">
                  {item.value}
                </p>
                <p className="text-[10.5px] text-muted">{item.unit}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="animate-rise stagger-4 panel flex items-center justify-between gap-5 p-6 lg:col-span-5">
          <div>
            <h2 className="font-serif-display text-2xl text-heading">
              Macronutrient breakdown
            </h2>
            <p className="mt-0.5 text-xs text-muted">Target energy distribution</p>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#3f664b]" />
                <span className="font-medium text-ink">Protein · 19%</span>
                <span className="text-muted tabular-nums">({targets.proteinG} g)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#d6a34a]" />
                <span className="font-medium text-ink">Carbs · 52%</span>
                <span className="text-muted tabular-nums">({targets.carbsG} g)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#8e513d]" />
                <span className="font-medium text-ink">Fats · 29%</span>
                <span className="text-muted tabular-nums">({targets.fatG} g)</span>
              </div>
            </div>
          </div>

          {/* Multi-segment SVG donut */}
          <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke="#3f664b"
                strokeWidth="12"
                strokeDasharray="45.3 193.5"
                strokeDashoffset="0"
              />
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke="#d6a34a"
                strokeWidth="12"
                strokeDasharray="124.1 114.7"
                strokeDashoffset="-45.3"
              />
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke="#8e513d"
                strokeWidth="12"
                strokeDasharray="69.4 169.4"
                strokeDashoffset="-169.4"
              />
            </svg>
            <div className="absolute text-center">
              <span className="block text-[10px] font-semibold text-muted uppercase">
                Macro
              </span>
              <span className="font-serif-display text-base text-heading">Split</span>
            </div>
          </div>
        </div>
      </div>

      {/* Lower: Micronutrient Coverage + Food to fuel your goals */}
      <div className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif-display text-2xl text-heading">
              Micronutrient &amp; Fibre Coverage
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Key vitamins and minerals estimated from your weekly food pattern and lab panel.
            </p>
          </div>
          <span className="rounded-full bg-sand-bg px-3 py-1 text-[11px] font-semibold text-sand-ink">
            Focus: Vitamin D &amp; Iron
          </span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { name: 'Dietary Fibre', pct: 78, note: '22 g / 28 g target', tone: 'bg-green' },
            { name: 'Iron', pct: 72, note: '13 mg / 18 mg target', tone: 'bg-green' },
            { name: 'Calcium', pct: 81, note: '810 mg / 1000 mg', tone: 'bg-green' },
            { name: 'Vitamin D (Lab)', pct: 44, note: '22 ng/mL · Low', tone: 'bg-sand-accent' },
          ].map((m) => (
            <div key={m.name} className="rounded-xl border border-line bg-subtle/50 p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">{m.name}</span>
                <span className="font-semibold text-muted tabular-nums">{m.pct}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-line">
                <div
                  className={cn('animate-fill-in h-full rounded-full', m.tone)}
                  style={{ width: `${m.pct}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-muted">{m.note}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Lower: Food to fuel your goals + What to have less often */}
      <div className="space-y-4">
        <h2 className="font-serif-display text-2xl text-heading">
          Food to fuel your goals
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {FOOD_CATALOG.slice(0, 3).map((food) => (
            <button
              key={food.id}
              type="button"
              onClick={() => setSelectedFood(food)}
              className="panel panel-interactive group overflow-hidden text-left"
            >
              <div className="relative h-40 w-full overflow-hidden bg-subtle">
                <img
                  src={food.image}
                  alt={food.title}
                  className="card-img-zoom h-full w-full object-cover"
                />
                <span className="absolute top-3 left-3 rounded-full bg-surface/95 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-sage-ink uppercase">
                  {food.badge}
                </span>
              </div>
              <div className="flex items-end justify-between p-4">
                <div>
                  <p className="text-[10px] font-semibold tracking-wider text-muted uppercase">
                    {food.category}
                  </p>
                  <h3 className="font-serif-display mt-0.5 text-lg text-heading">
                    {food.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted tabular-nums">
                    {food.calories} kcal · {food.proteinG} g protein
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted group-hover:text-green" />
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="panel p-6">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-sand-ink" />
          <h2 className="font-serif-display text-xl text-heading">
            What to have less often
          </h2>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl bg-sand-bg/45 p-4">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-sand-ink" />
            <div>
              <p className="text-sm font-semibold text-ink">
                Snacks with lots of added sugar
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Sweetened granolas, flavoured yogurts, and pastries can spike blood sugar quickly without lasting satiety.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl bg-clay-bg/50 p-4">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-clay-ink" />
            <div>
              <p className="text-sm font-semibold text-ink">
                High-sodium packaged foods
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Instant noodles and savoury crisps often pack over 40% of your daily sodium in a single serving.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
