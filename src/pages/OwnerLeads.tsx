import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Download, Filter, Plus, Search, Upload, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import type { LeadInput, TelecallerSummary } from '../lib/api'

const panel = 'min-w-0 rounded-2xl border border-line bg-white p-5 shadow-sm'
const input = 'mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3'
const primary = 'inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue px-4 text-sm font-semibold text-white disabled:opacity-60'
const secondary = 'min-h-11 rounded-lg border border-line px-4 text-sm font-semibold disabled:opacity-50'
const failureText = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong. Try again.'

async function readWorkbook(file: File): Promise<LeadInput[]> {
  if (!/\.xlsx$/i.test(file.name) || file.size > 5 * 1024 * 1024) throw new Error('Choose an .xlsx file up to 5 MB.')
  const { readSheet } = await import('read-excel-file/browser')
  const [header, ...rows] = await readSheet(file, 1).catch(() => {
    throw new Error('Could not read the first worksheet. Check that the file is a valid .xlsx workbook.')
  })
  const headings = (header ?? []).map((value) => String(value ?? '').toLowerCase().replace(/[^a-z]/g, ''))
  const nameColumn = headings.findIndex((value) => ['name', 'fullname', 'leadname'].includes(value))
  const mobileColumn = headings.findIndex((value) => ['mobile', 'phone', 'mobilenumber', 'phonenumber'].includes(value))
  const emailColumn = headings.findIndex((value) => ['email', 'emailid', 'emailaddress'].includes(value))
  if ([nameColumn, mobileColumn, emailColumn].some((column) => column < 0)) {
    throw new Error('Add Name, Mobile and Email columns to the first row of the first worksheet.')
  }
  const leads = rows.flatMap((row, index) => {
    const value = (column: number) => String(row[column] ?? '').trim()
    const lead = { name: value(nameColumn), mobile: value(mobileColumn), email: value(emailColumn) }
    if (!lead.name && !lead.mobile && !lead.email) return []
    if (!lead.name || !lead.mobile || !lead.email) {
      throw new Error('Enter a name, mobile number and email on worksheet row ' + (index + 2) + '.')
    }
    return [lead]
  })
  if (!leads.length || leads.length > 200) throw new Error('Include 1 to 200 lead rows per workbook.')
  return leads
}

