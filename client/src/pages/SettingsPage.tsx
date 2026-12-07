import { ChevronRight, Shield, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useWorkspace } from '../context/WorkspaceContext'
import { cn } from '../utils/cn'

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors',
        checked ? 'bg-green' : 'bg-line',
      )}
    >
      <span
        className={cn(
          'inline-block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform',
          checked ? 'translate-x-5.5' : 'translate-x-1',
        )}
      />
    </button>
  )
}

export function SettingsPage() {
  const { settings, updateSettings, clearWorkspace } = useWorkspace()
  const [cleared, setCleared] = useState(false)

  return (
    <div className="space-y-6 pb-8">
      <section className="animate-rise">
        <p className="eyebrow-label">
          <span className="h-1.5 w-1.5 rounded-full bg-green" />
          PREFERENCES
        </p>
        <h1 className="font-serif-display mt-1.5 text-[clamp(30px,3vw,42px)] leading-tight tracking-[-0.025em] text-heading">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage your workspace preferences, voice assistant language, and local data.
        </p>
      </section>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="animate-rise stagger-1 panel divide-y divide-line p-6 lg:col-span-7">
          <div className="pb-4">
            <h2 className="font-serif-display text-2xl text-heading">
              Workspace preferences
            </h2>
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-semibold text-ink">
                Workspace notifications
              </p>
              <p className="text-xs text-muted">
                Show helpful reminders for sample reports and meal planning.
              </p>
            </div>
            <ToggleSwitch
              checked={settings.notificationsEnabled}
              onChange={(v) => updateSettings({ notificationsEnabled: v })}
              label="Workspace notifications"
            />
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-semibold text-ink">
                Example nutrition log
              </p>
              <p className="text-xs text-muted">
                Display sample 1,240 kcal progress until you log your own meals.
              </p>
            </div>
            <ToggleSwitch
              checked={settings.exampleLogEnabled}
              onChange={(v) => updateSettings({ exampleLogEnabled: v })}
              label="Example nutrition log"
            />
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-semibold text-ink">
                Voice assistant auto-speak
              </p>
              <p className="text-xs text-muted">
                Automatically read Nutri’s replies aloud when using voice input.
              </p>
            </div>
            <ToggleSwitch
              checked={settings.voiceAutoSpeak}
              onChange={(v) => updateSettings({ voiceAutoSpeak: v })}
              label="Voice assistant auto-speak"
            />
          </div>

          <Link
            to="/profile"
            className="flex items-center justify-between pt-4 text-sm font-semibold text-ink hover:text-green"
          >
            <span>Health and dietary preferences</span>
            <span className="inline-flex items-center gap-1 text-xs text-green">
              Edit <ChevronRight className="h-4 w-4" />
            </span>
          </Link>
        </div>

        <div className="animate-rise stagger-2 panel flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-sage-bg text-sage-ink">
                <Shield className="h-4 w-4" />
              </span>
              <h2 className="font-serif-display text-2xl text-heading">
                Privacy &amp; data
              </h2>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Your profile, meal logs, planner entries, and lab reports are stored locally in your browser’s storage. Clearing your workspace resets everything back to defaults.
            </p>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={() => {
                clearWorkspace()
                setCleared(true)
                setTimeout(() => setCleared(false), 2500)
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-clay-bg bg-danger-bg px-4 py-2.5 text-xs font-semibold text-danger-ink transition-colors hover:bg-clay-bg"
            >
              <Trash2 className="h-4 w-4" />
              <span>Clear local workspace</span>
            </button>
            {cleared ? (
              <p className="animate-rise-fast mt-2 text-center text-xs font-semibold text-sage-ink">
                Workspace reset to defaults.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
