import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, CircleCheck, Loader2 } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { billing, plans } from '../config/site'
import { loadCheckout } from '../lib/razorpay'
import { api } from '../lib/api'
import type { CheckoutOrder, OwnerCredentials, PaymentProof } from '../lib/api'
import { Footer } from '../components/Footer'
import { Navbar } from '../components/Navbar'

const signupPlans = plans.filter((plan) => plan.monthly !== null)
const steps = [
  { label: 'Contact details', detail: 'Your name, mobile and work email' },
  { label: 'Business details', detail: 'The company this workspace is for' },
  { label: 'Billing address', detail: 'Enter the address to include on your invoice' },
  { label: 'Choose a plan', detail: 'Pick a plan and billing period' },
]
const formatPrice = (value: number) => `${billing.currency}${Math.round(value).toLocaleString('en-IN')}`

const inputClass =
  'mt-2 block h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base font-normal text-navy placeholder:text-slate-400 transition-[border-color,box-shadow] duration-200 hover:border-slate-400 focus:border-blue focus:outline-none focus:ring-4 focus:ring-blue/15 disabled:bg-mist disabled:text-slate-500'

const stepVariants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 32 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -32 }),
}

export function SignupPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const requestedPlan = params.get('plan')
  const [plan, setPlan] = useState(() => signupPlans.find(({ name }) => name.toLowerCase() === requestedPlan)?.name ?? '')
  const [period, setPeriod] = useState(params.get('billing') === 'annual' ? 'annual' : 'monthly')
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(1)
  const [contact, setContact] = useState({ name: '', mobile: '', email: '', businessName: '' })
  const [billingAddress, setBillingAddress] = useState('')
  const [status, setStatus] = useState<'idle' | 'saving' | 'verifying' | 'saved'>('idle')
  const [credentials, setCredentials] = useState<OwnerCredentials>()
  const [openingDashboard, setOpeningDashboard] = useState(false)
  const [error, setError] = useState('')
  const [proof, setProof] = useState<PaymentProof>()
  const currentOrder = useRef<{ form: string; order: CheckoutOrder }>()
  const heading = useRef<HTMLHeadingElement>(null)
  const stepHeading = useRef<HTMLHeadingElement>(null)
  const focusStep = useRef(false)
  const confirmation = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Get Started | SOZO CallOps'
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
    return () => { document.title = previousTitle }
  }, [])

  useEffect(() => {
    if (status === 'saved') confirmation.current?.focus()
  }, [status])

  useEffect(() => {
    if (focusStep.current) {
      stepHeading.current?.focus()
      focusStep.current = false
    }
  }, [step])

  function goToStep(next: number) {
    setError('')
    setDirection(next > step ? 1 : -1)
    focusStep.current = true
    setStep(next)
  }

  async function confirmPayment(payment: PaymentProof) {
    setProof(payment)
    setStatus('verifying')
    setError('')
    try {
      const result = await api.verifyPayment(payment)
      if (!result.businessId) throw new Error('Payment confirmation is unavailable. Check again.')
      setCredentials(result)
      setStatus('saved')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not confirm payment.')
      setStatus('idle')
    }
  }

  async function openDashboard() {
    if (!credentials?.password || openingDashboard) return
    setOpeningDashboard(true)
    setError('')
    try {
      await api.ownerLogin({ identifier: credentials.businessId, password: credentials.password })
      navigate('/owner/dashboard', { replace: true })
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not open your dashboard.')
    } finally {
      setOpeningDashboard(false)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status !== 'idle' || proof) return
    if (step < steps.length - 1) {
      goToStep(step + 1)
      return
    }
    const details = { ...contact, billingAddress, plan, billing: period }
    setStatus('saving')
    setError('')

    try {
      const Checkout = await loadCheckout()
      const form = JSON.stringify(details)
      if (currentOrder.current?.form !== form) {
        const order = await api.createPaymentOrder(details)
        currentOrder.current = { form, order }
      }
      const { key, orderId, amount, currency } = currentOrder.current.order
      const checkout = new Checkout({
        key, order_id: orderId, amount, currency, name: 'SOZO CallOps',
        prefill: { name: details.name, email: details.email, contact: details.mobile },
        handler: (payment) => { void confirmPayment(payment) },
        modal: { ondismiss: () => setStatus((current) => current === 'saving' ? 'idle' : current) },
      })
      checkout.open()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not open checkout.')
      setStatus('idle')
    }
  }

  const busy = status !== 'idle'
  const primaryLabel = status === 'saving'
    ? 'Opening checkout'
    : status === 'verifying'
      ? 'Checking payment'
      : proof
        ? 'Check payment status'
        : step === steps.length - 1
          ? 'Complete onboarding'
          : 'Continue'

  return (
    <MotionConfig reducedMotion="user">
      <Navbar onLandingPage={false} />
      <main className="workspace-surface px-4 py-10 sm:px-6 lg:py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-line bg-white shadow-xl shadow-slate-900/5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
        >
          <aside className="flex flex-col bg-navy px-6 py-8 text-white sm:px-10 sm:py-10">
            <Link to="/#pricing" className="inline-flex min-h-11 w-fit items-center gap-2 rounded-md text-sm font-semibold text-slate-300 transition-colors hover:text-white">
              <ArrowLeft size={16} aria-hidden="true" /> Compare plans
            </Link>
            <h1
              ref={heading}
              tabIndex={-1}
              className="mt-6 font-display text-3xl font-extrabold leading-tight tracking-tight text-white focus:outline-none focus-visible:ring-0 sm:text-4xl"
            >
              Get started with SOZO CallOps
            </h1>
            <p className="mt-4 max-w-sm leading-relaxed text-slate-300">
              Tell us about your business and choose a plan for your telecalling team.
            </p>

            <nav aria-label="Onboarding progress" className="mt-10 hidden lg:block">
              <ol>
                {steps.map((s, i) => {
                  const done = i < step
                  const current = i === step
                  return (
                    <li key={s.label} className="relative flex gap-4 pb-8 last:pb-0">
                      {i < steps.length - 1 && (
                        <span aria-hidden="true" className="absolute left-[15px] top-9 bottom-0 w-px bg-white/15">
                          <motion.span
                            className="block h-full w-full origin-top bg-teal"
                            initial={false}
                            animate={{ scaleY: done ? 1 : 0 }}
                            transition={{ duration: 0.5, ease: 'easeInOut' }}
                          />
                        </span>
                      )}
                      <span
                        className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border text-sm font-bold transition-colors duration-300 ${
                          done
                            ? 'border-teal bg-teal text-white'
                            : current
                              ? 'border-blue bg-blue text-white'
                              : 'border-white/25 text-slate-400'
                        }`}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {done ? (
                            <motion.span key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 22 }}>
                              <Check size={16} aria-hidden="true" />
                            </motion.span>
                          ) : (
                            <motion.span key="n" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{i + 1}</motion.span>
                          )}
                        </AnimatePresence>
                      </span>
                      <div className="pt-1" aria-current={current ? 'step' : undefined}>
                        <p className={`font-semibold transition-colors duration-300 ${current || done ? 'text-white' : 'text-slate-400'}`}>{s.label}</p>
                        <p className="mt-0.5 text-sm text-slate-400">{s.detail}</p>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </nav>
          </aside>

          {status === 'saved' ? (
            <section className="p-6 sm:p-10 lg:p-12">
              <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
                <CircleCheck size={44} className="text-teal" aria-hidden="true" />
              </motion.div>
              <h2 ref={confirmation} tabIndex={-1} className="mt-5 text-2xl font-bold tracking-tight focus:outline-none">Payment confirmed</h2>
              <p className="mt-2 text-sm text-slate-600">Save your sign-in details before opening your dashboard.</p>
              <motion.dl
                initial="hidden"
                animate="show"
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.2 } } }}
                className="mt-6 space-y-3 rounded-2xl border border-line bg-mist p-5 text-sm"
              >
                <motion.div variants={rise}><dt className="font-semibold">Work email</dt><dd className="break-all">{credentials?.email}</dd></motion.div>
                <motion.div variants={rise}><dt className="font-semibold">Business ID</dt><dd className="break-all">{credentials?.businessId}</dd></motion.div>
                {credentials?.password && (
                  <motion.div variants={rise}><dt className="font-semibold">Temporary password</dt><dd className="break-all font-mono">{credentials.password}</dd></motion.div>
                )}
              </motion.dl>
              <AnimatePresence>
                {error && <ErrorMessage message={error} />}
              </AnimatePresence>
              {credentials?.password ? (
                <motion.button
                  type="button"
                  disabled={openingDashboard}
                  onClick={() => void openDashboard()}
                  whileTap={{ scale: 0.98 }}
                  className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-blue px-6 font-semibold text-white transition-colors hover:bg-navy disabled:opacity-70"
                >
                  {openingDashboard && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
                  {openingDashboard ? 'Opening dashboard' : 'Continue to dashboard'}
                </motion.button>
              ) : (
                <Link className="mt-6 inline-block font-semibold text-blue hover:underline" to="/owner/login">Sign in with your current password</Link>
              )}
            </section>
          ) : (
            <form onSubmit={submit} className="min-w-0 p-6 sm:p-10 lg:p-12">
              <div className="flex items-center justify-between text-sm font-semibold text-slate-600">
                <span>Step {step + 1} of {steps.length}</span>
              </div>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
                <motion.div
                  className="h-full origin-left bg-blue"
                  initial={false}
                  animate={{ scaleX: (step + 1) / steps.length }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  style={{ width: '100%' }}
                />
              </div>

              <div className="relative mt-8 min-h-[18rem]">
                <AnimatePresence mode="wait" initial={false} custom={direction}>
                  <motion.div
                    key={step}
                    custom={direction}
                    variants={stepVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <h2 ref={stepHeading} tabIndex={-1} className="text-2xl font-bold tracking-tight focus:outline-none focus-visible:ring-0">
                      {steps[step].label}
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600">{steps[step].detail}</p>

                    {step === 0 && (
                      <div className="mt-7 grid gap-6 sm:grid-cols-2">
                        <label className="block text-sm font-semibold sm:col-span-2">
                          Full name
                          <input name="name" value={contact.name} onChange={(event) => setContact({ ...contact, name: event.target.value })} autoComplete="name" required maxLength={100} pattern=".*\S.*" className={inputClass} />
                        </label>
                        <label className="block text-sm font-semibold">
                          Mobile number
                          <input name="mobile" value={contact.mobile} onChange={(event) => setContact({ ...contact, mobile: event.target.value })} type="tel" autoComplete="tel" required minLength={7} maxLength={24} pattern="\+?[0-9][0-9\s\-]{5,22}[0-9]" title="Enter your mobile number with an optional country code" className={inputClass} />
                        </label>
                        <label className="block text-sm font-semibold">
                          Work email
                          <input name="email" value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} type="email" autoComplete="email" required maxLength={254} className={inputClass} />
                        </label>
                      </div>
                    )}

                    {step === 1 && (
                      <div className="mt-7">
                        <label className="block max-w-md text-sm font-semibold">
                          Business name
                          <input name="businessName" value={contact.businessName} onChange={(event) => setContact({ ...contact, businessName: event.target.value })} autoComplete="organization" required maxLength={120} pattern=".*\S.*" className={inputClass} />
                        </label>
                      </div>
                    )}

                    {step === 2 && (
                      <label className="mt-5 block text-sm font-semibold">
                        Full billing address
                        <textarea required minLength={8} maxLength={350} rows={4} value={billingAddress}
                          onChange={(event) => setBillingAddress(event.target.value)}
                          className={inputClass + ' !h-auto py-3'} autoComplete="street-address"
                          placeholder="Street, city, state, postal code, country" />
                      </label>
                    )}

                    {step === 3 && (
                      <fieldset disabled={busy || Boolean(proof)} className="mt-7 space-y-6">
                        <legend className="sr-only">Plan and billing period</legend>

                        <div role="radiogroup" aria-label="Billing period" className="inline-flex rounded-xl border border-line bg-mist p-1 text-sm">
                          {(['monthly', 'annual'] as const).map((value) => {
                            const on = period === value
                            return (
                              <label key={value} className="relative cursor-pointer rounded-lg px-4 py-2 font-semibold text-slate-600 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue">
                                <input type="radio" name="billing" value={value} checked={on} onChange={() => setPeriod(value)} className="sr-only" />
                                {on && <motion.span layoutId="billing-pill" className="absolute inset-0 rounded-lg bg-white shadow-sm" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                                <span className={`relative ${on ? 'text-navy' : ''}`}>
                                  {value === 'monthly' ? 'Monthly' : 'Annual'}
                                  {value === 'annual' && <span className="ml-1.5 text-xs font-semibold text-teal">Save {Math.round(billing.annualDiscount * 100)}%</span>}
                                </span>
                              </label>
                            )
                          })}
                        </div>

                        <motion.div
                          initial="hidden"
                          animate="show"
                          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
                          className="grid gap-3 sm:grid-cols-3"
                        >
                          {signupPlans.map((option) => {
                            const monthly = option.monthly ?? 0
                            const annual = period === 'annual'
                            const price = annual ? monthly * (1 - billing.annualDiscount) * 12 : monthly
                            const selected = plan === option.name
                            return (
                              <motion.label
                                key={option.name}
                                variants={rise}
                                whileTap={{ scale: 0.98 }}
                                className={`relative flex min-w-0 cursor-pointer flex-col gap-3 rounded-2xl border p-4 transition-colors duration-200 focus-within:ring-2 focus-within:ring-blue ${
                                  selected ? 'border-blue bg-blue/[0.03]' : 'border-line hover:border-slate-300'
                                }`}
                              >
                                <input type="radio" name="plan" value={option.name} required checked={selected} onChange={() => setPlan(option.name)} className="sr-only" />
                                {selected && (
                                  <motion.span
                                    layoutId="plan-ring"
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-blue"
                                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                                  />
                                )}
                                <span className="flex items-center justify-between text-sm font-bold">
                                  {option.name}
                                  <span className={`grid h-5 w-5 place-items-center rounded-full border transition-colors duration-200 ${selected ? 'border-blue bg-blue text-white' : 'border-slate-300'}`} aria-hidden="true">
                                    {selected && <Check size={12} strokeWidth={3} />}
                                  </span>
                                </span>
                                <span className="h-8 overflow-hidden text-lg font-bold tabular-nums">
                                  <AnimatePresence mode="wait" initial={false}>
                                    <motion.span key={`${period}-${option.name}`} className="block" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.2 }}>
                                      {formatPrice(price)}
                                      <span className="ml-1 text-xs font-medium text-slate-600">/ {annual ? 'year' : 'month'}</span>
                                    </motion.span>
                                  </AnimatePresence>
                                </span>
                                <span className="text-xs leading-relaxed text-slate-600">{option.telecallers}<br />{option.leads}</span>
                              </motion.label>
                            )
                          })}
                        </motion.div>
                        <p className="text-sm text-slate-600">Plan prices exclude GST. Razorpay shows the total before you pay.</p>
                      </fieldset>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              <AnimatePresence>
                {error && <ErrorMessage message={error} />}
              </AnimatePresence>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {step > 0 && !proof && (
                  <motion.button
                    type="button"
                    disabled={busy}
                    onClick={() => goToStep(step - 1)}
                    whileTap={{ scale: 0.98 }}
                    className="inline-flex h-12 items-center gap-2 rounded-xl border border-line px-5 font-semibold text-navy transition-colors hover:border-slate-400 disabled:opacity-60"
                  >
                    <ArrowLeft size={16} aria-hidden="true" /> Back
                  </motion.button>
                )}
                <motion.button
                  type={proof ? 'button' : 'submit'}
                  onClick={proof ? () => { void confirmPayment(proof) } : undefined}
                  disabled={busy}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-blue px-6 font-semibold text-white transition-colors hover:bg-navy disabled:opacity-70"
                >
                  {busy && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
                  {primaryLabel}
                  {!busy && <ArrowRight size={16} aria-hidden="true" />}
                </motion.button>
              </div>
            </form>
          )}
        </motion.div>
      </main>
      <Footer />
    </MotionConfig>
  )
}

const rise = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } },
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <motion.p
      role="alert"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="mt-5 overflow-hidden rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
    >
      {message}
    </motion.p>
  )
}
