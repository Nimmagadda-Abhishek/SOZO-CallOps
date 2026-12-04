import { ArrowRight, Check, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DashboardPreview } from './DashboardPreview'

const benefits = ['Excel lead import', 'Team assignment', 'Individual call reports']

export function Hero() {
  return (
    <section id="top" className="brand-stage overflow-hidden">
      <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 py-16 sm:py-20 lg:grid-cols-[1fr_1.12fr] lg:gap-12 lg:px-8 lg:py-28">
        <div className="min-w-0">
          <p className="mb-5 text-sm font-semibold text-teal-200">Telecalling operations</p>
          <h1 className="max-w-[12ch] text-[clamp(2.6rem,5.4vw,4.6rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-white">
            Give every lead a clear owner.
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-slate-300 sm:text-lg">
            Import leads, assign them to your telecallers, and see how your team follows up from a single workspace.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/signup" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-teal-200 px-5 font-bold text-navy transition-colors hover:bg-teal-100">
              Get started <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link to="/contact?topic=demo" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/25 px-5 font-semibold text-white transition-colors hover:bg-white/10">
              <Play size={15} aria-hidden="true" /> Request a demo
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-300">
            {benefits.map((benefit) => <li key={benefit} className="flex items-center gap-1.5"><Check size={15} className="text-teal-200" aria-hidden="true" />{benefit}</li>)}
          </ul>
        </div>
        <DashboardPreview />
      </div>
    </section>
  )
}
