import type { ReactNode } from 'react'
import { Briefcase, CreditCard, Lock, UserRound } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import type { OwnerWorkspace } from '../lib/api'
import { OwnerBilling } from './OwnerBilling'

const subscriptionDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })

const tabs = [
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'business', label: 'Business profile', icon: Briefcase },
  { id: 'subscription', label: 'Subscription', icon: CreditCard },
  { id: 'security', label: 'Security', icon: Lock },
]

function Detail({ label, value }: { label: string; value?: string }) {
  return <div className="min-w-0">
    <dt className="text-sm font-semibold text-slate-700">{label}</dt>
    <dd className="mt-2 min-h-11 break-words rounded-xl border border-[#e4ded3] bg-[#f7f4ee]/60 px-3 py-2.5 text-sm">{value || '—'}</dd>
  </div>
}

export function OwnerSettings({ workspace, security, onWorkspace }: { workspace: OwnerWorkspace; security: ReactNode; onWorkspace: (workspace: OwnerWorkspace) => void }) {
  const [params] = useSearchParams()
  const tab = tabs.find(({ id }) => id === params.get('tab')) ?? tabs[0]
  const initials = workspace.name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase()
  return (
    <div className="grid gap-4 lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start">
      <nav aria-label="Settings sections" className="flex flex-wrap gap-1 rounded-3xl border border-[#e4ded3] bg-white p-2 lg:flex-col lg:p-3">
        {tabs.map(({ id, label, icon: Icon }) => (
          <Link key={id} to={'?section=settings&tab=' + id} aria-current={tab.id === id ? 'page' : undefined}
            className={'flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm font-semibold ' +
              (tab.id === id ? 'bg-teal/10 text-teal' : 'text-slate-700 hover:bg-[#f7f4ee]')}>
            <Icon size={17} aria-hidden="true" /> {label}
          </Link>
        ))}
      </nav>
      <section className="min-w-0 rounded-3xl border border-[#e4ded3] bg-white p-5 sm:p-8" aria-labelledby="settings-panel">
        <h2 id="settings-panel" className="font-display text-2xl font-bold tracking-tight">{tab.label}</h2>
        {tab.id === 'profile' && (
          <>
            <div className="mt-5 flex items-center gap-4">
              <span aria-hidden="true" className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-teal/10 text-xl font-bold text-teal">{initials || '?'}</span>
              <div><p className="break-words font-semibold">{workspace.name}</p><p className="text-sm text-slate-600">Business owner</p></div>
            </div>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <Detail label="Full name" value={workspace.name} />
              <Detail label="Work email" value={workspace.email} />
              <Detail label="Mobile number" value={workspace.mobile} />
              <Detail label="Role" value="Business owner" />
            </dl>
          </>
        )}
        {tab.id === 'business' && (
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <Detail label="Business name" value={workspace.businessName} />
            <Detail label="Business ID" value={workspace.businessId} />
          </dl>
        )}
        {tab.id === 'subscription' && (
          <>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <Detail label="Current plan" value={workspace.plan} />
              <Detail label="Billing period" value={workspace.billing === 'annual' ? 'Annual' : 'Monthly'} />
              <Detail label={workspace.subscriptionEndEstimated ? 'Estimated plan end (IST)' : 'Plan ends (IST)'}
                value={workspace.subscriptionEndsAt ? subscriptionDate.format(new Date(workspace.subscriptionEndsAt)) : undefined} />
            </dl>
            <OwnerBilling workspace={workspace} onWorkspace={onWorkspace} />
            <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-blue">
              <Link to="/contact" className="hover:underline">Contact billing support</Link>
              <Link to="/refund-policy" className="hover:underline">Refund policy</Link>
            </div>
          </>
        )}
        {tab.id === 'security' && security}
      </section>
    </div>
  )
}