export function OwnerLeads() {
  const [result, setResult] = useState<Awaited<ReturnType<typeof api.listLeads>>>()
  const [page, setPage] = useState(1)
  const [refresh, setRefresh] = useState(0)
  const [loadError, setLoadError] = useState('')
  const [adding, setAdding] = useState<'individual' | 'excel'>()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [notice, setNotice] = useState('')
  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      api.listLeads(page, search, status).then((data) => { if (active) setResult(data) })
      .catch((failure: unknown) => { if (active) setLoadError(failureText(failure)) })
    }, 200)
    return () => { active = false; window.clearTimeout(timer) }
  }, [page, refresh, search, status])

  function navigatePage(next: number) {
    setLoadError('')
    setResult(undefined)
    setPage(next)
  }

  function exportPage() {
    if (!result?.leads.length) return
    const csvCell = (value: string) => {
      const safe = /^[\s]*[=+\-@]|^[\t\r]/.test(value) ? "'" + value : value
      return '"' + safe.replace(/"/g, '""') + '"'
    }
    const rows = [
      ['Name', 'Mobile', 'Email', 'Assigned to', 'Status', 'Follow-up'],
      ...result.leads.map((lead) => [
        lead.name, lead.mobile ?? '', lead.email ?? '', lead.telecallerName ?? '', lead.status, lead.followUpAt ?? '',
      ]),
    ]
    const url = URL.createObjectURL(new Blob([rows.map((row) => row.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'callops-leads-page-' + page + '.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const hasFilters = Boolean(search || status)
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="owner-section-title" className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Leads management</h1>
          <p className="mt-2 text-sm text-slate-600">Manage contacts, assignments and follow-ups.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={toolbarButton} onClick={exportPage} disabled={!result?.leads.length}><Download size={16} aria-hidden="true" /> Export page</button>
          <button type="button" disabled={Boolean(adding)} className={toolbarButton + ' border-teal text-teal'} onClick={() => { setNotice(''); setAdding('excel') }}><Upload size={16} aria-hidden="true" /> Bulk upload</button>
          <button type="button" disabled={Boolean(adding)} className={primary + ' rounded-full bg-teal px-5'} onClick={() => { setNotice(''); setAdding('individual') }}><Plus size={17} aria-hidden="true" /> Add lead</button>
        </div>
      </header>
      {adding && <AddLeadsForm key={adding} initialMode={adding} cancel={() => setAdding(undefined)} saved={(count) => {
        setAdding(undefined)
        setNotice(count + (count === 1 ? ' lead added and assigned.' : ' leads added and assigned.'))
        setSearch('')
        setStatus('')
        navigatePage(1)
        setRefresh((value) => value + 1)
      }} />}
      {notice && <p role="status" className="text-sm font-semibold text-teal">{notice}</p>}
      <section aria-labelledby="leads-list" className="overflow-hidden rounded-3xl border border-[#e4ded3] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e4ded3] p-5 sm:p-6">
          <div>
            <h3 id="leads-list" className="font-display text-xl font-bold">All leads</h3>
            {result && <p aria-live="polite" className="mt-1 text-sm text-slate-600">{result.total} {result.total === 1 ? 'lead' : 'leads'}{hasFilters ? ' matching filters' : ''}</p>}
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <label className="relative min-w-0 flex-1 sm:w-64">
              <span className="sr-only">Search leads by name, mobile or email</span>
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 text-slate-500" />
              <input type="search" className="min-h-11 w-full rounded-xl border border-line pl-9 pr-3 text-sm" placeholder="Search leads" maxLength={120} value={search}
                onChange={(event) => { setSearch(event.target.value); navigatePage(1) }} />
            </label>
            <label className="relative">
              <span className="sr-only">Filter by status</span>
              <Filter size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 text-slate-500" />
              <select className="min-h-11 rounded-xl border border-line bg-white pl-9 pr-3 text-sm font-semibold" value={status}
                onChange={(event) => { setStatus(event.target.value); navigatePage(1) }}>
                <option value="">All statuses</option><option value="pending">Pending</option><option value="converted">Converted</option>
              </select>
            </label>
          </div>
        </div>
        {loadError ? (
          <div role="alert" className="p-8 text-center"><p className="text-red-800">{loadError}</p><button type="button" className={secondary + ' mt-3'} onClick={() => { setLoadError(''); setRefresh((value) => value + 1) }}>Try again</button></div>
        ) : !result ? (
          <div role="status" aria-label="Loading leads" className="space-y-3 p-6">{[0, 1, 2].map((row) => <div key={row} className="h-14 rounded-xl bg-[#f7f4ee] motion-safe:animate-pulse" />)}</div>
        ) : result.leads.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <Users size={22} aria-hidden="true" className="text-teal" />
            <p className="mt-3 font-semibold">{hasFilters ? 'No leads match your filters' : 'No leads yet'}</p>
            {hasFilters ? <button type="button" className={toolbarButton + ' mt-4'} onClick={() => { setSearch(''); setStatus(''); navigatePage(1) }}>Clear filters</button>
              : !adding && <button type="button" className={toolbarButton + ' mt-4'} onClick={() => setAdding('individual')}>Add your first lead</button>}
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-[#f7f4ee] text-xs uppercase tracking-wide text-slate-600"><tr>
                  {['Lead', 'Email', 'Assigned to', 'Status', 'Follow-up'].map((label) => <th key={label} scope="col" className="px-5 py-4">{label}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[#e4ded3]">{result.leads.map((lead) => (
                  <tr key={lead._id} className="hover:bg-[#f7f4ee]/60">
                    <th scope="row" className="px-5 py-4 font-normal"><LeadIdentity lead={lead} /></th>
                    <td className="break-all px-5 py-4">{lead.email || '—'}</td>
                    <td className="px-5 py-4 font-semibold text-teal">{lead.telecallerName || '—'}</td>
                    <td className="px-5 py-4"><LeadStatus status={lead.status} /></td>
                    <td className="whitespace-nowrap px-5 py-4">{formatFollowUp(lead.followUpAt)}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <ul className="space-y-3 p-4 lg:hidden">{result.leads.map((lead) => (
              <li key={lead._id} className="rounded-2xl border border-[#e4ded3] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3"><LeadIdentity lead={lead} /><LeadStatus status={lead.status} /></div>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div><dt className="text-xs text-slate-600">Assigned to</dt><dd className="font-semibold text-teal">{lead.telecallerName || '—'}</dd></div>
                  <div><dt className="text-xs text-slate-600">Follow-up</dt><dd>{formatFollowUp(lead.followUpAt)}</dd></div>
                  <div className="col-span-2"><dt className="text-xs text-slate-600">Email</dt><dd className="break-all">{lead.email || '—'}</dd></div>
                </dl>
              </li>
            ))}</ul>
            <nav aria-label="Lead pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e4ded3] p-4 sm:px-6">
              <span className="text-sm text-slate-600">Showing {(page - 1) * result.pageSize + 1}–{(page - 1) * result.pageSize + result.leads.length} of {result.total}</span>
              {result.total > result.pageSize && <div className="flex flex-wrap items-center gap-2">
                <button type="button" className={toolbarButton} disabled={page === 1} onClick={() => navigatePage(page - 1)}>Previous</button>
                <span className="text-sm tabular-nums">{page} / {Math.ceil(result.total / result.pageSize)}</span>
                <button type="button" className={toolbarButton} disabled={page * result.pageSize >= result.total} onClick={() => navigatePage(page + 1)}>Next</button>
              </div>}
            </nav>
          </>
        )}
      </section>
    </div>
  )
}

const toolbarButton = 'inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold hover:border-teal disabled:opacity-50'
const dateFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
const formatFollowUp = (value?: string) => value ? dateFormat.format(new Date(value)) : '—'

function LeadIdentity({ lead }: { lead: { name: string; mobile?: string } }) {
  const initials = lead.name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase()
  return <div className="flex min-w-0 items-center gap-3">
    <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teal/10 text-sm font-bold text-teal">{initials || '?'}</span>
    <div><p className="break-words font-semibold">{lead.name}</p><p className="text-xs tabular-nums text-slate-600">{lead.mobile || '—'}</p></div>
  </div>
}

function LeadStatus({ status }: { status: string }) {
  return <span className={'inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ' +
    (status === 'converted' ? 'bg-teal/10 text-teal' : 'bg-amber-50 text-amber-900')}>{status}</span>
}

function AddLeadsForm({ cancel, saved, initialMode }: { cancel: () => void; saved: (count: number) => void; initialMode: 'individual' | 'excel' }) {
  const [mode, setMode] = useState<'individual' | 'excel'>(initialMode)
  const [assignment, setAssignment] = useState<'equal' | 'single' | ''>('')
  const [callers, setCallers] = useState<TelecallerSummary[]>()
  const [callerError, setCallerError] = useState('')
  const [imported, setImported] = useState<LeadInput[]>([])
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    api.listTelecallers().then((data) => { if (active) setCallers(data) })
      .catch((failure: unknown) => { if (active) setCallerError(failureText(failure)) })
    return () => { active = false }
  }, [])

  async function upload(file?: File) {
    setImported([])
    setError('')
    if (!file) return
    setReading(true)
    try { setImported(await readWorkbook(file)) }
    catch (failure) { setError(failureText(failure)) }
    finally { setReading(false) }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!assignment || !callers?.length || saving || reading) return
    const form = new FormData(event.currentTarget)
    const leads = mode === 'excel' ? imported : [{
      name: String(form.get('name')), mobile: String(form.get('mobile')), email: String(form.get('email')),
    }]
    if (!leads.length) return
    setSaving(true)
    setError('')
    try {
      const result = await api.addLeads(leads, assignment === 'single'
        ? { assignment, telecallerId: String(form.get('telecallerId')) } : { assignment })
      saved(result.created)
    } catch (failure) {
      setError(failureText(failure))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className={panel + ' space-y-4'}>
      <fieldset disabled={saving || reading} className="space-y-4">
        <legend className="font-display text-lg font-bold">Add leads</legend>
        <label className="block max-w-xs text-sm font-semibold">Entry method
          <select className={input} value={mode} onChange={(event) => {
            setMode(event.target.value === 'excel' ? 'excel' : 'individual')
            setImported([])
            setError('')
          }}><option value="individual">Individual lead</option><option value="excel">Upload Excel</option></select>
        </label>
        {mode === 'individual' ? (
          <div className="grid gap-3 lg:grid-cols-3">
            <label className="text-sm font-semibold">Lead name<input className={input} name="name" maxLength={120} required /></label>
            <label className="text-sm font-semibold">Mobile number<input className={input} name="mobile" type="tel" maxLength={24} required /></label>
            <label className="text-sm font-semibold">Email<input className={input} name="email" type="email" maxLength={254} required /></label>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-semibold">Excel workbook<input className="mt-2 block w-full text-sm" type="file" accept=".xlsx" onChange={(event) => { void upload(event.target.files?.[0]) }} /></label>
            <p className="mt-2 text-sm text-slate-600">Use Name, Mobile and Email as column headers on the first sheet. All three are required for each lead. Up to 200 leads per file.</p>
            {reading && <p role="status" className="mt-2 text-sm">Reading workbook…</p>}
            {imported.length > 0 && <p role="status" className="mt-2 text-sm font-semibold">{imported.length} leads ready to assign</p>}
          </div>
        )}
        <label className="block max-w-md text-sm font-semibold">Assignment method
          <select className={input} value={assignment} required onChange={(event) => {
            const value = event.target.value
            setAssignment(value === 'equal' || value === 'single' ? value : '')
          }}>
            <option value="">Choose an assignment method</option>
            <option value="equal">Distribute equally across telecallers</option>
            <option value="single">Assign to one telecaller</option>
          </select>
        </label>
        {assignment === 'single' && <label className="block max-w-md text-sm font-semibold">Telecaller
          <select className={input} name="telecallerId" defaultValue="" required><option value="">Select a telecaller</option>
            {callers?.map((caller) => <option key={caller._id} value={caller._id}>{caller.name} ({caller.email})</option>)}
          </select>
        </label>}
        {assignment === 'equal' && <p className="text-sm text-slate-600">Leads are assigned one at a time across the team, starting with the telecaller with the fewest pending leads.</p>}
      </fieldset>
      {callers?.length === 0 && <p className="text-sm">Add a <Link to="?section=telecallers" className="font-semibold text-blue underline">telecaller</Link> before assigning leads.</p>}
      {(error || callerError) && <p role="alert" className="text-sm text-red-800">{error || callerError}</p>}
      <div className="flex flex-wrap gap-3">
        <button className={primary} disabled={saving || reading || !assignment || !callers?.length || (mode === 'excel' && !imported.length)}>{saving ? 'Saving' : 'Save and assign'}</button>
        <button type="button" className={secondary} disabled={saving} onClick={cancel}>Cancel</button>
      </div>
    </form>
  )
}
