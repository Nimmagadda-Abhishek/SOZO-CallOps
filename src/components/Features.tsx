import { ChartNoAxesColumn, FileSpreadsheet, PhoneCall, UsersRound } from 'lucide-react'

const features = [
  { title: 'Import and validate leads', description: 'Add a lead manually or import up to 200 records per Excel file. Search by name, mobile, or email.', icon: FileSpreadsheet },
  { title: 'Distribute work across your team', description: 'Split a batch evenly across telecallers or select a single assignee. Each caller sees their assigned leads.', icon: UsersRound },
  { title: 'Record call outcomes', description: 'Telecallers log Interested, Not interested, or Call again next to the lead they contacted.', icon: PhoneCall },
  { title: 'Review individual performance', description: 'See a seven-day call breakdown for each telecaller and set a daily target from their overview.', icon: ChartNoAxesColumn },
]

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-[1280px] px-5 py-20 lg:px-8 lg:py-24">
      <h2 className="max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">From a lead list to a working call queue</h2>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ title, description, icon: Icon }) => (
          <article key={title} className="rounded-2xl border border-line bg-white p-6 shadow-sm transition-colors hover:border-teal/40">
            <span className="mb-5 inline-flex rounded-xl bg-teal/10 p-3 text-teal"><Icon size={21} aria-hidden="true" /></span>
            <h3 className="font-bold tracking-tight">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
