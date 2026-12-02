import { motion } from 'framer-motion'
import { ArrowRight, Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DashboardPreview } from './DashboardPreview'

const benefits = ['Easy business onboarding', 'Automatic lead distribution', 'Centralised performance tracking']

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="mx-auto grid max-w-[1280px] items-center gap-14 px-5 pb-20 pt-14 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:px-8 lg:pb-28 lg:pt-20">
        <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.1 } } }}>
          <motion.p
            variants={fade}
            className="mb-5 text-xs font-semibold tracking-[0.14em] text-teal"
          >
            THE SMARTER WAY TO MANAGE TELECALLING
          </motion.p>
          <motion.h1
            variants={fade}
            className="text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[1.05] tracking-[-0.02em]"
          >
            Turn Every Call Into a Business Opportunity.
          </motion.h1>
          <motion.p variants={fade} className="mt-6 max-w-xl text-[clamp(1rem,1.6vw,1.125rem)] leading-relaxed text-muted">
            Manage your telecalling teams, distribute leads automatically, track employee performance and convert more
            enquiries into customers, all from one workspace.
          </motion.p>

          <motion.div variants={fade} className="mt-9 flex flex-wrap gap-3">
            <Link to="/signup" className="inline-flex items-center gap-2 rounded-lg bg-blue px-5 py-3 font-semibold text-white transition-colors hover:bg-navy">
              Get Started <ArrowRight size={18} aria-hidden />
            </Link>
            <Link to="/contact?topic=demo" className="inline-flex items-center rounded-lg border border-line px-5 py-3 font-semibold text-navy transition-colors hover:border-navy">
              Book a Live Demo
            </Link>
          </motion.div>

          <motion.ul variants={fade} className="mt-8 space-y-2 text-sm text-navy">
            {benefits.map((b) => (
              <li key={b} className="flex items-center gap-2">
                <Check size={16} className="text-teal" aria-hidden /> {b}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        <DashboardPreview />
      </div>
    </section>
  )
}

const fade = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
}
