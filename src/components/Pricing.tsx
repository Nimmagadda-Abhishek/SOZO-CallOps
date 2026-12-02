import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { billing, plans } from '../config/site'

const fmt = (n: number) =>
  `${billing.currency}${Math.round(n).toLocaleString('en-IN')}`

export function Pricing() {
  const [annual, setAnnual] = useState(false)
  const [telecallers, setTelecallers] = useState(5)

  const suggested =
    telecallers <= 3
      ? 'Starter'
      : telecallers <= 10
        ? 'Growth'
        : telecallers <= 25
          ? 'Professional'
          : 'Enterprise'

  return (
    <section
      id="pricing"
      className="mx-auto max-w-[1280px] px-5 py-24 lg:px-8"
    >
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end"
      >
        <div className="max-w-2xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-teal">
            Transparent Pricing
          </p>

          <h2 className="text-[clamp(1.875rem,3.5vw,2.75rem)] font-bold leading-tight tracking-[-0.02em]">
            Simple plans for growing teams
          </h2>

          <p className="mt-3 leading-relaxed text-muted">
            Choose the right plan for your business.
            Manage leads, empower your telecallers and
            track performance from one powerful workspace.
          </p>
        </div>

        {/* Billing Toggle */}
        <div
          role="group"
          aria-label="Billing period"
          className="inline-flex shrink-0 rounded-xl border border-line bg-mist p-1 text-sm"
        >
          {(['Monthly', 'Annual'] as const).map((label) => {
            const active = (label === 'Annual') === annual

            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() => setAnnual(label === 'Annual')}
                className={`relative rounded-lg px-4 py-2.5 font-medium transition-colors ${
                  active
                    ? 'text-navy'
                    : 'text-muted hover:text-navy'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="billing-toggle"
                    className="absolute inset-0 rounded-lg bg-white shadow-sm"
                    transition={{
                      type: 'spring',
                      stiffness: 350,
                      damping: 30,
                    }}
                  />
                )}

                <span className="relative z-10">
                  {label}

                  {label === 'Annual' && (
                    <span className="ml-2 text-xs font-semibold text-teal">
                      Save {Math.round(billing.annualDiscount * 100)}%
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>
      </motion.div>

      {/* Pricing Cards */}
      <div className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((p, index) => {
          const price =
            p.monthly === null
              ? null
              : annual
                ? p.monthly * (1 - billing.annualDiscount)
                : p.monthly

          const annualSavings =
            p.monthly === null
              ? 0
              : p.monthly * 12 * billing.annualDiscount

          return (
            <motion.article
              key={p.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.45,
                delay: index * 0.08,
              }}
              whileHover={{ y: -5 }}
              className={`relative flex flex-col rounded-2xl border bg-white p-6 transition-shadow duration-300 hover:shadow-lg ${
                p.highlighted
                  ? 'border-blue ring-1 ring-blue'
                  : 'border-line'
              }`}
            >
              {/* Popular Plan */}
              {p.highlighted && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-blue px-4 py-1.5 text-xs font-semibold text-white">
                  Most Popular
                </div>
              )}

              {/* Plan Name */}
              <h3 className="font-display text-lg font-semibold">
                {p.name}
              </h3>

              {/* Plan Price */}
              <div className="mt-5 min-h-[5.5rem]">
                {price === null ? (
                  <>
                    <p className="font-display text-3xl font-bold">
                      Custom
                    </p>

                    <p className="mt-2 text-xs text-muted">
                      Tailored to your business requirements
                    </p>
                  </>
                ) : (
                  <>
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${p.name}-${annual ? 'annual' : 'monthly'}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="flex flex-wrap items-baseline gap-1">
                          <span className="font-display text-3xl font-bold tracking-tight tabular-nums">
                            {fmt(price)}
                          </span>

                          <span className="text-sm text-muted">
                            /month
                          </span>
                        </div>

                        {annual ? (
                          <div className="mt-2 space-y-1">
                            <p className="text-xs text-muted">
                              Billed yearly at {fmt(price * 12)}
                            </p>

                            <p className="text-xs font-semibold text-teal">
                              Save {fmt(annualSavings)} per year
                            </p>
                          </div>
                        ) : (
                          <p className="mt-2 text-xs text-muted">
                            Billed monthly
                          </p>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </>
                )}
              </div>

              {/* Plan Limits */}
              <div className="mt-4 rounded-xl border border-line bg-mist/50 p-4">
                <div className="flex items-center gap-2">
                  <Users
                    size={17}
                    className="shrink-0 text-teal"
                    aria-hidden="true"
                  />

                  <p className="text-sm font-semibold">
                    {p.telecallers}
                  </p>
                </div>

                <p className="mt-2 pl-[25px] text-sm text-muted">
                  {p.leads}
                </p>
              </div>

              {/* Features */}
              <div className="mt-6 flex-1">
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted">
                  What's included
                </p>

                <ul className="space-y-3 text-sm">
                  {p.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2.5"
                    >
                      <Check
                        size={16}
                        className="mt-0.5 shrink-0 text-teal"
                        aria-hidden="true"
                      />

                      <span className="leading-relaxed">
                        {highlight}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA */}
              <Link
                to={
                  p.monthly === null
                    ? '/contact'
                    : `/signup?plan=${encodeURIComponent(
                        p.name.toLowerCase()
                      )}&billing=${annual ? 'annual' : 'monthly'}`
                }
                className={`group mt-8 flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-center text-sm font-semibold transition-all duration-200 ${
                  p.highlighted
                    ? 'bg-blue text-white hover:bg-navy'
                    : 'border border-line text-navy hover:border-navy hover:bg-mist'
                }`}
              >
                {p.monthly === null
                  ? 'Talk to sales'
                  : 'Get started'}

                <ArrowRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
            </motion.article>
          )
        })}
      </div>

      {/* Team Size Calculator */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mt-12 rounded-2xl border border-line bg-mist p-6 lg:p-8"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold">
              Find the right plan for your team
            </h3>

            <label
              className="mt-2 block text-sm text-muted"
              htmlFor="team-size"
            >
              How many telecallers do you have?
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-4">
              <input
                id="team-size"
                type="range"
                min={1}
                max={100}
                value={telecallers}
                onChange={(e) =>
                  setTelecallers(Number(e.target.value))
                }
                className="w-40 cursor-pointer accent-blue sm:w-56"
              />

              <span className="min-w-12 rounded-lg border border-line bg-white px-3 py-2 text-center font-semibold tabular-nums">
                {telecallers}
              </span>
            </div>

            <div
              className="rounded-xl border border-line bg-white px-5 py-3"
              aria-live="polite"
            >
              <p className="text-xs text-muted">
                Recommended plan
              </p>

              <AnimatePresence mode="wait">
                <motion.p
                  key={suggested}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.2 }}
                  className="mt-1 font-semibold text-navy"
                >
                  {suggested}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Billing Disclaimer */}
      <div className="mx-auto mt-8 max-w-3xl text-center">
        <p className="text-xs leading-relaxed text-muted">
          {billing.gstIncluded
            ? 'All prices include applicable GST.'
            : 'All prices exclude applicable GST.'}
          {' '}
          Cloud telephony minutes, WhatsApp messaging,
          AI voice calls and other third-party usage
          charges are billed separately where applicable.
        </p>

        <p className="mt-3 text-xs text-muted">
          By subscribing, you agree to our{' '}

          <Link
            to="/terms-and-conditions"
            className="font-medium text-navy underline underline-offset-4"
          >
            Terms and Conditions
          </Link>

          {' '}and{' '}

          <Link
            to="/refund-policy"
            className="font-medium text-navy underline underline-offset-4"
          >
            Refund Policy
          </Link>
          .
        </p>
      </div>
    </section>
  )
}