const steps = [
  { title: 'Register your business', text: 'Create your workspace and set your time zone and language.' },
  { title: 'Add your telecalling team', text: 'Invite telecallers and managers, with the access each role needs.' },
  { title: 'Upload or create your leads', text: 'Bring leads in from Excel or CSV, or add them one at a time.' },
  { title: 'Track performance and grow', text: 'Follow calls, follow-ups and conversions as they happen.' },
]

export function HowItWorks() {
  return (
    <section className="bg-mist py-24">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
        <h2 className="max-w-xl text-[clamp(1.875rem,3.5vw,2.75rem)] font-bold leading-tight tracking-[-0.01em]">
          Get your team up and running in minutes.
        </h2>
        <ol className="mt-14 grid gap-8 md:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="relative border-t-2 border-blue pt-6">
              <p className="font-display text-sm font-semibold text-blue">Step {i + 1}</p>
              <h3 className="mt-2 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
