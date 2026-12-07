import {
  Bell,
  ChevronDown,
  ChevronRight,
  Home,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useWorkspace } from '../../context/WorkspaceContext'
import { FOOD_CATALOG } from '../../data/nutrilensData'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../hooks/useTheme'
import { PRIMARY_NAV_ITEMS } from './navItems'

interface TopBarProps {
  onOpenMenu: () => void
  avatarSrc?: string
}

export function TopBar({ onOpenMenu, avatarSrc }: TopBarProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const {
    profile,
    productScans,
    searchOpen,
    setSearchOpen,
    setSelectedFood,
  } = useWorkspace()

  const [notifOpen, setNotifOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [query, setQuery] = useState('')
  const notifRef = useRef<HTMLDivElement>(null)
  const accountRef = useRef<HTMLDivElement>(null)

  const activeItem =
    PRIMARY_NAV_ITEMS.find(
      (item) => pathname === item.to || (item.to !== '/' && pathname.startsWith(item.to)),
    ) ?? PRIMARY_NAV_ITEMS[0]

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    const pages = PRIMARY_NAV_ITEMS.filter(
      (p) => !q || p.label.toLowerCase().includes(q) || p.description.toLowerCase().includes(q),
    ).slice(0, 4)
    const foods = FOOD_CATALOG.filter(
      (f) => !q || f.title.toLowerCase().includes(q) || f.category.toLowerCase().includes(q),
    ).slice(0, 3)
    const scans = productScans
      .filter((s) => !q || s.name.toLowerCase().includes(q) || s.brand.toLowerCase().includes(q))
      .slice(0, 3)
    return { pages, foods, scans }
  }, [query, productScans])

  const firstName = profile.fullName.split(' ')[0] || 'Ananya'

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1220px] items-center justify-between gap-4 px-4 sm:px-8">
          {/* Left: Hamburger + Home > Page Breadcrumb */}
          <div className="flex min-w-0 items-center gap-2.5 text-sm">
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-subtle lg:hidden"
            >
              <Menu className="h-4.5 w-4.5" aria-hidden="true" />
            </button>

            <Link
              to="/dashboard"
              aria-label="Dashboard home"
              className="text-muted transition-colors hover:text-ink"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-muted/70" aria-hidden="true" />
            <span className="truncate font-medium text-ink">{activeItem.label}</span>
          </div>

          {/* Right: Search Pill + Notifications + Theme + Account */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setSearchOpen(true)
              }}
              className="hidden h-9 w-60 items-center justify-between rounded-lg border border-line bg-subtle/70 px-3 text-[13px] text-muted transition-colors hover:border-green/40 hover:bg-surface sm:flex"
            >
              <span className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Search anything...</span>
              </span>
              <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] font-medium text-muted">
                /
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:bg-subtle hover:text-ink"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {/* Notifications Popover */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o)
                  setAccountOpen(false)
                }}
                aria-label="Notifications"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors hover:bg-subtle"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-green" />
              </button>

              {notifOpen ? (
                <div className="animate-rise-fast panel absolute right-0 mt-2 w-72 p-3 shadow-lg">
                  <p className="px-2 pb-2 text-[11px] font-semibold tracking-wider text-muted uppercase">
                    Notifications
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false)
                      navigate('/reports')
                    }}
                    className="w-full rounded-lg p-2.5 text-left transition-colors hover:bg-subtle"
                  >
                    <p className="text-xs font-semibold text-ink">
                      Explore a sample wellness report
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      Vitamin D (22 ng/mL) is flagged as mildly low.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false)
                      navigate('/planner')
                    }}
                    className="mt-1 w-full rounded-lg p-2.5 text-left transition-colors hover:bg-subtle"
                  >
                    <p className="text-xs font-semibold text-ink">
                      Plan your next meal
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      Add balanced meals to today’s planner &amp; shopping list.
                    </p>
                  </button>
                </div>
              ) : null}
            </div>

            {/* Account Popover */}
            <div className="relative" ref={accountRef}>
              <button
                type="button"
                onClick={() => {
                  setAccountOpen((o) => !o)
                  setNotifOpen(false)
                }}
                className="flex items-center gap-2.5 rounded-lg py-1 pr-2 pl-1 transition-colors hover:bg-subtle"
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={profile.fullName}
                    className="h-8 w-8 rounded-full border border-line object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sage-bg text-xs font-semibold text-sage-ink">
                    {firstName[0]}
                  </span>
                )}
                <div className="hidden text-left leading-tight sm:block">
                  <p className="text-[13px] font-semibold text-ink">{firstName}</p>
                  <p className="text-[11px] text-muted">My workspace</p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
              </button>

              {accountOpen ? (
                <div className="animate-rise-fast panel absolute right-0 mt-2 w-56 p-2 shadow-lg">
                  <div className="border-b border-line px-2.5 py-2">
                    <p className="text-xs font-semibold text-ink">{profile.fullName}</p>
                    <p className="text-[11px] text-muted">{profile.healthGoal}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false)
                      navigate('/profile')
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-ink hover:bg-subtle"
                  >
                    <UserRound className="h-3.5 w-3.5 text-muted" />
                    <span>My health profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false)
                      navigate('/settings')
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-ink hover:bg-subtle"
                  >
                    <Settings className="h-3.5 w-3.5 text-muted" />
                    <span>Settings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false)
                      logout()
                      navigate('/login', { replace: true })
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-line px-2.5 pt-2.5 pb-1.5 text-left text-xs font-medium text-danger-ink hover:bg-danger-bg/60"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign out</span>
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      {/* Search Command Palette Modal */}
      {searchOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/35 px-4 pt-20 backdrop-blur-xs"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="animate-rise-fast panel w-full max-w-lg overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <Search className="h-4 w-4 text-muted" aria-hidden="true" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages, meals, or scanned products..."
                className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="rounded-md p-1 text-muted hover:bg-subtle hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-80 space-y-3 overflow-y-auto p-3">
              {searchResults.pages.length > 0 ? (
                <div>
                  <p className="px-2 pb-1 text-[10px] font-semibold tracking-wider text-muted uppercase">
                    Pages
                  </p>
                  {searchResults.pages.map((p) => (
                    <button
                      key={p.to}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false)
                        navigate(p.to)
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium text-ink hover:bg-sage-bg/50"
                    >
                      <span>{p.label}</span>
                      <span className="text-[11px] text-muted">Jump →</span>
                    </button>
                  ))}
                </div>
              ) : null}

              {searchResults.foods.length > 0 ? (
                <div>
                  <p className="px-2 pb-1 text-[10px] font-semibold tracking-wider text-muted uppercase">
                    Recommended Foods
                  </p>
                  {searchResults.foods.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false)
                        setSelectedFood(f)
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left hover:bg-sage-bg/50"
                    >
                      <img
                        src={f.image}
                        alt={f.title}
                        className="h-8 w-8 rounded-md object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-ink">{f.title}</p>
                        <p className="text-[11px] text-muted">
                          {f.calories} kcal · {f.proteinG} g protein
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              ) : null}

              {searchResults.scans.length > 0 ? (
                <div>
                  <p className="px-2 pb-1 text-[10px] font-semibold tracking-wider text-muted uppercase">
                    Scanned Products
                  </p>
                  {searchResults.scans.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false)
                        navigate(`/nutriscan?product=${s.id}`)
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left hover:bg-sage-bg/50"
                    >
                      <img
                        src={s.image}
                        alt={s.name}
                        className="h-8 w-8 rounded-md object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-ink">{s.name}</p>
                        <p className="text-[11px] text-muted">
                          {s.brand} · {s.score}/100
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
