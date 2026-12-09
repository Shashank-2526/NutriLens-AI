import { ArrowRight, ArrowUpRight, Check, Plus, ShoppingBag } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useWorkspace } from '../context/WorkspaceContext'
import { cn } from '../utils/cn'

const RETAILERS = ['All retailers', 'Amazon', 'Flipkart', 'Blinkit'] as const

export function ShoppingPage() {
  const {
    shoppingList,
    toggleShoppingItem,
    addShoppingItem,
    productScans,
    compareIds,
    toggleCompareId,
  } = useWorkspace()

  const [retailer, setRetailer] =
    useState<(typeof RETAILERS)[number]>('All retailers')
  const [newItem, setNewItem] = useState('')

  const products = useMemo(
    () =>
      retailer === 'All retailers'
        ? productScans
        : productScans.filter((p) => p.retailer === retailer),
    [productScans, retailer],
  )

  return (
    <div className="space-y-8 pb-8">
      <section className="animate-rise flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">
            <span className="h-1.5 w-1.5 rounded-full bg-green" />
            GROCERY &amp; PANTRY
          </p>
          <h1 className="font-serif-display mt-1.5 text-[clamp(30px,3vw,42px)] leading-tight tracking-[-0.025em] text-heading">
            Shopping Picks
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage your grocery list and explore high-scoring pantry staples.
          </p>
        </div>
        <Link to="/planner" className="btn-secondary-cream text-link-arrow">
          <span>Meal planner</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* Your shopping list */}
      <section className="animate-rise stagger-1 panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-sage-bg text-sage-ink">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif-display text-2xl text-heading">
                Your shopping list
              </h2>
              <p className="text-xs text-muted">
                {shoppingList.length} item{shoppingList.length === 1 ? '' : 's'} in list
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              addShoppingItem(newItem)
              setNewItem('')
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              placeholder="Add grocery item..."
              className="h-9 rounded-lg border border-line bg-subtle/70 px-3 text-xs text-ink outline-none focus:border-green"
            />
            <button type="submit" className="btn-primary-forest min-h-9 px-3 text-xs">
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </form>
        </div>

        {shoppingList.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-subtle/50 p-7 text-center">
            <p className="text-sm font-medium text-ink">Your shopping list is empty.</p>
            <p className="mt-1 text-xs text-muted">
              Add items above or generate a list directly from your Meal Planner.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {shoppingList.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleShoppingItem(item.id)}
                className={cn(
                  'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors',
                  item.checked
                    ? 'border-sage-bg bg-sage-bg/35 text-muted line-through'
                    : 'border-line bg-subtle/60 text-ink hover:bg-subtle',
                )}
              >
                <span className="flex items-center gap-2.5 text-xs font-medium">
                  <span
                    className={cn(
                      'flex h-4 w-4 items-center justify-center rounded border',
                      item.checked
                        ? 'border-green bg-green text-white'
                        : 'border-line bg-surface',
                    )}
                  >
                    {item.checked ? <Check className="h-3 w-3" /> : null}
                  </span>
                  {item.name}
                </span>
                <span className="text-[11px] text-muted">{item.quantity}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Explore pantry staples */}
      <section className="animate-rise stagger-2 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif-display text-2xl text-heading">
            Explore pantry staples
          </h2>
          <div className="flex flex-wrap gap-2">
            {RETAILERS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRetailer(r)}
                className={cn(
                  'rounded-lg border px-3 py-1.5 text-xs font-medium transition-all',
                  retailer === r
                    ? 'border-sage-bg bg-sage-bg font-semibold text-sage-ink'
                    : 'border-line bg-surface text-muted hover:bg-subtle hover:text-ink',
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {products.map((product, idx) => {
            const isCompared = compareIds.includes(product.id)
            return (
              <div
                key={product.id}
                className={cn(
                  'panel panel-interactive group animate-rise overflow-hidden',
                  `stagger-${idx + 1}`,
                )}
              >
                <div className="relative h-48 w-full overflow-hidden bg-subtle">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="card-img-zoom h-full w-full object-cover"
                  />
                  <span
                    className={cn(
                      'absolute top-3 left-3 rounded-full bg-surface/95 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums shadow-2xs',
                      product.score >= 70 ? 'text-sage-ink' : 'text-clay-ink',
                    )}
                  >
                    {product.score}/100
                  </span>
                  <span className="absolute top-3 right-3 rounded-full bg-surface/95 px-2.5 py-0.5 text-[10px] font-semibold text-ink shadow-2xs">
                    {product.retailer}
                  </span>
                </div>

                <div className="p-4">
                  <p className="text-[10px] font-semibold tracking-wider text-muted uppercase">
                    {product.brand}
                  </p>
                  <div className="mt-0.5 flex items-baseline justify-between gap-2">
                    <h3 className="font-serif-display truncate text-xl text-heading">
                      {product.name}
                    </h3>
                    <span className="text-xs font-semibold text-ink tabular-nums">
                      {product.price}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">
                      <input
                        type="checkbox"
                        checked={isCompared}
                        onChange={() => toggleCompareId(product.id)}
                        className="h-3.5 w-3.5 rounded accent-green"
                      />
                      <span>Compare</span>
                    </label>

                    <a
                      href={`https://www.google.com/search?q=${encodeURIComponent(
                        `${product.name} ${product.brand} ${product.retailer}`,
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary-cream min-h-8 px-3 text-xs"
                    >
                      <span>Search {product.retailer}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
