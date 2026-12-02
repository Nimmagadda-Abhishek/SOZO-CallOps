import { motion } from 'framer-motion'

const problems = [
  'Leads scattered across Excel sheets.',
  'Multiple employees contacting the same customer.',
  'Missed follow-ups and lost opportunities.',
  'No visibility into employee productivity.',
  'Difficulty tracking actual conversions.',
  'Hours spent preparing manual reports.',
]

export function Problem() {
  return (
    <section className="mx-auto grid max-w-[1280px] gap-12 px-5 py-24 lg:grid-cols-2 lg:gap-20 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="text-[clamp(1.875rem,3.5vw,2.75rem)] font-bold leading-tight tracking-[-0.01em]">
          Your team is making calls. But are you tracking what matters?
        </h2>
      </motion.div>
      <ul className="divide-y divide-line border-y border-line">
        {problems.map((p, i) => (
          <motion.li
            key={p}
            initial={{ opacity: 0, x: 12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 0.45, delay: i * 0.05 }}
            className="py-5 text-[17px] text-navy"
          >
            {p}
          </motion.li>
        ))}
      </ul>
    </section>
  )
}
