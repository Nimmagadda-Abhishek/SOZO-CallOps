import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { billing as pricing, plans } from '../config/site'
import { api } from '../lib/api'
import type { CheckoutOrder, Invoice, OwnerWorkspace, PaymentProof } from '../lib/api'
import { downloadInvoice, invoiceMoney } from '../lib/invoice'
import { loadCheckout } from '../lib/razorpay'

const input = 'mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm'
const button = 'rounded-lg bg-blue px-4 py-2 text-sm font-semibold text-white disabled:opacity-50'
const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' })

export function OwnerBilling({ workspace, onWorkspace }: { workspace: OwnerWorkspace; onWorkspace: (value: OwnerWorkspace) => void }) {
  const [plan, setPlan] = useState(workspace.plan)
  const [billing, setBilling] = useState(workspace.billing)
  const [address, setAddress] = useState('')
  const [payments, setPayments] = useState<Invoice[]>()
  const [historyError, setHistoryError] = useState('')
  const [version, refresh] = useState(0)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)
  const [proof, setProof] = useState<PaymentProof>()
  const [downloading, setDownloading] = useState('')
  const order = useRef<{ form: string; value: CheckoutOrder }>()

  useEffect(() => {
    let active = true
    api.ownerPayments().then((data) => {
      if (!active) return
      setPayments(data.payments)
      setAddress((current) => current || data.billingAddress || '')
      setHistoryError('')
    }).catch((failure: Error) => { if (active) setHistoryError(failure.message) })
    return () => { active = false }
  }, [version])

  async function verify(payment: PaymentProof) {
    setProof(payment)
    setBusy(true)
    setError('')
    try {
      onWorkspace(await api.verifySubscription(payment))
      setProof(undefined)
      order.current = undefined
      setSuccess('Payment confirmed. Your plan and payment history have been updated.')
      refresh((n) => n + 1)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not confirm payment.')
    } finally {
      setBusy(false)
    }
  }

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || proof) return
    setError('')
    setSuccess('')
    setBusy(true)
    try {
      const Checkout = await loadCheckout()
      const details = { plan, billing, billingAddress: address }
      const form = JSON.stringify(details)
      if (order.current?.form !== form) order.current = { form, value: await api.subscriptionOrder(details) }
      const { key, amount, currency, orderId } = order.current.value
      new Checkout({
        key, amount, currency, order_id: orderId, name: 'SOZO CallOps',
        prefill: { name: workspace.name, email: workspace.email, contact: workspace.mobile ?? '' },
        handler: (payment) => { void verify(payment) },
        modal: { ondismiss: () => setBusy(false) },
      }).open()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not open checkout.')
      setBusy(false)
    }
  }

  async function download(id: string) {
    setDownloading(id)
    setHistoryError('')
    try {
      await downloadInvoice(await api.ownerInvoice(id))
    } catch (failure) {
      setHistoryError(failure instanceof Error ? failure.message : 'Could not download the invoice.')
    } finally {
      setDownloading('')
    }
  }

  const matchingPlan = plans.find(({ name }) => name === plan)
  const monthly = matchingPlan?.monthly
  const subtotal = monthly && (billing === 'annual' ? Math.round(monthly * 12 * (1 - pricing.annualDiscount)) : monthly)

  return (
    <>
      <form onSubmit={checkout} className="mt-7 space-y-4 border-t border-line pt-6">
        <h3 className="font-display text-lg font-bold">Change or renew plan</h3>
        <p className="text-sm text-slate-600">The paid plan starts immediately and replaces your current billing period. Checkout shows the final total.</p>
        <fieldset disabled={busy || Boolean(proof)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">Plan
              <select className={input} value={plan} onChange={(event) => setPlan(event.target.value)}>
                {plans.filter(({ monthly }) => monthly !== null).map(({ name }) => <option key={name}>{name}</option>)}
              </select>
            </label>
            <label className="text-sm font-semibold">Billing period
              <select className={input} value={billing} onChange={(event) => setBilling(event.target.value)}>
                <option value="monthly">Monthly</option><option value="annual">Annual</option>
              </select>
            </label>
          </div>
          {subtotal && <p className="text-sm">{invoiceMoney(subtotal * 100)} before tax · {matchingPlan?.telecallers} · {matchingPlan?.leads}</p>}
          <label className="block text-sm font-semibold">Full billing address
            <textarea required minLength={8} maxLength={350} rows={3} autoComplete="street-address"
              placeholder="Street, city, state, postal code, country" className={input}
              value={address} onChange={(event) => setAddress(event.target.value)} />
          </label>
        </fieldset>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {success && <p role="status" className="text-sm text-teal">{success}</p>}
        {proof ? <button className={button} type="button" disabled={busy} onClick={() => void verify(proof)}>{busy ? 'Confirming payment…' : 'Check payment again'}</button>
          : <button className={button} disabled={busy}>{busy ? 'Opening checkout…' : 'Continue to payment'}</button>}
      </form>
      <section className="mt-7 border-t border-line pt-6">
        <h3 className="font-display text-lg font-bold">Payment history</h3>
        {historyError && <p role="alert" className="mt-2 text-sm text-red-700">{historyError}</p>}
        {!payments && !historyError && <p role="status" className="mt-2 text-sm">Loading payments…</p>}
        {payments?.length === 0 && <p className="mt-2 text-sm">No confirmed payments yet.</p>}
        <ul className="mt-3 divide-y divide-line">
          {payments?.map((payment) => (
            <li key={payment.paymentId} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-semibold">{payment.plan} · {payment.billing} · {invoiceMoney(payment.amount, payment.currency)}</p>
                <p className="text-slate-600">{payment.paidAt ? date.format(new Date(payment.paidAt)) + ' · ' : ''}{payment.invoiceNumber}</p>
              </div>
              <button type="button" disabled={Boolean(downloading)} className={button}
                onClick={() => void download(payment.paymentId)}>
                {downloading === payment.paymentId ? 'Preparing PDF…' : payment.billingAddress ? 'Download invoice' : 'Download receipt'}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
