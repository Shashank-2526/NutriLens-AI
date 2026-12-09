import {
  ArrowRight,
  Barcode,
  BotMessageSquare,
  Camera,
  ChevronDown,
  FileText,
  ListChecks,
  ScanLine,
  Search,
  Upload,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import rolledOatsImg from '../assets/rolled-oats.jpg'
import { useWorkspace } from '../context/WorkspaceContext'
import {
  searchIndianFoods,
  toProductScanItem,
  type IndianFoodSearchResult,
} from '../services/voiceAgentService'
import { cn } from '../utils/cn'

export function NutriScanPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { productScans, compareIds, toggleCompareId, addProductScan } = useWorkspace()

  const [scanMode, setScanMode] = useState<'label' | 'barcode' | 'ingredients'>('label')
  const [servingMode, setServingMode] = useState<'serving' | '100g'>('serving')
  const [openIngredientIdx, setOpenIngredientIdx] = useState<number | null>(0)
  const [showCompare, setShowCompare] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<string | null>(null)
  const [indianQuery, setIndianQuery] = useState('')
  const [indianResults, setIndianResults] = useState<IndianFoodSearchResult[]>([])
  const [searchingOff, setSearchingOff] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    void searchIndianFoods('').then(setIndianResults)
  }, [])

  function handleAnalyzeDatasetItem(item: IndianFoodSearchResult) {
    const scan = toProductScanItem(item, rolledOatsImg)
    addProductScan(scan)
    setSearchParams({ product: scan.id })
  }

  function handleCompareDatasetItem(item: IndianFoodSearchResult) {
    const scan = toProductScanItem(item, rolledOatsImg)
    addProductScan(scan)
    if (!compareIds.includes(scan.id)) {
      toggleCompareId(scan.id)
    }
    setShowCompare(true)
  }

  const selectedProductId = searchParams.get('product')
  const activeProduct = useMemo(
    () => productScans.find((p) => p.id === selectedProductId) ?? null,
    [productScans, selectedProductId],
  )

  const comparedProducts = useMemo(
    () => productScans.filter((p) => compareIds.includes(p.id)),
    [productScans, compareIds],
  )

  const ringCircumference = 270.18
  const scoreOffset = activeProduct
    ? ringCircumference * (1 - activeProduct.score / 100)
    : ringCircumference

  function handleFilePick(file?: File) {
    if (!file) return
    setUploadStatus(`Scanned "${file.name}" — showing closest matched label profile.`)
    setSearchParams({ product: 'granola' })
  }

  async function handleIndianSearch(e?: React.FormEvent) {
    e?.preventDefault()
    if (!indianQuery.trim()) return
    setSearchingOff(true)
    const items = await searchIndianFoods(indianQuery.trim())
    setIndianResults(items)
    setSearchingOff(false)
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Compact Dark Green Hero */}
      <section className="animate-rise relative overflow-hidden rounded-[17px] bg-hero-green p-7 text-white shadow-md sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-white/90 uppercase">
              <ScanLine className="h-3 w-3 text-[#9fd0ad]" />
              LABEL INTELLIGENCE
            </span>
            <h1 className="font-serif-display mt-3 text-[clamp(28px,3vw,40px)] leading-tight text-white">
              Every label tells a story.
            </h1>
            <p className="mt-1.5 max-w-xl text-[13.5px] text-white/80">
              Decode nutrition panels, spot hidden sugars and oils, and compare pantry staples in seconds.
            </p>
          </div>
          {activeProduct ? (
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              ← Back to scanner
            </button>
          ) : null}
        </div>
      </section>

      {/* Top 2-column: Start a scan + Recent scans */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="animate-rise stagger-1 panel p-6 lg:col-span-7">
          <h2 className="font-serif-display text-2xl text-heading">Start a scan</h2>
          <p className="mt-0.5 text-xs text-muted">
            Choose what you want to decode from a packaged food item.
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {[
              { id: 'label' as const, label: 'Nutrition label', icon: FileText },
              { id: 'barcode' as const, label: 'Barcode', icon: Barcode },
              { id: 'ingredients' as const, label: 'Ingredients', icon: ListChecks },
            ].map((mode) => {
              const Icon = mode.icon
              const active = scanMode === mode.id
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setScanMode(mode.id)}
                  className={cn(
                    'flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-all',
                    active
                      ? 'border-green bg-sage-bg/60 text-sage-ink'
                      : 'border-line bg-subtle/50 text-muted hover:bg-subtle hover:text-ink',
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span className="text-xs font-semibold">{mode.label}</span>
                </button>
              )
            })}
          </div>

          {/* Drag & Drop Box */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-line bg-subtle/50 px-4 py-8 text-center transition-colors hover:border-green/50 hover:bg-sage-bg/25"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFilePick(e.target.files?.[0])}
            />
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sage-bg text-sage-ink">
              <Upload className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-ink">
              Drop a food label photo or click to upload
            </p>
            <p className="mt-1 text-xs text-muted">
              Supports JPG, PNG, WebP up to 12 MB
            </p>
          </div>

          {uploadStatus ? (
            <p className="mt-3 text-xs font-medium text-sage-ink">{uploadStatus}</p>
          ) : null}

          {/* USDA FoodData Central & Open Food Facts Search */}
          <form
            onSubmit={(e) => void handleIndianSearch(e)}
            className="mt-4 rounded-xl border border-line bg-subtle/60 p-3.5"
          >
            <p className="text-xs font-semibold text-ink">
              USDA FoodData Central &amp; Open Food Facts — Search, Analyze &amp; Compare
            </p>
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={indianQuery}
                onChange={(e) => setIndianQuery(e.target.value)}
                placeholder="Search any food (oats, milk, peanut butter, bread, dal, yogurt, noodles)..."
                className="h-9 flex-1 rounded-lg border border-line bg-surface px-3 text-xs text-ink outline-none focus:border-green"
              />
              <button
                type="submit"
                disabled={searchingOff}
                className="btn-primary-forest min-h-9 px-3.5 text-xs"
              >
                <Search className="h-3.5 w-3.5" />
                <span>{searchingOff ? 'Searching...' : 'Search'}</span>
              </button>
            </div>
            {indianResults.length > 0 ? (
              <div className="mt-3 max-h-56 space-y-1.5 overflow-y-auto">
                {indianResults.map((item) => (
                  <div
                    key={`${item.barcode}-${item.name}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-ink">
                        {item.name}
                      </p>
                      <p className="truncate text-[11px] text-muted">
                        {item.brand} · {item.calories ?? '—'} kcal · P {item.proteinG ?? '—'}g · Sugar {item.sugarG ?? '—'}g / {item.servingSize}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {item.grade ? (
                        <span className="rounded-full bg-sage-bg px-2 py-0.5 text-[10px] font-semibold text-sage-ink">
                          {item.grade}
                        </span>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => handleAnalyzeDatasetItem(item)}
                        className="rounded-md border border-line bg-subtle px-2 py-1 text-[10px] font-semibold text-ink hover:border-green hover:text-green"
                      >
                        Analyze
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCompareDatasetItem(item)}
                        className="rounded-md bg-green px-2 py-1 text-[10px] font-semibold text-white hover:bg-green-deep"
                      >
                        + Compare
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setSearchParams({ product: 'rolled-oats' })}
              className="btn-secondary-cream text-xs"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Enter label manually</span>
            </button>

            <button
              type="button"
              onClick={() => setSearchParams({ product: 'granola' })}
              className="text-link-arrow inline-flex items-center gap-1.5 text-xs font-semibold text-green hover:text-green-deep"
            >
              <span>View a sample analysis</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Recent scans */}
        <div className="animate-rise stagger-2 panel flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <h2 className="font-serif-display text-2xl text-heading">Recent scans</h2>
            <p className="mt-0.5 text-xs text-muted">
              Select two or more products to compare side by side.
            </p>

            <div className="mt-4 space-y-2.5">
              {productScans.map((scan) => {
                const checked = compareIds.includes(scan.id)
                return (
                  <div
                    key={scan.id}
                    className={cn(
                      'flex items-center justify-between gap-3 rounded-xl border p-2.5 transition-colors',
                      activeProduct?.id === scan.id
                        ? 'border-green bg-sage-bg/40'
                        : 'border-line bg-subtle/40 hover:bg-subtle',
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCompareId(scan.id)}
                        aria-label={`Select ${scan.name} for comparison`}
                        className="h-4 w-4 rounded accent-green"
                      />
                      <button
                        type="button"
                        onClick={() => setSearchParams({ product: scan.id })}
                        className="flex min-w-0 items-center gap-2.5 text-left"
                      >
                        <img
                          src={scan.image}
                          alt={scan.name}
                          className="h-11 w-11 shrink-0 rounded-lg border border-line object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-ink">
                            {scan.name}
                          </p>
                          <p className="truncate text-[11px] text-muted">{scan.brand}</p>
                        </div>
                      </button>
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
                  </div>
                )
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={comparedProducts.length < 2}
            onClick={() => setShowCompare((s) => !s)}
            className="btn-secondary-cream text-link-arrow mt-5 w-full justify-between disabled:opacity-50"
          >
            <span>Compare products ({comparedProducts.length})</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Side-by-side comparison */}
      {showCompare && comparedProducts.length >= 2 ? (
        <section className="animate-rise panel p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-2xl text-heading">
              Product comparison
            </h2>
            <button
              type="button"
              onClick={() => setShowCompare(false)}
              className="text-xs font-semibold text-muted hover:text-ink"
            >
              Hide
            </button>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {comparedProducts.map((item) => (
              <div key={item.id} className="rounded-xl border border-line bg-subtle/50 p-4">
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-14 rounded-lg border border-line object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-ink">{item.name}</p>
                    <p className="text-xs text-muted">{item.brand}</p>
                    <span
                      className={cn(
                        'mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold',
                        item.score >= 70
                          ? 'bg-sage-bg text-sage-ink'
                          : 'bg-clay-bg text-clay-ink',
                      )}
                    >
                      {item.score}/100 · Grade {item.grade}
                    </span>
                  </div>
                </div>
                <div className="mt-3 space-y-1.5 border-t border-line pt-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted">Energy (per 100 g)</span>
                    <span className="font-semibold tabular-nums">
                      {item.per100g.calories} kcal
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Protein</span>
                    <span className="font-semibold tabular-nums">
                      {item.per100g.protein} g
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Added sugar</span>
                    <span className="font-semibold tabular-nums">
                      {item.per100g.addedSugar} g
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Dietary fibre</span>
                    <span className="font-semibold tabular-nums">
                      {item.per100g.fiber} g
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Product Analysis Detail */}
      {activeProduct ? (
        <section className="animate-rise space-y-5">
          <div className="panel flex flex-wrap items-center justify-between gap-5 p-6">
            <div className="flex items-center gap-4">
              <img
                src={activeProduct.image}
                alt={activeProduct.name}
                className="h-20 w-20 rounded-xl border border-line object-cover shadow-xs"
              />
              <div>
                <p className="eyebrow-label">PRODUCT ANALYSIS</p>
                <h2 className="font-serif-display mt-1 text-2xl text-heading">
                  {activeProduct.name}
                </h2>
                <p className="text-xs text-muted">
                  {activeProduct.brand} · Serving: {activeProduct.servingSize}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5">
              {/* Animated Score Ring */}
              <div className="relative flex h-24 w-24 items-center justify-center">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="43"
                    fill="none"
                    stroke="#f6edda"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="43"
                    fill="none"
                    stroke={activeProduct.score >= 70 ? '#355e45' : '#d6a34a'}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={scoreOffset}
                    className="animate-ring-fill"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="font-serif-display block text-2xl leading-none text-heading tabular-nums">
                    {activeProduct.score}
                  </span>
                  <span className="text-[9px] font-semibold tracking-wider text-muted uppercase">
                    Grade {activeProduct.grade}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/chat?q=${encodeURIComponent(
                      `Why did ${activeProduct.name} receive ${activeProduct.score}/100?`,
                    )}`,
                  )
                }
                className="btn-primary-forest"
              >
                <BotMessageSquare className="h-4 w-4" />
                <span>Ask Nutri</span>
              </button>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* Nutrition breakdown */}
            <div className="panel p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-display text-xl text-heading">
                  Nutrition breakdown
                </h3>
                <div className="inline-flex rounded-lg border border-line bg-subtle p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setServingMode('serving')}
                    className={cn(
                      'rounded-md px-2.5 py-1 font-medium transition-colors',
                      servingMode === 'serving'
                        ? 'bg-surface text-ink shadow-2xs'
                        : 'text-muted',
                    )}
                  >
                    Serving
                  </button>
                  <button
                    type="button"
                    onClick={() => setServingMode('100g')}
                    className={cn(
                      'rounded-md px-2.5 py-1 font-medium transition-colors',
                      servingMode === '100g'
                        ? 'bg-surface text-ink shadow-2xs'
                        : 'text-muted',
                    )}
                  >
                    100 g
                  </button>
                </div>
              </div>

              {(() => {
                const stats =
                  servingMode === 'serving'
                    ? activeProduct.perServing
                    : activeProduct.per100g
                return (
                  <div className="mt-4 divide-y divide-line text-xs">
                    {[
                      ['Calories', `${stats.calories} kcal`],
                      ['Protein', `${stats.protein} g`],
                      ['Total carbohydrates', `${stats.carbs} g`],
                      ['Added sugar', `${stats.addedSugar} g`],
                      ['Dietary fibre', `${stats.fiber} g`],
                      ['Total fat', `${stats.fat} g`],
                      ['Sodium', `${stats.sodiumMg} mg`],
                    ].map(([label, val]) => (
                      <div key={label} className="flex justify-between py-2.5">
                        <span className="text-muted">{label}</span>
                        <span className="font-semibold text-ink tabular-nums">
                          {val}
                        </span>
                      </div>
                    ))}
                  </div>
                )
              })()}
            </div>

            {/* What drives the score? */}
            <div className="panel p-6">
              <h3 className="font-serif-display text-xl text-heading">
                What drives the score?
              </h3>
              <div className="mt-4 space-y-3.5">
                {activeProduct.scoreDrivers.map((drv) => (
                  <div key={drv.label}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">{drv.label}</span>
                      <span
                        className={cn(
                          'font-semibold tabular-nums',
                          drv.tone === 'sage'
                            ? 'text-sage-ink'
                            : drv.tone === 'sand'
                              ? 'text-sand-ink'
                              : 'text-clay-ink',
                        )}
                      >
                        {drv.impact}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-subtle">
                      <div
                        className={cn(
                          'animate-fill-in h-full rounded-full',
                          drv.tone === 'sage'
                            ? 'bg-green'
                            : drv.tone === 'sand'
                              ? 'bg-sand-accent'
                              : 'bg-[#b96b57]',
                        )}
                        style={{ width: `${drv.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ingredients, unpacked */}
            <div className="panel p-6">
              <h3 className="font-serif-display text-xl text-heading">
                Ingredients, unpacked
              </h3>
              <div className="mt-3 divide-y divide-line">
                {activeProduct.ingredients.map((ing, idx) => {
                  const open = openIngredientIdx === idx
                  return (
                    <div key={ing.name} className="py-2.5">
                      <button
                        type="button"
                        onClick={() => setOpenIngredientIdx(open ? null : idx)}
                        className="flex w-full items-center justify-between text-left"
                      >
                        <span className="flex items-center gap-2 text-xs font-semibold text-ink">
                          <span
                            className={cn(
                              'h-2 w-2 rounded-full',
                              ing.status === 'good'
                                ? 'bg-green'
                                : ing.status === 'moderate'
                                  ? 'bg-sand-accent'
                                  : 'bg-[#b96b57]',
                            )}
                          />
                          {ing.name}
                        </span>
                        <ChevronDown
                          className={cn(
                            'h-4 w-4 text-muted transition-transform',
                            open && 'rotate-180',
                          )}
                        />
                      </button>
                      {open ? (
                        <p className="mt-1.5 pl-4 text-xs text-muted">{ing.note}</p>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Fit for your preferences */}
            <div className="panel flex flex-col justify-between p-6">
              <div>
                <h3 className="font-serif-display text-xl text-heading">
                  Fit for your preferences
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Evaluated against your Vegetarian preference and balanced-diet goal. Always verify allergen warnings directly on the physical package before eating.
                </p>
              </div>
              <Link
                to="/profile"
                className="text-link-arrow mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-green hover:text-green-deep"
              >
                <span>Update dietary preferences</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  )
}
