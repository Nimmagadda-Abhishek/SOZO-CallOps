import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { AlertCircle, BarChart3, Check, Info, LayoutDashboard, List, Loader2, LogOut, Settings, Users } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ownerRequest } from '../lib/owner'
import type { OwnerWorkspace } from '../lib/owner'
import { Navbar } from '../components/Navbar'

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
      await ownerRequest<OwnerWorkspace>('login', Object.fromEntries(new FormData(event.currentTarget)))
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
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-mist px-4 py-12">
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
          </form>
        </motion.div>
      </main>
    </MotionConfig>
  )
}

const sections = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, description: 'Call activity and performance reports will appear here when analytics is connected.' },
  { id: 'telecallers', label: 'Telecallers', icon: Users, description: 'Your telecalling team will appear here when team management is connected.' },
  { id: 'leads', label: 'Leads', icon: List, description: 'Your sales leads will appear here when lead management is connected.' },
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
    ownerRequest<OwnerWorkspace>('dashboard')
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
      await ownerRequest('password', Object.fromEntries(new FormData(form)))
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
      await ownerRequest('logout', {})
      navigate('/owner/login', { replace: true })
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not sign out.')
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-mist text-navy">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <Link to="/owner/dashboard" className="shrink-0 font-display text-lg font-bold tracking-tight">SOZO CallOps</Link>
          {workspace && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="min-w-0 truncate text-right text-sm font-semibold sm:text-base"
              title={workspace.businessName}
            >
              {workspace.businessName}
            </motion.span>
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
            <div className="mx-auto max-w-4xl">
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
                    <h1 id="owner-section-title" className="font-display text-3xl font-bold tracking-tight">{current.label}</h1>

                    {current.id === 'dashboard' && (
                      <>
                        <motion.div
                          initial="hidden"
                          animate="show"
                          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
                          className="grid gap-4 sm:grid-cols-2"
                        >
                          <StatCard label="Plan" value={workspace.plan} hint={`${workspace.billing} billing`} />
                          <StatCard label="Owner" value={workspace.name} hint={workspace.email} />
                        </motion.div>
                        <section className={panelClass} aria-labelledby="business-details">
                          <h2 id="business-details" className="font-display text-lg font-bold">Business details</h2>
                          <dl className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
                            <div><dt className="font-semibold text-slate-600">Business name</dt><dd className="mt-1 font-medium">{workspace.businessName}</dd></div>
                            <div><dt className="font-semibold text-slate-600">Business ID</dt><dd className="mt-1 break-all font-mono text-[13px]">{workspace.businessId}</dd></div>
                          </dl>
                        </section>
                      </>
                    )}

                    {current.id === 'settings' && (
                      <form onSubmit={updatePassword} className={`${panelClass} space-y-6`}>
                        <div>
                          <h2 className="font-display text-lg font-bold">Change password</h2>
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
                    )}

                    {current.id !== 'dashboard' && current.id !== 'settings' && (
                      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                        <current.icon size={28} aria-hidden="true" className="mx-auto text-slate-400" />
                        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-slate-600">{current.description}</p>
                      </div>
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

function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <motion.div
      variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease } } }}
      className={panelClass}
    >
      <p className="text-sm font-semibold text-slate-600">{label}</p>
      <p className="mt-2 truncate font-display text-2xl font-bold">{value}</p>
      <p className="mt-1 truncate text-sm text-slate-600">{hint}</p>
    </motion.div>
  )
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
