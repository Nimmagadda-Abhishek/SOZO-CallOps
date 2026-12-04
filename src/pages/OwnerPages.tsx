import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { AlertCircle, BarChart3, Check, Info, LayoutDashboard, List, Loader2, LogOut, Settings, Users } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import type { OwnerWorkspace } from '../lib/api'
import { Navbar } from '../components/Navbar'
import { Logo } from '../components/Logo'
import { OwnerOverview } from '../components/OwnerOverview'
import { OwnerAnalytics } from './OwnerAnalytics'
import { OwnerTelecallers } from './OwnerTelecallers'
import { OwnerLeads } from './OwnerLeads'
import { OwnerSettings } from './OwnerSettings'

const ease = [0.22, 1, 0.36, 1] as const
const inputClass =
  'mt-2 block h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-[15px] text-navy placeholder:text-slate-400 transition-[border-color,box-shadow] duration-200 hover:border-slate-400 focus:border-blue focus:outline-none focus:ring-4 focus:ring-blue/15 disabled:bg-mist'
const primaryButton =
  'inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-blue px-6 font-semibold text-white transition-colors hover:bg-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2 disabled:opacity-70'

export function OwnerLoginPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const form = new FormData(event.currentTarget)
      await api.ownerLogin({ identifier: String(form.get('identifier') ?? ''), password: String(form.get('password') ?? '') })
      navigate('/owner/dashboard', { replace: true })
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not sign in.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <Navbar onLandingPage={false} />
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center workspace-surface px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
          className="w-full max-w-md"
        >
          <form onSubmit={signIn} className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal">Owner access</p>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-navy">Sign in to your workspace</h1>

            <motion.div
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } } }}
              className="mt-7 space-y-5"
            >
              <Field label="Business ID or work email">
                <input name="identifier" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={254} required className={inputClass} />
              </Field>
              <Field label="Password">
                <input name="password" type="password" autoComplete="current-password" maxLength={128} required className={inputClass} />
              </Field>
            </motion.div>

            <AnimatePresence>{error && <ErrorMessage message={error} />}</AnimatePresence>

            <button type="submit" disabled={busy} className={`${primaryButton} mt-7 w-full`}>
              {busy && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
            <Link to="/telecaller/login" className="mt-4 block text-center text-sm font-semibold text-blue hover:underline">Telecaller sign-in</Link>
          </form>
        </motion.div>
      </main>
    </MotionConfig>
  )
}

