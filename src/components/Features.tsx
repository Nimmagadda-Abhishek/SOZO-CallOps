import { useState } from 'react'

// Illustrative metrics only.
const tabs = [
  {
    id: 'leads', label: 'Lead Management',
    text: 'Add leads by hand or import Excel and CSV files. Every lead lives in one record with its history, source and status.',
    metrics: [['Imported today', '320'], ['Duplicates caught', '47'], ['Active leads', '4,850']],
    rows: ['Ravi Kumar · Real estate · New', 'Meera Iyer · Education · Contacted', 'Arjun Das · Insurance · Interested'],
  },
  {
    id: 'dist', label: 'Automatic Distribution',
    text: 'Assign leads by equal split, round robin, workload, manual choice or skill. Telecallers only receive leads they are eligible for.',
    metrics: [['Assigned this week', '1,240'], ['Methods in use', '3'], ['Unassigned', '12']],
    rows: ['Round robin · Team North · 250 leads', 'Workload · Team South · 180 leads', 'Skill: Hindi · 96 leads'],
  },
  {
    id: 'calls', label: 'Call Tracking',
    text: 'Record each call attempt and its outcome. Connected calls, no-answers and callbacks are counted the same way for every telecaller.',
    metrics: [['Calls today', '1,240'], ['Connected', '840'], ['Connection rate', '68%']],
    rows: ['09:14 · Connected · Interested', '09:21 · No answer · Retry 2 pm', '09:33 · Connected · Callback set'],
  },
  {
    id: 'perf', label: 'Performance Analytics',
    text: 'See attempts, connections, conversions and targets for each person and team, with daily, weekly and monthly views.',
    metrics: [['Conversions', '186'], ['Target achieved', '82%'], ['Avg call length', '3m 40s']],
    rows: ['Ananya R. · 31 conversions', 'Rahul M. · 27 conversions', 'Sneha K. · 24 conversions'],
  },
  {
    id: 'follow', label: 'Follow-ups',
    text: 'Schedule callbacks and see what is overdue before it slips. Each follow-up stays attached to its lead.',
    metrics: [['Pending', '342'], ['Overdue', '28'], ['Completed today', '96']],
    rows: ['Today 2:00 pm · Meera Iyer', 'Today 4:30 pm · Ravi Kumar', 'Overdue since yesterday · Arjun Das'],
  },
  {
    id: 'camp', label: 'Campaign Management',
    text: 'Group leads into campaigns and compare how each one converts, so budget and effort go where results are.',
    metrics: [['Active campaigns', '6'], ['Best conversion', '5.4%'], ['Leads in play', '2,130']],
    rows: ['Diwali admissions · 5.4%', 'Plot launch · West · 3.1%', 'Insurance renewals · 2.2%'],
  },
]

export function Features() {
  const [active, setActive] = useState(0)
  const tab = tabs[active]

  const onKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = e.key === 'ArrowRight' ? (active + 1) % tabs.length : (active - 1 + tabs.length) % tabs.length
    setActive(next)
    document.getElementById(`tab-${tabs[next].id}`)?.focus()
  }

  return (
    <section id="features" className="mx-auto max-w-[1280px] px-5 py-24 lg:px-8">
      <div className="max-w-2xl">
        <h2 className="text-[clamp(1.875rem,3.5vw,2.75rem)] font-bold leading-tight tracking-[-0.01em]">
          One platform. Complete control over your telecalling operations.
        </h2>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[320px_1fr]">
        <div role="tablist" aria-orientation="vertical" aria-label="Product areas" className="flex gap-2 overflow-x-auto lg:flex-col">
          {tabs.map((t, i) => (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={i === active}
              aria-controls="feature-panel"
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={onKey}
              className={`whitespace-nowrap rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors ${
                i === active ? 'border-blue bg-white text-navy' : 'border-transparent text-muted hover:text-navy'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div id="feature-panel" role="tabpanel" aria-labelledby={`tab-${tab.id}`} className="rounded-2xl border border-line bg-mist p-6 sm:p-8">
          <p className="max-w-xl text-muted">{tab.text}</p>
          <dl className="mt-6 grid gap-4 sm:grid-cols-3">
            {tab.metrics.map(([k, v]) => (
              <div key={k} className="rounded-lg bg-white p-4">
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="mt-1 font-display text-2xl font-bold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <ul className="mt-6 divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
            {tab.rows.map((r) => (
              <li key={r} className="px-4 py-3 text-sm">{r}</li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted">Sample data for illustration.</p>
        </div>
      </div>
    </section>
  )
}
