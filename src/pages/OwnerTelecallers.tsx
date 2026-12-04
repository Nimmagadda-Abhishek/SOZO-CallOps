import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ChevronRight, Download, Filter, Plus, Search } from 'lucide-react'
import { api } from '../lib/api'
import type { AssignedLead, Telecaller, TelecallerCounts, TelecallerInvite, TelecallerSummary } from '../lib/api'
import { OwnerTelecallerAnalytics } from './OwnerTelecallerAnalytics'
import { plans } from '../config/site'

const directory = '?section=telecallers'
const panel = 'rounded-2xl border border-line bg-white p-5 shadow-sm'
const input = 'mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3'
const primary = 'inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue px-4 text-sm font-semibold text-white hover:bg-navy disabled:opacity-60'
const secondary = 'min-h-11 rounded-lg border border-line px-4 text-sm font-semibold'
const labels = { assigned: 'Assigned leads', converted: 'Converted leads', pending: 'Pending leads', followUps: 'Follow-ups' } as const
const keys = Object.keys(labels) as (keyof TelecallerCounts)[]
const formatDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
const errorText = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong. Try again.'

export function OwnerTelecallers({ plan }: { plan: string }) {
  const [params] = useSearchParams()
  const id = params.get('caller')
  return id ? <CallerDetail key={id} id={id} /> : <CallerDirectory plan={plan} />
}

