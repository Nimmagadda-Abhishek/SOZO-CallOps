import { useEffect, useRef } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, CalendarDays, Info, Mail } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { company } from '../config/site'
import { Footer } from '../components/Footer'
import { Navbar } from '../components/Navbar'

const contactEmail = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim()
const fieldClass = 'mt-2 min-h-12 w-full rounded-xl border border-slate-500 bg-mist px-3.5 py-2.5 text-base font-normal text-navy placeholder:text-slate-500 focus-visible:border-blue focus-visible:bg-white motion-safe:transition-colors'
const topicLink = 'flex min-h-11 items-center justify-center gap-2 rounded-lg px-2 py-2 text-center text-sm font-semibold text-slate-600 hover:bg-white hover:text-navy aria-[current=page]:bg-white aria-[current=page]:text-blue aria-[current=page]:shadow-sm motion-safe:transition-colors'

export function ContactPage() {
  const [searchParams] = useSearchParams()
  const isDemo = searchParams.get('topic') === 'demo'
  const title = isDemo ? 'Book a Demo' : 'Contact Us'
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const previousTitle = document.title
    document.title = `${title} | ${company.product}`
    heading.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => {
      document.title = previousTitle
    }
  }, [title])

  function openEmailDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!contactEmail) return

    const fields = new FormData(event.currentTarget)
    const subject = isDemo ? 'SOZO CallOps demo request' : 'SOZO CallOps enquiry'
    const details = [
      `Name: ${fields.get('name')}`,
      `Work email: ${fields.get('email')}`,
      `Company: ${fields.get('company') || 'Not provided'}`,
    ]
    if (isDemo) {
      details.push(`Telecallers: ${fields.get('teamSize')}`)
      details.push(`Preferred time: ${fields.get('preferredTime') || 'Flexible'}`)
    }
    const body = [...details, '', String(fields.get('message')).trim()].join('\r\n')
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  return (
    <>
      <Navbar onLandingPage={false} />
      <main className="workspace-surface px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-20">
        <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-line bg-white shadow-xl shadow-slate-900/5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="relative isolate flex flex-col justify-between gap-8 bg-navy px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-14">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_bottom_right,rgba(37,99,235,0.35),transparent_70%)]" />
            <div>
              <h1 ref={heading} tabIndex={-1} className="text-balance text-4xl font-extrabold tracking-tight text-white focus-visible:ring-white focus-visible:ring-offset-navy sm:text-5xl">{title}</h1>
              <p className="mt-4 max-w-md text-base leading-relaxed text-slate-200 sm:text-lg">
                {isDemo
                  ? 'See how SOZO CallOps distributes leads, tracks follow-ups and helps managers review team performance.'
                  : 'Talk to the SOZO CallOps team about plans, getting started or your existing workspace.'}
              </p>
            </div>
            <div className="border-t border-white/20 pt-3">
              <a href="/#pricing" className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-semibold text-blue-100 hover:text-white hover:underline focus-visible:ring-white focus-visible:ring-offset-navy">
                View plans and pricing <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <section aria-labelledby="contact-form-title" className="min-w-0 p-5 sm:p-10 lg:p-12">
            <nav aria-label="Contact topic" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              <Link to="/contact" aria-current={isDemo ? undefined : 'page'} className={topicLink}>
                <Mail size={16} aria-hidden="true" className="shrink-0" /> General enquiry
              </Link>
              <Link to="/contact?topic=demo" aria-current={isDemo ? 'page' : undefined} className={topicLink}>
                <CalendarDays size={16} aria-hidden="true" className="shrink-0" /> Book a demo
              </Link>
            </nav>
            <h2 id="contact-form-title" className="mt-7 text-2xl font-bold tracking-tight">{isDemo ? 'Request a live walkthrough' : 'Send us a message'}</h2>
            <p id="contact-required" className="mt-1 text-sm text-slate-600">All fields are required unless marked optional.</p>
            <form onSubmit={openEmailDraft} aria-describedby="contact-required" className="mt-6 grid gap-5 text-sm font-medium sm:grid-cols-2">
              <label>
                Full name
                <input name="name" autoComplete="name" required maxLength={100} className={fieldClass} />
              </label>
              <label>
                Work email
                <input name="email" type="email" autoComplete="email" required maxLength={254} className={fieldClass} />
              </label>
              <label className={isDemo ? undefined : 'sm:col-span-2'}>
                {isDemo ? 'Company' : 'Company (optional)'}
                <input name="company" autoComplete="organization" required={isDemo} maxLength={120} className={fieldClass} />
              </label>
              {isDemo && (
                <>
                  <label>
                    Number of telecallers
                    <input name="teamSize" type="number" min={1} step={1} required className={fieldClass} />
                  </label>
                  <label className="sm:col-span-2">
                    Preferred date, time and time zone (optional)
                    <input name="preferredTime" maxLength={100} placeholder="e.g. Tuesday at 3 pm IST" className={fieldClass} />
                  </label>
                </>
              )}
              <label className="sm:col-span-2">
                {isDemo ? 'What would you like to see?' : 'How can we help?'}
                <textarea name="message" rows={4} required maxLength={1000} className={`${fieldClass} block resize-y`} />
              </label>
              <div className="border-t border-line pt-5 sm:col-span-2">
                <button type="submit" disabled={!contactEmail} aria-describedby="contact-delivery" className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue px-5 py-3 font-semibold text-white enabled:hover:bg-navy disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-600 motion-safe:transition-colors sm:w-auto">
                  Open email draft <ArrowRight size={16} aria-hidden="true" />
                </button>
                <p id="contact-delivery" className="mt-3 flex items-start gap-2 text-sm font-normal leading-relaxed text-slate-600">
                  <Info size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                  {contactEmail
                    ? 'Review and send the draft from your email app.'
                    : 'Email delivery is currently unavailable. Existing customers can use the contact listed on their order confirmation or invoice.'}
                </p>
              </div>
            </form>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
