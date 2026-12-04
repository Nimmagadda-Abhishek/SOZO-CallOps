import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { api } from '../lib/api'
import type { InvoiceProfile } from '../lib/api'

const blank: InvoiceProfile = { companyName: '', email: '', address: '', taxId: '', note: '', logo: '', signature: '' }
const input = 'mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2'

export function InvoiceSettings() {
  const [details, setDetails] = useState(blank)
  const [loading, setLoading] = useState(true)
  const [ready, setReady] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    let active = true
    api.invoiceProfile().then((profile) => {
      if (!active) return
      setDetails({ ...blank, ...profile })
      setReady(true)
    }).catch((failure: Error) => { if (active) setError(failure.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  function update(key: keyof InvoiceProfile, value: string) {
    setSaved(false)
    setDetails((current) => ({ ...current, [key]: value }))
  }

  function chooseImage(key: 'logo' | 'signature', event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setError('')
    if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 250 * 1024) {
      setError('Choose a PNG or JPEG of up to 250 KB.')
      event.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => update(key, String(reader.result))
    reader.onerror = () => setError('Could not read that image.')
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSaved(false)
    try {
      setDetails(await api.saveInvoiceProfile(details))
      setSaved(true)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not save invoice details.')
    } finally {
      setSaving(false)
    }
  }

  return <form onSubmit={save} className="rounded-2xl border border-line bg-white p-5 sm:p-6">
    <p className="text-sm text-slate-600">These details appear on invoices for new checkouts.</p>
    {loading && <p role="status" className="mt-3 text-sm">Loading invoice details…</p>}
    <fieldset disabled={!ready || saving} className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
      <label>Legal company name<input className={input} required maxLength={120} value={details.companyName} onChange={(e) => update('companyName', e.target.value)} /></label>
      <label>Billing email<input className={input} required type="email" maxLength={254} value={details.email} onChange={(e) => update('email', e.target.value)} /></label>
      <label>Company address<textarea className={input} required minLength={8} maxLength={350} rows={3} value={details.address} onChange={(e) => update('address', e.target.value)} /></label>
      <label>Tax registration ID<input className={input} maxLength={40} value={details.taxId} onChange={(e) => update('taxId', e.target.value)} /></label>
      <label className="sm:col-span-2">Invoice note<input className={input} maxLength={240} value={details.note} onChange={(e) => update('note', e.target.value)} /></label>
      {(['logo', 'signature'] as const).map((key) => <div key={key}>
        <label className="block capitalize">{key}<input type="file" accept="image/png,image/jpeg" className={input} onChange={(e) => chooseImage(key, e)} /></label>
        {details[key] && <div className="mt-2 flex items-center gap-3">
          <img src={details[key]} alt={key} className="max-h-16 max-w-40 object-contain" />
          <button type="button" className="text-blue underline" onClick={() => update(key, '')}>Remove {key}</button>
        </div>}
      </div>)}
    </fieldset>
    {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    {saved && <p role="status" className="mt-3 text-sm text-teal">Invoice settings saved.</p>}
    <button disabled={!ready || saving} className="mt-5 rounded-lg bg-blue px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
      {saving ? 'Saving…' : 'Save invoice settings'}
    </button>
  </form>
}