function CallerDirectory({ plan }: { plan: string }) {
  const [search, setSearch] = useState('')
  const [access, setAccess] = useState('all')
  const dialog = useRef<HTMLDialogElement>(null)
  const [callers, setCallers] = useState<TelecallerSummary[]>()
  const [loadError, setLoadError] = useState('')
  const [adding, setAdding] = useState(false)
  const [credentials, setCredentials] = useState<{ loginId: string; password: string; email: string; invite: TelecallerInvite }>()
  const [copyStatus, setCopyStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api.listTelecallers().then((data) => { if (active) setCallers(data) })
      .catch((failure: unknown) => { if (active) setLoadError(errorText(failure)) })
    return () => { active = false }
  }, [])

  const signInUrl = credentials?.invite.signInUrl ?? new URL('/telecaller/login', window.location.origin).href
  const inviteLink = credentials?.invite.appUrl ?? signInUrl
  const invitation = credentials && [
    'Your SOZO CallOps telecaller account',
    'Telecaller ID: ' + credentials.loginId,
    'Email: ' + credentials.email,
    'Initial password: ' + credentials.password,
    ...(credentials.invite.appUrl ? ['Telecaller app: ' + credentials.invite.appUrl] : []),
    'Web sign-in: ' + signInUrl,
  ].join('\n')

  async function copyInvite(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopyStatus(label + ' copied.')
    } catch {
      setCopyStatus('Could not copy automatically. Select and copy the text below.')
    }
  }

  const modalOpen = adding || Boolean(credentials)

  useEffect(() => {
    const element = dialog.current
    if (modalOpen && element && !element.open) element.showModal()
    if (!modalOpen && element?.open) element.close()
  }, [modalOpen])

  const term = search.trim().toLowerCase()
  const limit = plans.find((option) => option.name === plan)?.telecallerLimit
  const remaining = callers && limit !== undefined ? Math.max(0, limit - callers.length) : undefined
  const visible = callers?.filter((caller) => {
    const matchesSearch = [caller.loginId, caller.name, caller.email, caller.mobile]
      .some((value) => value?.toLowerCase().includes(term))
    return matchesSearch && (access === 'all' || Boolean(caller.loginId) === (access === 'enabled'))
  }) ?? []

  function exportTelecallers() {
    const cell = (value: string) => '"' + (/^\s*[=+\-@]|^[\t\r]/.test(value) ? "'" + value : value).replace(/"/g, '""') + '"'
    const rows = [
      ['Telecaller ID', 'Name', 'Email', 'Mobile', 'Login access', ...keys.map((key) => labels[key])],
      ...visible.map((caller) => [
        caller.loginId ?? '', caller.name, caller.email, caller.mobile ?? '',
        caller.loginId ? 'Enabled' : 'Not set up', ...keys.map((key) => String(caller.counts[key])),
      ]),
    ]
    const url = URL.createObjectURL(new Blob([rows.map((row) => row.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'callops-telecallers.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setSaving(true)
    setError('')
    try {
      const { password, invite, ...caller } = await api.addTelecaller({
        name: String(form.get('name')), email: String(form.get('email')), mobile: String(form.get('mobile')),
      })
      setCredentials({ loginId: caller.loginId, email: caller.email, password, invite })
      setCopyStatus('')
      setCallers((previous) => [...(previous ?? []), caller].sort((a, b) => a.name.localeCompare(b.name)))
      setAdding(false)
    } catch (failure) {
      setError(errorText(failure))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <header>
        <h1 id="owner-section-title" className="font-display text-3xl font-bold tracking-tight">Telecallers Team</h1>
        <p className="mt-1 text-sm text-slate-600">Manage your team and track lead assignments and follow-ups.</p>
      </header>
      {callers && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm">
          <p><strong>{plan} plan</strong> <span className="ml-1 text-slate-600">{callers.length}{limit !== undefined ? ' of ' + limit : ''} telecallers added</span></p>
          <span className="font-semibold text-teal">{remaining === undefined ? 'Custom allowance' : remaining + (remaining === 1 ? ' plan slot left' : ' plan slots left')}</span>
        </div>
      )}
      <div className="flex flex-col gap-3 rounded-xl border border-line bg-white p-3 shadow-sm xl:flex-row xl:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search telecallers</span>
          <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 text-slate-500" />
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search telecallers..." className="min-h-11 w-full rounded-lg border border-line bg-mist pl-10 pr-3 text-sm" />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative">
            <span className="sr-only">Filter by login access</span>
            <Filter size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 text-slate-600" />
            <select value={access} onChange={(event) => setAccess(event.target.value)} className="min-h-11 rounded-lg border border-line bg-white pl-9 pr-3 text-sm font-semibold">
              <option value="all">All login statuses</option>
              <option value="enabled">Login enabled</option>
              <option value="unconfigured">Login not set up</option>
            </select>
          </label>
          <button type="button" className={secondary + ' inline-flex items-center gap-2 disabled:opacity-50'} disabled={!visible.length} onClick={exportTelecallers}><Download size={16} aria-hidden="true" /> Export</button>
          <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60" disabled={modalOpen || !callers} onClick={() => setAdding(true)}><Plus size={17} aria-hidden="true" /> Add telecaller</button>
        </div>
      </div>
      <dialog ref={dialog} aria-label={credentials ? 'Telecaller credentials' : 'Add telecaller'}
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl p-0 text-navy shadow-xl backdrop:bg-navy/50"
        onCancel={(event) => {
          event.preventDefault()
          if (!saving && !credentials) { setAdding(false); setError('') }
        }}>
      {adding && (
        <form className={panel + ' grid gap-4 sm:grid-cols-2'} onSubmit={submit}>
          <h2 className="font-display text-lg font-bold sm:col-span-2">Add telecaller</h2>
          <label className="text-sm font-semibold">Full name<input className={input} name="name" autoComplete="name" maxLength={100} required /></label>
          <label className="text-sm font-semibold">Email address<input className={input} name="email" type="email" autoComplete="email" maxLength={254} required /></label>
          <label className="text-sm font-semibold">Mobile number<input className={input} name="mobile" type="tel" autoComplete="tel" maxLength={24} required /></label>
          {error && <p role="alert" className="text-sm text-red-800 sm:col-span-2">{error}</p>}
          <div className="flex gap-3 sm:col-span-2">
            <button className={primary} disabled={saving}>{saving ? 'Saving' : 'Save telecaller'}</button>
            <button type="button" className={secondary} disabled={saving} onClick={() => { setAdding(false); setError('') }}>Cancel</button>
          </div>
        </form>
      )}
      {credentials && (
        <section className={panel + ' space-y-3'} aria-labelledby="telecaller-created">
          <h2 id="telecaller-created" className="font-display text-lg font-bold">Telecaller created</h2>
          <p className="text-sm text-slate-600">{credentials.invite.emailQueued ? 'Invitation email queued for ' + credentials.email + '.' : 'The invitation email could not be queued. Share the login details directly.'}</p>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="font-semibold">Telecaller ID</dt><dd className="break-all font-mono">{credentials.loginId}</dd></div>
            <div><dt className="font-semibold">Initial password</dt><dd className="break-all font-mono">{credentials.password}</dd></div>
          </dl>
          <label className="block text-sm font-semibold">{credentials.invite.appUrl ? 'App link' : 'Web sign-in link'}
            <input readOnly value={inviteLink} onFocus={(event) => event.currentTarget.select()} className={input + ' font-normal'} />
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={secondary} onClick={() => void copyInvite(inviteLink, 'Link')}>Copy link</button>
            <button type="button" className={primary} onClick={() => void copyInvite(invitation ?? '', 'Invitation')}>Copy login details</button>
            <button type="button" className={secondary} onClick={() => setCredentials(undefined)}>Done</button>
          </div>
          {copyStatus && <p role="status" className="text-sm text-slate-600">{copyStatus}</p>}
          {copyStatus.startsWith('Could not') && <textarea aria-label="Invitation text" readOnly rows={5} value={invitation} className={input} />}
        </section>
      )}
      </dialog>
      {loadError ? <p role="alert" className="text-red-800">{loadError}</p> : !callers ? <p role="status">Loading telecallers.</p> : (
        <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="border-b border-line bg-mist text-xs uppercase tracking-wide text-slate-600"><tr>
                {['TC ID', 'Name', 'Contact', 'Login status', ...keys.map((key) => labels[key]), 'Actions'].map((label) => (
                  <th scope="col" key={label} className="px-4 py-3 last:text-right">{label}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-line">
                {visible.length === 0 && <tr><td colSpan={9} className="px-5 py-10 text-center text-slate-600">{callers.length ? 'No telecallers match your filters.' : 'Add your first telecaller to start tracking leads.'}</td></tr>}
                {visible.map((caller) => {
                  const href = directory + '&caller=' + caller._id
                  return <tr key={caller._id} className="hover:bg-mist">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-indigo-700">{caller.loginId || '—'}</td>
                    <th scope="row" className="px-4 py-3 font-normal">
                      <Link to={href} className="flex items-center gap-2.5 font-semibold hover:underline">
                        <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-indigo-100 text-indigo-700">{caller.name.charAt(0).toUpperCase()}</span>
                        {caller.name}
                      </Link>
                    </th>
                    <td className="px-4 py-3"><p>{caller.email}</p><p className="mt-0.5 text-xs text-slate-600">{caller.mobile || '—'}</p></td>
                    <td className="px-4 py-3"><span className={'rounded-full px-2.5 py-1 text-xs font-semibold ' + (caller.loginId ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-700')}>{caller.loginId ? 'Enabled' : 'Not set up'}</span></td>
                    {keys.map((key) => <td key={key} className="px-4 py-3 tabular-nums">{caller.counts[key]}</td>)}
                    <td className="px-4 py-3 text-right"><Link to={href} className="inline-flex min-h-11 items-center gap-1 font-semibold text-blue" aria-label={'View overview for ' + caller.name}>Overview <ChevronRight size={16} aria-hidden="true" /></Link></td>
                  </tr>
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function CallerDetail({ id }: { id: string }) {
  const [caller, setCaller] = useState<Telecaller & { leads: AssignedLead[] }>()
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<AssignedLead['status']>('pending')

  useEffect(() => {
    let active = true
    api.getTelecaller(id).then((data) => { if (active) setCaller(data) })
      .catch((failure: unknown) => { if (active) setLoadError(errorText(failure)) })
    return () => { active = false }
  }, [id])

  async function assignLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const date = fields.get('followUpAt')
    setSaving(true)
    setError('')
    try {
      const lead = await api.addAssignedLead(id, {
        name: String(fields.get('name')), mobile: String(fields.get('mobile')), email: String(fields.get('email')), status,
        followUpAt: date ? new Date(String(date)).toISOString() : undefined,
      })
      setCaller((previous) => previous && { ...previous, leads: [lead, ...previous.leads] })
      form.reset()
      setStatus('pending')
    } catch (failure) {
      setError(errorText(failure))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <h1 id="owner-section-title" className="font-display text-3xl font-bold tracking-tight">Telecaller overview</h1>
      <Link to={directory} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue hover:underline"><ArrowLeft size={16} aria-hidden="true" /> All telecallers</Link>
      {loadError ? <p role="alert" className="text-red-800">{loadError}</p> : !caller ? <p role="status">Loading overview…</p> : (() => {
        const pending = caller.leads.filter((lead) => lead.status === 'pending')
        const counts = { assigned: caller.leads.length, converted: caller.leads.length - pending.length, pending: pending.length, followUps: pending.filter((lead) => lead.followUpAt && !lead.followUpDone).length }
        return (
          <>
            <section className={panel}>
              <h2 className="font-display text-xl font-bold">{caller.name}</h2>
              <p className="break-all text-sm text-slate-600">{caller.email}</p>
              {caller.mobile && <p className="text-sm text-slate-600">{caller.mobile}</p>}
              {caller.loginId && <p className="break-all font-mono text-xs text-slate-600">{caller.loginId}</p>}
              <p className="mt-1 text-xs text-slate-600">Added {formatDate.format(new Date(caller.createdAt))}</p>
            </section>
            <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              {keys.map((key) => <div key={key} className={panel}><dt className="text-sm font-semibold text-slate-600">{labels[key]}</dt><dd className="mt-2 text-2xl font-bold tabular-nums">{counts[key]}</dd></div>)}
            </dl>
            <OwnerTelecallerAnalytics id={id} />
            <section className={panel + ' overflow-x-auto'}>
              <h3 className="font-display text-lg font-bold">Assigned leads and follow-ups</h3>
              {caller.leads.length === 0 ? <p className="mt-2 text-sm text-slate-600">No assigned leads yet.</p> : (
                <table className="mt-3 w-full whitespace-nowrap text-left text-sm">
                  <thead className="border-b border-line text-slate-600"><tr><th scope="col" className="py-2 pr-5">Lead</th><th scope="col" className="pr-5">Status</th><th scope="col">Follow-up</th></tr></thead>
                  <tbody className="divide-y divide-line">{caller.leads.map((lead) => (
                    <tr key={lead._id}><td className="py-3 pr-5 font-medium">{lead.name}</td><td className="pr-5 capitalize">{lead.status}</td>
                      <td>{lead.status === 'pending' && lead.followUpAt ? formatDate.format(new Date(lead.followUpAt)) : '—'}</td></tr>
                  ))}</tbody>
                </table>
              )}
            </section>
            <form onSubmit={assignLead} className={panel + ' space-y-4'}>
              <h3 className="font-display text-lg font-bold">Record an assigned lead</h3>
              <div className="grid gap-3 lg:grid-cols-3">
                <label className="text-sm font-semibold">Lead name<input name="name" className={input} required maxLength={120} /></label>
                <label className="text-sm font-semibold">Mobile number<input name="mobile" type="tel" className={input} required maxLength={24} /></label>
                <label className="text-sm font-semibold">Email<input name="email" type="email" className={input} required maxLength={254} /></label>
                <label className="text-sm font-semibold">Status<select className={input} value={status} onChange={(event) => setStatus(event.target.value === 'converted' ? 'converted' : 'pending')}>
                  <option value="pending">Pending</option><option value="converted">Converted</option>
                </select></label>
                {status === 'pending' && <label className="text-sm font-semibold">Follow-up (optional)<input name="followUpAt" type="datetime-local" className={input} /></label>}
              </div>
              {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
              <button className={primary} disabled={saving}>{saving ? 'Saving' : 'Save lead'}</button>
            </form>
          </>
        )
      })()}
    </div>
  )
}
