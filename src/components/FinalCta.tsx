export function FinalCta() {
  return (
    <section id="demo" className="brand-stage text-white">
      <div className="mx-auto flex max-w-[1280px] flex-col items-start gap-8 px-5 py-20 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-[clamp(1.875rem,3.5vw,2.75rem)] font-bold leading-tight tracking-[-0.01em] text-white">
            See how CallOps fits your team
          </h2>
          <p className="mt-4 text-slate-300">
            Compare plans or request a walkthrough of lead import, assignment, and caller reporting.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href="#pricing" className="rounded-xl bg-teal-200 px-5 py-3 font-semibold text-navy transition-colors hover:bg-teal-100">Compare plans</a>
          <Link to="/contact?topic=demo" className="rounded-xl border border-white/25 px-5 py-3 font-semibold text-white transition-colors hover:bg-white/10">Request a demo</Link>
        </div>
      </div>
    </section>
  )
}
import { Link } from 'react-router-dom'

