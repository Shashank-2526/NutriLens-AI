import { ArrowRight, BookOpen, BotMessageSquare, FileText, Lock, Pill, Stethoscope, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWorkspace } from '../context/WorkspaceContext'
import { cn } from '../utils/cn'

export function ReportsPage() {
  const navigate = useNavigate()
  const { labReports, addLabReport } = useWorkspace()
  const [activeId, setActiveId] = useState(labReports[0]?.id ?? '')
  const [showGlossary, setShowGlossary] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const activeReport =
    labReports.find((r) => r.id === activeId) ?? labReports[0]

  const inRangeCount = activeReport
    ? activeReport.markers.filter((m) => m.status === 'Normal').length
    : 0
  const outRangeCount = activeReport
    ? activeReport.markers.filter((m) => m.status !== 'Normal').length
    : 0

  function handleUpload(file?: File) {
    if (!file) return
    const newId = `report-${Date.now()}`
    addLabReport({
      id: newId,
      title: file.name.replace(/\.[^.]+$/, ''),
      date: 'Dec 4, 2026',
      markers: [
        {
          id: 'hb-new',
          name: 'Haemoglobin',
          value: '13.4',
          unit: 'g/dL',
          referenceRange: '12.0 – 15.5 g/dL',
          status: 'Normal',
          note: 'Healthy range.',
        },
        {
          id: 'vitd-new',
          name: 'Vitamin D (25-OH)',
          value: '26',
          unit: 'ng/mL',
          referenceRange: '30 – 100 ng/mL',
          status: 'Low',
          note: 'Improving, still slightly below 30 ng/mL.',
        },
      ],
    })
    setActiveId(newId)
  }

  return (
    <div className="space-y-7 pb-8">
      <section className="animate-rise flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">
            <span className="h-1.5 w-1.5 rounded-full bg-green" />
            LABORATORY INSIGHTS
          </p>
          <h1 className="font-serif-display mt-1.5 text-[clamp(30px,3vw,42px)] leading-tight tracking-[-0.025em] text-heading">
            Health Reports
          </h1>
          <p className="mt-1 text-sm text-muted">
            Keep lab markers organised in plain language alongside your nutrition goals.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-bg px-3 py-1.5 text-xs font-semibold text-sage-ink">
          <Lock className="h-3.5 w-3.5" />
          Local review
        </span>
      </section>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="animate-rise stagger-1 panel p-6 lg:col-span-7">
          <h2 className="font-serif-display text-2xl text-heading">
            Add a lab report
          </h2>
          <div
            onClick={() => fileRef.current?.click()}
            className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-line bg-subtle/50 px-4 py-8 text-center transition-colors hover:border-green/50 hover:bg-sage-bg/25"
          >
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,image/*"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sage-bg text-sage-ink">
              <Upload className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-ink">
              Drop a PDF, JPG, or PNG lab report
            </p>
            <p className="mt-1 text-xs text-muted">
              Parsed locally for quick review
            </p>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="text-link-arrow inline-flex items-center gap-1.5 text-xs font-semibold text-green"
            >
              <span>Enter results manually</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="animate-rise stagger-2 panel p-6 lg:col-span-5">
          <h2 className="font-serif-display text-2xl text-heading">
            Report history
          </h2>
          <div className="mt-4 space-y-2.5">
            {labReports.map((rep) => (
              <button
                key={rep.id}
                type="button"
                onClick={() => setActiveId(rep.id)}
                className={cn(
                  'flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition-colors',
                  activeReport?.id === rep.id
                    ? 'border-green bg-sage-bg/45'
                    : 'border-line bg-subtle/50 hover:bg-subtle',
                )}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-clay-bg text-clay-ink">
                    <FileText className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-ink">{rep.title}</p>
                    <p className="text-[11px] text-muted">{rep.date}</p>
                  </div>
                </div>
                {rep.isSample ? (
                  <span className="rounded-full bg-surface px-2.5 py-0.5 text-[10px] font-semibold text-muted">
                    Sample
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Full-width Marker Table */}
      {activeReport ? (
        <section className="animate-rise stagger-3 panel p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif-display text-2xl text-heading">
                {activeReport.title}
              </h2>
              <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-full bg-sage-bg px-2.5 py-0.5 text-sage-ink">
                  {inRangeCount} in range
                </span>
                <span className="rounded-full bg-sand-bg px-2.5 py-0.5 text-sand-ink">
                  {outRangeCount} out of range
                </span>
                <span className="rounded-full bg-subtle px-2.5 py-0.5 text-muted">
                  0 unclassified
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGlossary((s) => !s)}
              className="btn-secondary-cream text-xs"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Lab glossary</span>
            </button>
          </div>

          {showGlossary ? (
            <div className="animate-rise-fast mt-4 rounded-xl border border-line bg-subtle/70 p-4 text-xs text-muted">
              <strong className="text-ink">Reference ranges:</strong> Labs can vary slightly by method and age. Discuss any out-of-range marker with your clinician before starting supplements.
            </div>
          ) : null}

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-[10.5px] font-semibold tracking-wider text-muted uppercase">
                  <th className="pb-3 pr-4">Marker</th>
                  <th className="pb-3 pr-4">Result</th>
                  <th className="pb-3 pr-4">Reference range</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {activeReport.markers.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3.5 pr-4 font-semibold text-ink">{m.name}</td>
                    <td className="py-3.5 pr-4 font-semibold tabular-nums text-ink">
                      {m.value} {m.unit}
                    </td>
                    <td className="py-3.5 pr-4 tabular-nums text-muted">
                      {m.referenceRange}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                          m.status === 'Normal'
                            ? 'bg-sage-bg text-sage-ink'
                            : 'bg-sand-bg text-sand-ink',
                        )}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-muted">{m.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {outRangeCount > 0 ? (
            <div className="mt-5 grid gap-4 rounded-xl border border-line bg-subtle/60 p-4 md:grid-cols-12">
              <div className="space-y-1.5 md:col-span-8">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-deep">
                  <Stethoscope className="h-4 w-4 text-green" />
                  <span>Recommended Doctor Consultation: General Physician or Endocrinologist</span>
                </p>
                <p className="inline-flex items-start gap-1.5 text-xs text-muted">
                  <Pill className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sand-ink" />
                  <span>
                    <strong className="text-ink">Supplement guidance:</strong> Mildly low Vitamin D (22 ng/mL) is commonly addressed with Cholecalciferol (Vitamin D3) alongside morning sunlight and fortified dairy — confirm exact dosage with your physician.
                  </span>
                </p>
              </div>
              <div className="flex items-center md:col-span-4 md:justify-end">
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      '/chat?q=' +
                        encodeURIComponent('Vitamin D is 22 ng/mL — what doctor & supplement?'),
                    )
                  }
                  className="btn-primary-forest text-xs"
                >
                  <BotMessageSquare className="h-3.5 w-3.5" />
                  <span>Ask Nutri for plan</span>
                </button>
              </div>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  )
}