const sections = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'telecallers', label: 'Telecallers', icon: Users },
  { id: 'leads', label: 'Leads', icon: List },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export function OwnerDashboardPage() {
  const [params] = useSearchParams()
  const current = sections.find(({ id }) => id === params.get('section')) ?? sections[0]
  const navigate = useNavigate()
  const [workspace, setWorkspace] = useState<OwnerWorkspace>()
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    api.ownerDashboard()
      .then((result) => { if (active) setWorkspace(result) })
      .catch((failure: Error) => { if (active) setLoadError(failure.message) })
    return () => { active = false }
  }, [])

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const details = new FormData(form)
      await api.changeOwnerPassword({
        currentPassword: String(details.get('currentPassword') ?? ''),
        newPassword: String(details.get('newPassword') ?? ''),
      })
      form.reset()
      setWorkspace((ws) => ws && { ...ws, mustChangePassword: false })
      setNotice('Password updated.')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not update your password.')
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    setError('')
    try {
      await api.ownerLogout()
      navigate('/owner/login', { replace: true })
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not sign out.')
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="workspace-surface min-h-screen text-navy">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-line bg-white/90 px-3 backdrop-blur-md sm:gap-4 sm:px-6">
          <Link to="/owner/dashboard" className="shrink-0"><Logo /></Link>
          {workspace && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex min-w-0 flex-col items-end gap-0.5 text-right sm:flex-row sm:items-center sm:gap-3"
            >
              <SubscriptionCountdown end={workspace.subscriptionEndsAt} estimated={workspace.subscriptionEndEstimated} />
              <span className="max-w-full truncate text-xs font-semibold sm:max-w-[35vw] sm:text-base" title={workspace.businessName}>{workspace.businessName}</span>
            </motion.div>
          )}
        </header>

        <div className="md:grid md:min-h-[calc(100vh-4rem)] md:grid-cols-[15rem_minmax(0,1fr)]">
          {workspace && (
            <aside className="border-b border-line bg-white md:border-b-0 md:border-r">
              <nav aria-label="Owner workspace" className="flex gap-1 overflow-x-auto p-3 md:sticky md:top-16 md:flex-col">
                {sections.map(({ id, label, icon: Icon }) => {
                  const active = id === current.id
                  return (
                    <Link
                      key={id}
                      to={id === 'dashboard' ? '/owner/dashboard' : `?section=${id}`}
                      onClick={() => setError('')}
                      aria-current={active ? 'page' : undefined}
                      className={`relative flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg px-3 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
                        active ? 'text-blue' : 'text-slate-600 hover:bg-mist hover:text-navy'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="owner-nav-active"
                          aria-hidden="true"
                          className="absolute inset-0 rounded-lg bg-blue/10"
                          transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                        />
                      )}
                      <Icon size={18} aria-hidden="true" className="relative" />
                      <span className="relative">{label}</span>
                    </Link>
                  )
                })}
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg px-3 text-sm font-semibold text-slate-600 transition-colors hover:bg-mist hover:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-blue md:mt-4 md:border-t md:border-line md:pt-4"
                >
                  <LogOut size={18} aria-hidden="true" /> Log out
                </button>
              </nav>
            </aside>
          )}

          <main className={`min-w-0 p-4 sm:p-8 ${workspace ? '' : 'md:col-span-2'}`}>
            <div className={current.id === 'settings' ? 'mx-auto max-w-4xl' : 'mx-auto max-w-7xl'}>
              <AnimatePresence>{error && <ErrorMessage message={error} />}</AnimatePresence>

              {loadError ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={panelClass}>
                  <p role="alert" className="flex gap-3 text-sm text-red-800">
                    <AlertCircle size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
                    {loadError}
                  </p>
                  <Link to="/owner/login" className="mt-4 inline-flex min-h-11 items-center font-semibold text-blue hover:underline">Go to sign-in</Link>
                </motion.div>
              ) : !workspace ? (
                <Skeleton />
              ) : (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.section
                    key={current.id}
                    aria-labelledby="owner-section-title"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25, ease }}
                    className="space-y-6"
                  >
                    {current.id !== 'leads' && current.id !== 'telecallers' && <h1 id="owner-section-title" className="font-display text-3xl font-bold tracking-tight">{current.label}</h1>}

                    {current.id === 'dashboard' && <OwnerOverview workspace={workspace} />}
                    {current.id === 'analytics' && <OwnerAnalytics />}
                    {current.id === 'telecallers' && <OwnerTelecallers plan={workspace.plan} />}
                    {current.id === 'leads' && <OwnerLeads />}

                    {current.id === 'settings' && (
                      <OwnerSettings workspace={workspace} onWorkspace={setWorkspace} security={
                      <form onSubmit={updatePassword} className="mt-5 space-y-5">
                        <div>
                          <h3 className="font-display text-base font-bold">Change password</h3>
                          {workspace.mustChangePassword && (
                            <p role="note" className="mt-3 flex gap-3 rounded-xl bg-amber-50 p-3.5 text-sm text-amber-900">
                              <Info size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
                              Replace your temporary password with one you choose.
                            </p>
                          )}
                        </div>
                        <Field label="Current password">
                          <input name="currentPassword" type="password" autoComplete="current-password" maxLength={128} required className={inputClass} />
                        </Field>
                        <Field label="New password" hint="At least 12 characters.">
                          <input name="newPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} required className={inputClass} />
                        </Field>
                        <div className="flex flex-wrap items-center gap-4">
                          <button type="submit" disabled={busy} className={primaryButton}>
                            {busy && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
                            {busy ? 'Saving…' : 'Save password'}
                          </button>
                          <AnimatePresence>
                            {notice && (
                              <motion.p
                                role="status"
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0 }}
                                className="flex items-center gap-2 text-sm font-semibold text-teal"
                              >
                                <Check size={16} aria-hidden="true" /> {notice}
                              </motion.p>
                            )}
                          </AnimatePresence>
                        </div>
                      </form>
                      } />
                    )}

                  </motion.section>
                </AnimatePresence>
              )}
            </div>
          </main>
        </div>
      </div>
    </MotionConfig>
  )
}

const panelClass = 'rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8'

function SubscriptionCountdown({ end, estimated }: { end?: string; estimated?: boolean }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(timer)
  }, [])
  const remaining = end ? Date.parse(end) - now : NaN
  const day = 86_400_000
  const days = Math.ceil(remaining / day)
  const label = !Number.isFinite(remaining) ? 'Plan end unavailable'
    : remaining <= 0 ? 'Plan expired'
    : remaining < day ? 'Less than 1 day left'
    : days + ' days left'
  return <Link to="?section=settings&tab=subscription"
    className={`max-w-full truncate rounded-full px-2 py-0.5 text-[11px] font-semibold sm:px-3 sm:py-1 sm:text-xs ${remaining <= 0 ? 'bg-amber-50 text-amber-900' : 'bg-teal/10 text-teal'}`}
    title={end ? (estimated ? 'Estimated end: ' : 'Plan ends: ') + new Date(end).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST' : undefined}>
    {estimated && remaining > 0 ? 'Est. ' : ''}{estimated && remaining <= 0 ? 'Estimated term ended' : label}
  </Link>
}

function Skeleton() {
  return (
    <div role="status" aria-label="Loading your workspace" className="space-y-6">
      <div className="h-9 w-56 animate-pulse rounded-lg bg-line" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-28 animate-pulse rounded-2xl bg-line" />
        <div className="h-28 animate-pulse rounded-2xl bg-line" />
      </div>
      <div className="h-44 animate-pulse rounded-2xl bg-line" />
    </div>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-semibold text-navy">
      {label}
      {children}
      {hint && <span className="mt-1.5 block text-xs font-normal text-muted">{hint}</span>}
    </label>
  )
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <motion.p
      role="alert"
      initial={{ opacity: 0, height: 0, x: 0 }}
      animate={{ opacity: 1, height: 'auto', x: [0, -6, 6, -4, 4, 0] }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.4 }}
      className="mb-5 flex gap-3 overflow-hidden rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
    >
      <AlertCircle size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
      {message}
    </motion.p>
  )
}
