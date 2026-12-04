import { Link } from 'react-router-dom'
import { CalendarClock, List, Phone, PhoneCall, Target, Users } from 'lucide-react'
import type { OwnerWorkspace } from '../lib/api'
import { formatCount, useOwnerReport } from '../lib/useOwnerReport'
import { CallTrend, reportPanel } from './CallTrend'

const dueDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })

export function OwnerOverview({ workspace }: { workspace: OwnerWorkspace }) {
  const { report, error, refresh } = useOwnerReport(7)
  const metrics = report ? [
    { label: 'Open leads', icon: List, count: report.open, detail: 'Currently in the pipeline' },
    { label: 'Calls logged', icon: Phone, count: report.callCount, detail: 'Last 7 days' },
    { label: 'Interested calls', icon: PhoneCall, count: report.outcomes.interested, detail: 'Last 7 days' },
    { label: 'Follow-ups due', icon: CalendarClock, count: report.due, detail: 'Outstanding and due now' },
    { label: 'Leads converted', icon: Target, count: report.converted, detail: 'All time' },
    { label: 'Telecallers with access', icon: Users, count: report.telecallerCount, detail: 'Workspace accounts' },
  ] : []

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">Workspace activity · IST</p>
        <button type="button" onClick={refresh} className="min-h-11 rounded-lg border border-line bg-white px-4 text-sm font-semibold text-blue hover:border-blue">Refresh</button>
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {!report && !error && <p role="status" className={reportPanel}>Loading workspace activity…</p>}
      {report && <>
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-6">
          {metrics.map(({ label, icon: Icon, count, detail }) => (
            <div key={label} className={reportPanel}>
              <Icon size={19} aria-hidden="true" className="mb-3 text-blue" />
              <dt className="text-sm font-semibold text-slate-600">{label}</dt>
              <dd className="mt-1 font-display text-2xl font-bold tabular-nums">{formatCount(count)}</dd>
              <dd className="mt-1 text-xs text-slate-600">{detail}</dd>
            </div>
          ))}
        </dl>
        <div className="grid gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <section className={reportPanel} aria-labelledby="call-activity">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="call-activity" className="font-display text-lg font-bold">Call activity</h2>
              <Link to="?section=analytics" className="text-sm font-semibold text-blue hover:underline">Analytics</Link>
            </div>
            <CallTrend daily={report.daily} />
          </section>
          <section className={reportPanel} aria-labelledby="lead-pipeline">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="lead-pipeline" className="font-display text-lg font-bold">Open lead pipeline</h2>
              <Link to="?section=leads" className="text-sm font-semibold text-blue hover:underline">Leads</Link>
            </div>
            {report.pipeline.length ? <ul className="mt-4 space-y-3">{report.pipeline.map(({ stage, count }) => (
              <li key={stage} className="text-sm">
                <div className="mb-1 flex justify-between gap-3"><span className="capitalize">{stage}</span><span className="font-semibold tabular-nums">{formatCount(count)}</span></div>
                <div aria-hidden="true" className="h-1.5 rounded-full bg-mist"><div className="h-full rounded-full bg-blue" style={{ width: count / report.open * 100 + '%' }} /></div>
              </li>
            ))}</ul> : <p className="mt-4 text-sm text-slate-600">No open leads.</p>}
          </section>
          <section className={reportPanel} aria-labelledby="follow-ups">
            <h2 id="follow-ups" className="font-display text-lg font-bold">Priority follow-ups</h2>
            {report.followUps.length ? (
              <div className="mt-3 overflow-x-auto"><table className="w-full whitespace-nowrap text-left text-sm">
                <thead className="border-b border-line text-xs text-slate-600"><tr><th scope="col" className="py-2 pr-4">Lead</th><th scope="col" className="py-2 pr-4">Assigned to</th><th scope="col" className="py-2">Due (IST)</th></tr></thead>
                <tbody className="divide-y divide-line">{report.followUps.map(({ id, name, assigned, date }) => (
                  <tr key={id}><td className="py-3 pr-4 font-medium">{name}</td><td className="py-3 pr-4">{assigned}</td><td className={Date.parse(date) <= Date.parse(report.generatedAt) ? 'font-semibold text-red-700' : ''}>{dueDate.format(new Date(date))}</td></tr>
                ))}</tbody>
              </table></div>
            ) : <p className="mt-4 text-sm text-slate-600">No outstanding follow-ups.</p>}
          </section>
          <WorkspaceDetails workspace={workspace} />
        </div>
      </>}
      {!report && <WorkspaceDetails workspace={workspace} />}
    </div>
  )
}

function WorkspaceDetails({ workspace }: { workspace: OwnerWorkspace }) {
  return (
    <section className={reportPanel} aria-labelledby="workspace-details">
      <h2 id="workspace-details" className="font-display text-lg font-bold">Workspace details</h2>
      <dl className="mt-4 space-y-3 text-sm">
        <div><dt className="font-semibold text-slate-600">Plan</dt><dd className="capitalize">{workspace.plan} · {workspace.billing} billing</dd></div>
        <div><dt className="font-semibold text-slate-600">Owner</dt><dd>{workspace.name}</dd><dd className="break-all">{workspace.email}</dd></div>
        <div><dt className="font-semibold text-slate-600">Business ID</dt><dd className="break-all font-mono text-xs">{workspace.businessId}</dd></div>
      </dl>
      {workspace.mustChangePassword && <Link to="?section=settings&tab=security" className="mt-4 inline-block text-sm font-semibold text-blue hover:underline">Change temporary password</Link>}
    </section>
  )
}
