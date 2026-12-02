export function FinalCta() {
  return (
    <section id="demo" className="bg-navy text-white">
      <div className="mx-auto flex max-w-[1280px] flex-col items-start gap-8 px-5 py-20 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-[clamp(1.875rem,3.5vw,2.75rem)] font-bold leading-tight tracking-[-0.01em] text-white">
            Ready to take control of your telecalling operations?
          </h2>
          <p className="mt-4 text-slate-300">
            Give your team the tools to manage leads, stay productive and turn conversations into customers.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/signup" className="rounded-lg bg-white px-5 py-3 font-semibold text-navy transition-colors hover:bg-mist">Get Started</Link>
          <Link to="/contact?topic=demo" className="rounded-lg border border-slate-600 px-5 py-3 font-semibold text-white transition-colors hover:border-white">Schedule a Demo</Link>
        </div>
      </div>
    </section>
  )
}
import { Link } from 'react-router-dom'

