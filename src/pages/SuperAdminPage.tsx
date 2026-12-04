import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Activity, Building2, CreditCard, FileText, LayoutDashboard, LogOut, RefreshCw, Users } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import type { PlatformRecord, PlatformSection } from '../lib/api'
import { downloadInvoice } from '../lib/invoice'
import { InvoiceSettings } from './InvoiceSettings'
import { Logo } from '../components/Logo'

const nav = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'invoices', label: 'Invoice register', icon: FileText },
  { id: 'invoice-settings', label: 'Invoice settings', icon: FileText },
  { id: 'businesses', label: 'Businesses', icon: Building2 },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'health', label: 'Server health', icon: Activity },
] as const
const panel = 'rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6'
const action = 'inline-flex min-h-10 items-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-semibold text-navy hover:border-blue disabled:opacity-50'
const primary = 'min-h-11 rounded-lg bg-blue px-4 font-semibold text-white hover:bg-navy disabled:opacity-50'
const field = 'mt-2 block min-h-11 w-full rounded-lg border border-slate-300 px-3'
const number = new Intl.NumberFormat('en-IN')
const timestamp = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })
const date = (value?: string) => value ? timestamp.format(new Date(value)) : '—'
const message = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong.'
const unauthorized = (error: unknown) => typeof error === 'object' && error !== null && 'status' in error && error.status === 401
const currency = (amount?: number, code?: string) => amount === undefined || !code
  ? '—' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: code }).format(amount / 100)

export function SuperAdminPage() {
  const [params] = useSearchParams()
  const section = nav.find(({ id }) => id === params.get('section')) ?? nav[0]
  const [state, setState] = useState<'loading' | 'signed-out' | 'signed-in' | 'error'>('loading')
  const [notice, setNotice] = useState('')
  const [version, setVersion] = useState(0)
  const signOut = useCallback(() => setState('signed-out'), [])

  useEffect(() => {
    let active = true
    api.platformSession().then(() => { if (active) setState('signed-in') })
      .catch((error: unknown) => {
        if (active) {
          setState(unauthorized(error) ? 'signed-out' : 'error')
          if (!unauthorized(error)) setNotice(message(error))
        }
      })
    return () => { active = false }
  }, [version])

  async function logout() {
    try {
      await api.platformLogout()
      signOut()
    } catch (error) {
      if (unauthorized(error)) signOut()
      else setNotice(message(error))
    }
  }

  if (state === 'loading') return <main className="p-8" role="status">Checking administrator session…</main>
  if (state === 'error') return <main className="p-8"><p role="alert">{notice}</p><button className={action + ' mt-3'} onClick={() => { setNotice(''); setState('loading'); setVersion((value) => value + 1) }}>Retry</button></main>
  if (state === 'signed-out') return <AdminSignIn onSuccess={() => { setNotice(''); setState('signed-in') }} />

  return (
    <div className="workspace-surface min-h-screen">
      <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-line bg-white px-4 py-3 sm:px-6 print:hidden">
        <Link to="/super-admin" aria-label="Platform admin overview"><Logo /></Link>
        <button className={action} onClick={() => void logout()}><LogOut size={16} aria-hidden="true" /> Sign out</button>
      </header>
      <div className="mx-auto grid max-w-[1440px] gap-5 px-4 py-6 md:grid-cols-[13rem_minmax(0,1fr)] sm:px-6 print:block print:p-0">
        <nav aria-label="Platform administration" className={panel + ' flex flex-wrap gap-1 self-start !p-2 md:flex-col print:hidden'}>
          {nav.map(({ id, label, icon: Icon }) => (
            <Link key={id} to={id === 'overview' ? '/super-admin' : '?section=' + id} aria-current={section.id === id ? 'page' : undefined}
              className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold hover:bg-mist aria-[current=page]:bg-blue/10 aria-[current=page]:text-blue">
              <Icon size={17} aria-hidden="true" /> {label}
            </Link>
          ))}
        </nav>
        <main className="min-w-0 space-y-4">
          <h1 className="font-display text-3xl font-bold print:hidden">{section.id === 'overview' ? 'Platform overview' : section.label}</h1>
          {notice && <p role="alert" className="text-sm text-red-800">{notice}</p>}
          {section.id === 'overview' ? <Overview guard={signOut} />
            : section.id === 'health' ? <Health guard={signOut} />
            : section.id === 'invoice-settings' ? <InvoiceSettings />
            : section.id === 'users' ? <UsersPanel guard={signOut} />
            : <Records key={section.id} section={section.id} guard={signOut} />}
        </main>
      </div>
    </div>
  )
}

