import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'

const panel = 'mx-auto rounded-2xl border border-line bg-white p-6 shadow-sm'
const field = 'mt-2 block min-h-11 w-full rounded-lg border border-slate-300 px-3'
const button = 'min-h-11 rounded-lg bg-blue px-4 text-sm font-semibold text-white hover:bg-navy disabled:opacity-60'
const formatDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
const message = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong.'

export function TelecallerLoginPage() {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      await api.telecallerLogin({ identifier: String(form.get('identifier')), password: String(form.get('password')) })
      navigate('/telecaller/dashboard', { replace: true })
    } catch (failure) {
      setError(message(failure))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-screen workspace-surface px-4 py-12">
      <form onSubmit={signIn} className={panel + ' max-w-md space-y-4'}>
        <h1 className="font-display text-2xl font-bold">Telecaller sign-in</h1>
        <label className="block text-sm font-semibold">Telecaller ID or email<input className={field} name="identifier" autoComplete="username" maxLength={254} required /></label>
        <label className="block text-sm font-semibold">Password<input className={field} name="password" type="password" autoComplete="current-password" maxLength={128} required /></label>
        {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
        <button className={button} disabled={busy}>{busy ? 'Signing in' : 'Sign in'}</button>
        <Link to="/owner/login" className="ml-4 text-sm font-semibold text-blue">Owner sign-in</Link>
      </form>
    </main>
  )
}

export function TelecallerDashboardPage() {
  const navigate = useNavigate()
  const [workspace, setWorkspace] = useState<Awaited<ReturnType<typeof api.telecallerWorkspace>>>()
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    api.telecallerWorkspace().then((data) => { if (active) setWorkspace(data) })
      .catch((failure: unknown) => { if (active) setError(message(failure)) })
    return () => { active = false }
  }, [])

  async function signOut() {
    try {
      await api.telecallerLogout()
      navigate('/telecaller/login', { replace: true })
    } catch (failure) {
      setError(message(failure))
    }
  }

  return (
    <main className="min-h-screen workspace-surface px-4 py-10">
      <div className={panel + ' max-w-4xl'}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-bold">{workspace ? workspace.name : 'Telecaller workspace'}</h1>
          {workspace && <button type="button" className={button} onClick={() => void signOut()}>Log out</button>}
        </div>
        {error && <p role="alert" className="mt-4 text-sm text-red-800">{error}</p>}
        {!workspace ? (
          error ? <Link to="/telecaller/login" className="mt-2 inline-block font-semibold text-blue">Go to sign-in</Link> : <p role="status" className="mt-4">Loading workspace…</p>
        ) : (
          <section className="mt-5">
            <p className="break-all text-sm text-slate-600">{workspace.loginId} · {workspace.businessId}</p>
            <h2 className="mt-4 font-display text-lg font-bold">Assigned leads</h2>
            {workspace.leads.length === 0 ? <p className="mt-2 text-sm text-slate-600">You have no assigned leads yet.</p> : (
              <div className="mt-2 overflow-x-auto">
                <table className="w-full whitespace-nowrap text-left text-sm">
                  <thead className="border-b border-line"><tr><th scope="col" className="py-2 pr-4">Lead</th><th scope="col" className="pr-4">Status</th><th scope="col" className="pr-4">Follow-up</th><th scope="col">Log call</th></tr></thead>
                  <tbody className="divide-y divide-line">{workspace.leads.map((lead) => (
                    <tr key={lead._id}><td className="py-2 pr-4">
                      <div className="font-medium">{lead.name}</div>
                      {lead.mobile && <a className="block text-xs text-blue" href={'tel:' + lead.mobile}>{lead.mobile}</a>}
                      {lead.email && <a className="block text-xs text-blue" href={'mailto:' + lead.email}>{lead.email}</a>}
                    </td><td className="pr-4 capitalize">{lead.status}</td><td className="pr-4">{lead.followUpAt ? formatDate.format(new Date(lead.followUpAt)) : '-'}</td><td className="py-2"><CallOutcomeForm id={lead._id} name={lead.name} /></td></tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  )
}

function CallOutcomeForm({ id, name }: { id: string; name: string }) {
  const [outcome, setOutcome] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !outcome) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await api.logTelecallerCall(id, outcome)
      setOutcome('')
      setNotice('Call logged.')
    } catch (failure) {
      setError(message(failure))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="flex items-center gap-2">
        <select aria-label={'Call outcome for ' + name} className="min-h-11 rounded-lg border border-line bg-white px-2" value={outcome} onChange={(event) => setOutcome(event.target.value)} disabled={busy} required>
          <option value="">Choose outcome</option>
          <option value="interested">Interested</option>
          <option value="not-interested">Not interested</option>
          <option value="call-again">Call again</option>
        </select>
        <button className={button} disabled={busy || !outcome}>{busy ? 'Saving' : 'Log call'}</button>
      </div>
      {error && <p role="alert" className="mt-1 text-xs text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-1 text-xs text-teal">{notice}</p>}
    </form>
  )
}
