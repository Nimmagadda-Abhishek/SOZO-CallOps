import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

const steps = [
  'Business owner uploads an Excel file.',
  'System validates the records.',
  'Duplicate leads are identified.',
  'Eligible telecallers are selected.',
  'Leads are automatically distributed.',
  'Telecallers receive their assignments.',
]

const methods = ['Equal distribution', 'Round robin', 'Workload-based assignment', 'Manual assignment', 'Skill-based assignment']

export function Distribution() {
  const reduce = useReducedMotion()
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)

  // Advance the workflow automatically; respects reduced motion and pauses on hover/focus.
  useEffect(() => {
    if (reduce || paused) return
    const id = setInterval(() => setStep((s) => (s + 1) % steps.length), 1800)
    return () => clearInterval(id)
  }, [reduce, paused])

  return (
    <section id="distribution" className="bg-mist py-24">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-[clamp(1.875rem,3.5vw,2.75rem)] font-bold leading-tight tracking-[-0.01em]">
            Upload your leads. We handle the distribution.
          </h2>
          <p className="mt-4 text-muted">Follow one upload from file to telecaller. This example uses 1,000 leads and four telecallers.</p>
        </div>

        <div
          className="mt-12 grid gap-10 lg:grid-cols-[1fr_1fr]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <ol className="space-y-2" aria-label="Distribution workflow">
            {steps.map((s, i) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => setStep(i)}
                  aria-current={i === step ? 'step' : undefined}
                  className={`flex w-full items-start gap-4 rounded-lg border px-4 py-3 text-left text-[15px] transition-colors ${
                    i === step ? 'border-blue bg-white' : 'border-transparent hover:bg-white/60'
                  }`}
                >
                  <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-semibold ${i <= step ? 'bg-blue text-white' : 'bg-line text-muted'}`}>
                    {i + 1}
                  </span>
                  {s}
                </button>
              </li>
            ))}
          </ol>

          <Visual step={step} />
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <h3 className="text-lg font-semibold">Distribution methods</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {methods.map((m) => (
                <li key={m} className="rounded-lg border border-line bg-white px-3 py-2 text-sm">{m}</li>
              ))}
            </ul>
          </div>
          <Calculator />
        </div>
      </div>
    </section>
  )
}

function Visual({ step }: { step: number }) {
  const telecallers = [
    { name: 'Telecaller A', count: 250 },
    { name: 'Telecaller B', count: 250 },
    { name: 'Telecaller C', count: 250 },
    { name: 'Telecaller D', count: 250 },
  ]
  const assigned = step >= 4
  return (
    <div className="rounded-2xl border border-line bg-white p-6">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">Upload: 1,000 leads</span>
        <span className="text-muted">{step < 2 ? 'Validating…' : step < 4 ? 'Checking duplicates' : 'Assigned'}</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-mist">
        <motion.div
          className="h-full bg-blue"
          animate={{ width: `${Math.min(100, (step + 1) * 17)}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
      <ul className="mt-6 space-y-4">
        {telecallers.map((t, i) => (
          <li key={t.name} className="text-sm">
            <div className="flex justify-between">
              <span>{t.name}</span>
              <span className="tabular-nums text-muted">{assigned ? `${t.count} leads` : 'Waiting'}</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-mist">
              <motion.div
                className="h-full bg-teal"
                initial={false}
                animate={{ width: assigned ? '100%' : '0%' }}
                transition={{ duration: 0.6, delay: i * 0.12 }}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs text-muted">Illustrative example.</p>
    </div>
  )
}

function Calculator() {
  const [leads, setLeads] = useState(1000)
  const [team, setTeam] = useState(4)

  const split = useMemo(() => {
    const n = Math.max(1, Math.floor(leads) || 0)
    const t = Math.max(1, Math.min(500, Math.floor(team) || 1))
    const base = Math.floor(n / t)
    const extra = n % t
    return Array.from({ length: t }, (_, i) => base + (i < extra ? 1 : 0))
  }, [leads, team])

  return (
    <div className="rounded-2xl border border-line bg-white p-6">
      <h3 className="text-lg font-semibold">Try it: equal split calculator</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Number of leads
          <input type="number" min={1} max={100000} value={leads} onChange={(e) => setLeads(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-line px-3 py-2 tabular-nums focus-visible:ring-2" />
        </label>
        <label className="block text-sm font-medium">
          Number of telecallers
          <input type="number" min={1} max={500} value={team} onChange={(e) => setTeam(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-line px-3 py-2 tabular-nums focus-visible:ring-2" />
        </label>
      </div>
      <p className="mt-5 text-sm text-muted" aria-live="polite">
        {split.length} telecallers, {split[0]} to {split[split.length - 1]} leads each (equal split, remainder spread across the first telecallers).
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {split.slice(0, 40).map((c, i) => (
          <span key={i} className="rounded-md bg-mist px-2 py-1 text-xs tabular-nums">T{i + 1}: {c}</span>
        ))}
        {split.length > 40 && <span className="px-2 py-1 text-xs text-muted">+{split.length - 40} more</span>}
      </div>
    </div>
  )
}