function AdminSignIn({ onSuccess }: { onSuccess: () => void }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setError('')
    setBusy(true)
    try {
      await api.platformLogin(String(data.get('email') ?? ''), String(data.get('password') ?? ''))
      onSuccess()
    } catch (failure) {
      setError(message(failure))
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="workspace-surface grid min-h-screen place-items-center px-4 py-8">
      <form className={panel + ' w-full max-w-md space-y-4'} onSubmit={submit}>
        <Logo />
        <h1 className="font-display text-2xl font-bold">Platform administrator sign-in</h1>
        <label className="block text-sm font-semibold">Administrator email<input className={field} name="email" type="email" autoComplete="username" required maxLength={254} /></label>
        <label className="block text-sm font-semibold">Password<input className={field} name="password" type="password" autoComplete="current-password" required maxLength={128} /></label>
        {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
        <button className={primary} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  )
}

function usePlatformData<T>(load: () => Promise<T>, guard: () => void) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  useEffect(() => {
    let active = true
    load().then((value) => { if (active) setData(value) })
      .catch((failure: unknown) => {
        if (!active) return
        if (unauthorized(failure)) guard()
        else setError(message(failure))
      })
    return () => { active = false }
  }, [load, guard, version])
  return { data, error, refresh: () => { setData(undefined); setError(''); setVersion((value) => value + 1) } }
}

function Refresh({ onClick }: { onClick: () => void }) {
  return <button type="button" className={action} onClick={onClick}><RefreshCw size={15} aria-hidden="true" /> Refresh</button>
}

function DataState({ error, refresh }: { error: string; refresh: () => void }) {
  return <div className={panel}>{error
    ? <><p role="alert" className="mb-3 text-sm text-red-800">{error}</p><Refresh onClick={refresh} /></>
    : <p role="status" className="text-sm text-slate-600">Loading…</p>}</div>
}

function Overview({ guard }: { guard: () => void }) {
  const { data, error, refresh } = usePlatformData(api.platformDashboard, guard)
  if (!data) return <DataState error={error} refresh={refresh} />
  const metrics = [
    ['Registered businesses', number.format(data.businesses), 'businesses'],
    ['Paid businesses', number.format(data.paidBusinesses), 'businesses'],
    ['User accounts', number.format(data.owners + data.telecallers), 'users'],
    ['Confirmed payments', number.format(data.successfulPayments), 'payments'],
    ['Pending orders', number.format(data.pendingOrders), 'payments'],
    ['Captured total', data.totals.length ? data.totals.map(({ amount, currency: code }) => currency(amount, code)).join(' / ') : '—', 'payments'],
  ]
  return (
    <>
      <div className="flex justify-end"><Refresh onClick={refresh} /></div>
      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map(([label, value, id]) => <div key={label} className={panel}>
          <dt className="text-sm font-semibold text-slate-600"><Link to={'?section=' + id} className="hover:text-blue hover:underline">{label}</Link></dt>
          <dd className="mt-2 break-words font-display text-2xl font-bold tabular-nums">{value}</dd>
        </div>)}
      </dl>
      <section className={panel}><h2 className="mb-4 font-display text-lg font-bold">Recent confirmed payments</h2><RecordTable items={data.recent} section="payments" /></section>
    </>
  )
}

function UsersPanel({ guard }: { guard: () => void }) {
  const [type, setType] = useState<'owners' | 'telecallers'>('owners')
  return <>
    <div className="flex gap-2" aria-label="Account type" role="group">
      {(['owners', 'telecallers'] as const).map((id) => <button key={id} type="button" aria-pressed={id === type}
        className={action + ' capitalize aria-pressed:bg-blue/10'} onClick={() => setType(id)}>{id}</button>)}
    </div>
    <Records key={type} section={type} guard={guard} />
  </>
}

function Records({ section, guard }: { section: PlatformSection; guard: () => void }) {
  const [page, setPage] = useState(1)
  const load = useCallback(() => api.platformRecords(section, page), [section, page])
  const { data, error, refresh } = usePlatformData(load, guard)
  if (!data || data.page !== page || error) return <DataState error={error} refresh={refresh} />
  return <section className={panel}>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-slate-600">{number.format(data.total)} records</p><Refresh onClick={refresh} />
    </div>
    <RecordTable items={data.items} section={section} />
    {data.total > data.pageSize && <div className="mt-4 flex flex-wrap items-center gap-3">
      <button className={action} disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span className="text-sm">Page {page} of {Math.ceil(data.total / data.pageSize)}</span>
      <button className={action} disabled={page * data.pageSize >= data.total} onClick={() => setPage(page + 1)}>Next</button>
    </div>}
  </section>
}

