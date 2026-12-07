import { ArrowUpRight, Sprout, X } from 'lucide-react'
import { useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { cn } from '../../utils/cn'
import { BrandLogo } from '../ui/BrandLogo'
import { PRIMARY_NAV_ITEMS, type NavItem } from './navItems'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

const SECTIONS: NavItem['section'][] = [
  'WORKSPACE',
  'TOOLS & TRACKING',
  'PREFERENCES',
]

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col border-r border-line bg-surface text-ink">
      {/* Brand Lockup */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="group flex items-center"
        >
          <BrandLogo className="h-13 w-auto max-w-[196px] object-contain group-hover:scale-[1.02]" />
        </Link>
      </div>

      {/* Grouped Navigation */}
      <nav
        aria-label="Primary navigation"
        className="flex-1 space-y-5 overflow-y-auto px-3.5 py-2"
      >
        {SECTIONS.map((section) => {
          const items = PRIMARY_NAV_ITEMS.filter((i) => i.section === section)
          return (
            <div key={section}>
              <p className="px-3 pb-1.5 text-[10px] font-semibold tracking-[0.12em] text-muted/85 uppercase">
                {section}
              </p>
              <div className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cn(
                          'group flex items-center justify-between gap-2.5 rounded-[10px] px-3 py-2 text-[13.5px] font-medium transition-all duration-200',
                          isActive
                            ? 'bg-sage-bg font-semibold text-sage-ink'
                            : 'text-ink/80 hover:bg-subtle hover:text-ink',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="flex min-w-0 items-center gap-2.5">
                            <Icon
                              className={cn(
                                'h-4 w-4 shrink-0 transition-colors',
                                isActive
                                  ? 'text-green'
                                  : 'text-muted group-hover:text-ink',
                              )}
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {isActive ? (
                            <span
                              className="h-1.5 w-1.5 shrink-0 rounded-full bg-green"
                              aria-hidden="true"
                            />
                          ) : null}
                        </>
                      )}
                    </NavLink>
                  )
                })}
              </div>
            </div>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-line px-4 py-4">
        <Link
          to="/chat"
          onClick={onNavigate}
          className="flex items-center justify-between rounded-lg px-2 py-1.5 text-[13px] font-medium text-ink transition-colors hover:bg-subtle"
        >
          <span className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-line text-[11px] text-muted">
              ?
            </span>
            <span>Need a hand?</span>
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
        </Link>

        <div className="mt-3 flex items-start gap-2 px-2 text-[11px] leading-snug text-muted">
          <Sprout className="mt-0.5 h-3.5 w-3.5 shrink-0 text-green" aria-hidden="true" />
          <span>Understand Your Food. Own Your Health.</span>
        </div>
      </div>
    </div>
  )
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-[244px]">
        <SidebarContent />
      </aside>

      {isOpen ? (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-10 flex w-[260px] max-w-[82vw] flex-col bg-surface shadow-2xl">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="absolute top-4 right-3 z-20 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-subtle"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <SidebarContent onNavigate={onClose} />
          </div>
        </div>
      ) : null}
    </>
  )
}
