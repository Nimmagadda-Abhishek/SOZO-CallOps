import type { OwnerReport } from '../lib/api'
import { formatCount } from '../lib/useOwnerReport'

export const reportPanel = 'min-w-0 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6'
const dayLabel = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })

export function CallTrend({ daily }: { daily: OwnerReport['daily'] }) {
  if (!daily.some(({ calls }) => calls > 0)) {
    return <p className="mt-4 text-sm text-slate-600">No calls logged in this period.</p>
  }
  const max = Math.max(...daily.map(({ calls }) => calls), 1)
  const label = (date: string) => dayLabel.format(new Date(date + 'T00:00:00Z'))
  return (
    <>
      <div className="mt-4 flex h-36 items-end gap-1 border-b border-line sm:gap-2" aria-hidden="true">
        {daily.map(({ date, calls }) => (
          <div key={date} className="min-w-0 flex-1 rounded-t bg-teal" title={label(date) + ': ' + calls}
            style={{ height: calls / max * 100 + '%' }} />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-slate-600"><span>{label(daily[0].date)}</span><span>{label(daily[daily.length - 1].date)}</span></div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-semibold text-blue">View daily figures</summary>
        <ul className="mt-3 grid gap-1 tabular-nums sm:grid-cols-2">
          {daily.map(({ date, calls }) => <li key={date}>{label(date)}: {formatCount(calls)} calls</li>)}
        </ul>
      </details>
    </>
  )
}