function RecordTable({ items, section }: { items: PlatformRecord[]; section: PlatformSection }) {
  const [downloading, setDownloading] = useState('')
  const [downloadError, setDownloadError] = useState('')

  async function download(id: string) {
    setDownloadError('')
    setDownloading(id)
    try {
      await downloadInvoice(await api.platformInvoice(id))
    } catch (failure) {
      setDownloadError(message(failure))
    } finally {
      setDownloading('')
    }
  }

  if (!items.length) return <p className="text-sm text-slate-600">No records yet.</p>
  const payments = section === 'payments' || section === 'invoices'
  const labels = payments ? ['Business', 'Plan', 'Amount', 'Status', 'Reference', 'Captured (IST)']
    : section === 'businesses' ? ['Business', 'Owner', 'Plan', 'Payment', 'Registered (IST)']
    : ['Name', 'Email', 'Business ID', section === 'telecallers' ? 'Login ID' : 'Registered (IST)']
  return (
    <div className="overflow-x-auto">
      {downloadError && <p role="alert" className="text-sm text-red-700">{downloadError}</p>}
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead className="border-b border-line text-slate-600"><tr>
          {labels.map((label) => <th scope="col" className="py-3 pr-5" key={label}>{label}</th>)}
          {section === 'invoices' && <th scope="col">Invoice</th>}
        </tr></thead>
        <tbody className="divide-y divide-line">{items.map((item) => {
          const cells = payments ? [
            item.plan ?? '—', currency(item.payment?.amount, item.payment?.currency), item.payment?.status ?? '—',
            item.payment?.paymentId ?? item.payment?.orderId ?? '—', date(item.payment?.paidAt),
          ] : section === 'businesses' ? [
            item.name, item.plan ?? '—', item.payment?.status ?? 'No order', date(item.createdAt),
          ] : [item.email, item.businessId, section === 'telecallers' ? item.loginId ?? '—' : date(item.createdAt)]
          return <tr key={item.payment?.orderId ?? item._id}>
            <th scope="row" className="py-3 pr-5 font-semibold">{payments || section === 'businesses' ? item.businessName ?? item.businessId : item.name}
              {(payments || section === 'businesses') && <span className="block text-xs font-normal text-slate-600">{item.businessId}</span>}
            </th>
            {cells.map((cell, index) => <td className="pr-5" key={index}>{cell}</td>)}
            {section === 'invoices' && <td>{item.payment?.paymentId && <button className={action}
              disabled={Boolean(downloading)} onClick={() => void download(item.payment!.paymentId!)}>
              {downloading === item.payment.paymentId ? 'Preparing PDF…' : 'Download PDF'}
            </button>}</td>}
          </tr>
        })}</tbody>
      </table>
    </div>
  )
}

function Health({ guard }: { guard: () => void }) {
  const { data, error, refresh } = usePlatformData(api.platformHealth, guard)
  if (!data) return <DataState error={error} refresh={refresh} />
  const mb = (value: number) => number.format(Math.round(value / 1048576)) + ' MB'
  const checks = [
    ['API process', 'Responding'],
    ['MongoDB', data.database === 'reachable' ? 'Reachable (' + data.databaseLatencyMs + ' ms)' : 'Unavailable'],
    ['API uptime', Math.floor(data.uptimeSeconds / 3600) + ' h ' + Math.floor(data.uptimeSeconds % 3600 / 60) + ' min'],
    ['Process memory', mb(data.memoryUsedBytes) + ' RSS'],
    ['Host memory', mb(data.systemMemoryBytes) + ' total'],
    ['Queued email', data.queues ? number.format(data.queues.emailPending) : 'Unavailable'],
    ['Email retries exhausted', data.queues ? number.format(data.queues.emailFailed) : 'Unavailable'],
    ['Push notifications due', data.queues ? number.format(data.queues.pushPending) : 'Unavailable'],
  ]
  const integrations = [
    ['Razorpay checkout', data.integrations.razorpay], ['Razorpay webhook', data.integrations.webhook],
    ['SMTP', data.integrations.smtp], ['Firebase', data.integrations.firebase],
  ] as const
  return <>
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-slate-600">Checked {date(data.checkedAt)} IST</p><Refresh onClick={refresh} /></div>
    <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{checks.map(([label, value]) => (
      <div className={panel} key={label}><dt className="text-sm font-semibold text-slate-600">{label}</dt><dd className="mt-1 font-display text-lg font-bold">{value}</dd></div>
    ))}</dl>
    <section className={panel}><h2 className="font-display text-lg font-bold">Integration configuration</h2>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2">{integrations.map(([name, configured]) => (
        <div className="flex justify-between gap-2 border-b border-line py-2 text-sm" key={name}><dt>{name}</dt><dd className="font-semibold">{configured ? 'Configured' : 'Not configured'}</dd></div>
      ))}</dl>
    </section>
  </>
}
