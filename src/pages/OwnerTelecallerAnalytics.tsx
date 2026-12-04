import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { CheckCircle2, Clock, PhoneCall, RefreshCw, XCircle } from 'lucide-react'
import { api } from '../lib/api'

const panel = 'rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6'
const number = new Intl.NumberFormat('en-IN')
const dateLabel = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })
const failureMessage = (failure: unknown) => failure instanceof Error ? failure.message : 'Could not load telecaller analytics.'

export function OwnerTelecallerAnalytics({ id }: { id: string }) {
  const [report, setReport] = useState<Awaited<ReturnType<typeof api.telecallerAnalytics>>>()
  const [version, setVersion] = useState(0)
  const [error, setError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    api.telecallerAnalytics(id).then((data) => { if (active) setReport(data) })
      .catch((failure: unknown) => { if (active) setError(failureMessage(failure)) })
    return () => { active = false }
  }, [id, version])

  function refresh() {
    setError('')
    setReport(undefined)
    setVersion((value) => value + 1)
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const target = Number(new FormData(event.currentTarget).get('target'))
    setSaving(true)
    setSaveError('')
    try {
      await api.saveDailyCallTarget(id, target)
      setReport((current) => current && { ...current, dailyCallTarget: target })
    } catch (failure) {
      setSaveError(failureMessage(failure))
    } finally {
      setSaving(false)
    }
  }

  const refreshButton = <button type="button" onClick={refresh} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-teal hover:border-teal"><RefreshCw size={16} aria-hidden="true" /> Refresh</button>
  if (error) return <div className={panel}><p role="alert" className="mb-3 text-sm text-red-800">{error}</p>{refreshButton}</div>
  if (!report) return <p role="status" className={panel}>Loading telecaller analytics…</p>

  const { totals, callsToday, dailyCallTarget, daily } = report
  const maxCalls = Math.max(1, ...daily.map(({ calls }) => calls))
  const target = dailyCallTarget ?? 0
  const progress = target ? Math.round(callsToday / target * 100) : null
  const metrics = [
    { label: 'Total calls', value: totals.calls, icon: PhoneCall, color: 'bg-teal/10 text-teal' },
    { label: 'Interested', value: totals.interested, icon: CheckCircle2, color: 'bg-teal/10 text-teal' },
    { label: 'Not interested', value: totals.notInterested, icon: XCircle, color: 'bg-rose-50 text-rose-700' },
    { label: 'Call again', value: totals.callAgain, icon: Clock, color: 'bg-amber-50 text-amber-800' },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="font-display text-lg font-bold">Call analytics</h2><p className="mt-1 text-sm text-slate-600">Last 7 days, including today (IST).</p></div>
        {refreshButton}
      </div>
      <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon, color }) => (
          <div className={panel} key={label}>
            <span className={'mb-3 inline-flex rounded-xl p-2.5 ' + color}><Icon size={19} aria-hidden="true" /></span>
            <dt className="text-sm font-semibold text-slate-600">{label}</dt>
            <dd className="mt-1 font-display text-2xl font-bold tabular-nums">{number.format(value)}</dd>
            {label !== 'Total calls' && totals.calls > 0 && <dd className="mt-1 text-xs text-slate-600">{Math.round(value / totals.calls * 100)}% of calls</dd>}
          </div>
        ))}
      </dl>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className={panel} aria-labelledby="weekly-calls">
          <h3 id="weekly-calls" className="font-display text-lg font-bold">Daily call activity</h3>
          <ul className="mt-4 space-y-2">
            {daily.map(({ date, calls }) => (
              <li key={date} className="grid grid-cols-[4.5rem_minmax(0,1fr)_2.5rem] items-center gap-2 text-sm tabular-nums">
                <span>{dateLabel.format(new Date(date + 'T00:00:00Z'))}</span>
                <div aria-hidden="true" className="h-2.5 rounded-full bg-mist">
                  <div className="h-full rounded-full bg-teal" style={{ width: calls / maxCalls * 100 + '%' }} />
                </div>
                <span className="text-right">{number.format(calls)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className={panel} aria-labelledby="daily-target">
          <h3 id="daily-target" className="font-display text-lg font-bold">Daily target</h3>
          <div className="my-5 flex flex-wrap items-center gap-4">
            <div className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-mist"
              style={progress === null ? undefined : { background: 'conic-gradient(#0F766E ' + Math.min(progress, 100) + '%, #E2E8F0 0)' }}>
              <span className="grid h-[78px] w-[78px] place-items-center rounded-full bg-white text-xl font-bold tabular-nums">{progress === null ? '—' : progress + '%'}</span>
            </div>
            <div>
              <p className="font-semibold">{number.format(callsToday)} {target ? 'of ' + number.format(target) + ' ' : ''}calls today</p>
              <p className="mt-1 text-sm text-slate-600">{dailyCallTarget ? 'Individual daily target' : 'Set a target to track completion.'}</p>
            </div>
          </div>
          <form onSubmit={save} className="space-y-2">
            <label className="block text-sm font-semibold">Calls per day
              <input key={dailyCallTarget} className="mt-1 block min-h-11 w-full rounded-lg border border-line px-3" type="number" name="target" min={1} max={1000} required defaultValue={dailyCallTarget ?? undefined} />
            </label>
            {saveError && <p role="alert" className="text-sm text-red-800">{saveError}</p>}
            <button className="min-h-11 rounded-lg bg-teal px-4 text-sm font-semibold text-white disabled:opacity-60" disabled={saving}>{saving ? 'Saving' : 'Save target'}</button>
          </form>
        </section>
      </div>
    </div>
  )
}
