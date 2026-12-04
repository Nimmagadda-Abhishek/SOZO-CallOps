import { useState } from 'react'
import { Clock, Phone, PhoneCall, Target, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatCount, useOwnerReport } from '../lib/useOwnerReport'
import { CallTrend, reportPanel } from '../components/CallTrend'

const ranges = [7, 14, 30]

export function OwnerAnalytics() {
  const [range, setRange] = useState(7)
  const { report, error, refresh } = useOwnerReport(range)
  const metrics = report ? [
    { label: 'Calls logged', value: report.callCount, icon: Phone },
    { label: 'Interested calls', value: report.outcomes.interested, icon: PhoneCall },
    { label: 'Call again', value: report.outcomes.callAgain, icon: Clock },
    { label: 'Converted leads (all time)', value: report.converted, icon: Target },
  ] : []
  const outcomes = report ? [
    { label: 'Interested', count: report.outcomes.interested },
    { label: 'Not interested', count: report.outcomes.notInterested },
    { label: 'Call again', count: report.outcomes.callAgain },
    { label: 'Other outcomes', count: report.outcomes.other },
  ] : []

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">Logged call activity · IST</p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="analytics-period">Reporting period</label>
          <select id="analytics-period" value={range} onChange={(event) => setRange(Number(event.target.value))}
            className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm font-semibold">
            {ranges.map((days) => <option key={days} value={days}>Last {days} days</option>)}
          </select>
          <button type="button" onClick={refresh} className="min-h-11 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-blue hover:border-blue">Refresh</button>
        </div>
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {!report && !error && <p role="status" className={reportPanel}>Loading analytics…</p>}
      {report && <>
        <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div className={reportPanel} key={label}>
              <Icon size={19} aria-hidden="true" className="mb-3 text-blue" />
              <dt className="text-sm font-semibold text-slate-600">{label}</dt>
              <dd className="mt-1 font-display text-2xl font-bold tabular-nums">{formatCount(value)}</dd>
            </div>
          ))}
        </dl>
        <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <section className={reportPanel} aria-labelledby="analytics-trend">
            <h2 id="analytics-trend" className="font-display text-lg font-bold">Daily call activity</h2>
            <CallTrend daily={report.daily} />
          </section>
          <section className={reportPanel} aria-labelledby="analytics-outcomes">
            <h2 id="analytics-outcomes" className="font-display text-lg font-bold">Call outcomes</h2>
            <ul className="mt-5 space-y-4 text-sm">{outcomes.map(({ label, count }) => (
              <li key={label}>
                <div className="mb-2 flex justify-between gap-2"><span>{label}</span><span className="font-semibold tabular-nums">{formatCount(count)}</span></div>
                <div className="h-2 rounded-full bg-mist" aria-hidden="true"><div className="h-full rounded-full bg-teal" style={{ width: (report.callCount ? count / report.callCount * 100 : 0) + '%' }} /></div>
              </li>
            ))}</ul>
          </section>
        </div>
        <section className={reportPanel} aria-labelledby="analytics-team">
          <h2 id="analytics-team" className="flex items-center gap-2 font-display text-lg font-bold"><Users size={19} aria-hidden="true" className="text-blue" /> Telecaller performance</h2>
          {report.performance.length ? <div className="mt-4 overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm tabular-nums">
              <thead className="border-b border-line text-slate-600"><tr>{['Telecaller', 'Calls logged', 'Interested', 'Not interested', 'Call again', 'Other'].map((label) => <th key={label} scope="col" className="py-3 pr-4 font-semibold">{label}</th>)}</tr></thead>
              <tbody className="divide-y divide-line">{report.performance.map(({ id, name, calls, interested, notInterested, callAgain, other }) => (
                <tr key={id}>
                  <th scope="row" className="py-3 pr-4 font-medium"><Link to={'?section=telecallers&caller=' + id} className="text-blue hover:underline">{name}</Link></th>
                  {[calls, interested, notInterested, callAgain, other].map((count, index) => <td key={index} className="pr-4">{formatCount(count)}</td>)}
                </tr>
              ))}</tbody>
            </table>
          </div> : <p className="mt-3 text-sm text-slate-600">No telecallers have been added.</p>}
        </section>
      </>}
    </div>
  )
}
