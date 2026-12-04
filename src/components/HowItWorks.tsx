const steps = [
  { title: 'Register your business', text: 'Enter your business details and choose a plan.' },
  { title: 'Add your telecalling team', text: 'Create telecaller accounts and share their sign-in details.' },
  { title: 'Upload or create your leads', text: 'Import Excel leads or add them one at a time, then choose how to assign them.' },
  { title: 'Review call activity', text: 'Review logged outcomes, follow-ups and individual call targets.' },
]

export function HowItWorks() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
        <h2 className="max-w-xl text-[clamp(1.875rem,3.5vw,2.75rem)] font-bold leading-tight tracking-[-0.01em]">
          Set up your calling workflow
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
