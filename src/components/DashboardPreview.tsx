import { ChartNoAxesColumn, List, PhoneCall, Users } from 'lucide-react'

const outcomes = [
  { label: 'Interested', count: 18, color: 'bg-teal' },
  { label: 'Not interested', count: 10, color: 'bg-slate-400' },
  { label: 'Call again', count: 14, color: 'bg-blue' },
]
const leads = [
  { initials: 'RM', name: 'Riya Mehta', owner: 'Priya R.', status: 'Pending' },
  { initials: 'AV', name: 'Arjun Verma', owner: 'Rahul M.', status: 'Converted' },
  { initials: 'SK', name: 'Sneha Kumar', owner: 'Priya R.', status: 'Pending' },
]

export function DashboardPreview() {
  return (
    <figure aria-label="Illustrative CallOps workspace preview" className="min-w-0 rounded-[1.65rem] border border-white/20 bg-white/10 p-2 shadow-2xl shadow-black/30 sm:p-3">
      <div className="overflow-hidden rounded-2xl bg-mist text-navy">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2 text-sm font-bold"><PhoneCall size={16} className="text-teal" aria-hidden="true" /> SOZO CallOps</div>
          <span className="text-xs font-medium text-slate-600">Illustrative data</span>
        </div>
        <div className="grid sm:grid-cols-[7rem_minmax(0,1fr)]">
          <div className="hidden space-y-3 border-r border-line bg-white p-3 text-[11px] font-semibold text-slate-600 sm:block">
            <div className="flex items-center gap-2 rounded-lg bg-blue/10 p-2 text-blue"><ChartNoAxesColumn size={13} aria-hidden="true" /> Overview</div>
            <div className="flex items-center gap-2 p-2"><Users size={13} aria-hidden="true" /> Team</div>
            <div className="flex items-center gap-2 p-2"><List size={13} aria-hidden="true" /> Leads</div>
          </div>
          <div className="min-w-0 space-y-3 p-3 sm:p-4">
            <div className="flex items-center justify-between"><p className="font-display text-sm font-bold">Workspace overview</p><span className="text-[10px] text-slate-600">Last 7 days</span></div>
            <dl className="grid grid-cols-3 gap-2">
              {[['Open leads', '68'], ['Calls logged', '42'], ['Converted leads', '9']].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-line bg-white p-2.5"><dt className="text-[10px] font-medium text-slate-600">{label}</dt><dd className="mt-1 font-display text-xl font-bold tabular-nums">{value}</dd></div>
              ))}
            </dl>
            <div className="rounded-xl border border-line bg-white p-3">
              <p className="mb-2 text-xs font-bold">Call outcomes</p>
              {outcomes.map(({ label, count, color }) => (
                <div key={label} className="grid grid-cols-[5.4rem_1fr_1.3rem] items-center gap-2 py-1 text-[10px]">
                  <span>{label}</span><div className="h-1.5 rounded-full bg-mist"><div className={'h-full rounded-full ' + color} style={{ width: count / 18 * 100 + '%' }} /></div><span className="text-right tabular-nums">{count}</span>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-line bg-white p-3">
              <p className="mb-1 text-xs font-bold">Recent assignments</p>
              <ul className="divide-y divide-line">{leads.map(({ initials, name, owner, status }) => (
                <li key={name} className="flex items-center gap-2 py-2 text-[10px]">
                  <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue/10 font-semibold text-blue">{initials}</span>
                  <span className="min-w-0 flex-1 truncate font-semibold">{name}</span><span className="hidden text-slate-600 min-[375px]:inline">{owner}</span>
                  <span className={'rounded-full px-2 py-0.5 font-semibold ' + (status === 'Converted' ? 'bg-teal/10 text-teal' : 'bg-amber-50 text-amber-900')}>{status}</span>
                </li>
              ))}</ul>
            </div>
          </div>
        </div>
      </div>
    </figure>
  )
}
