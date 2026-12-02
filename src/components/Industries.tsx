import { Building2, Car, GraduationCap, Globe2, Headphones, Landmark, ShieldCheck, UserSearch } from 'lucide-react'

const industries = [
  { name: 'Real Estate', icon: Building2 },
  { name: 'Education', icon: GraduationCap },
  { name: 'Overseas Consultancies', icon: Globe2 },
  { name: 'Insurance', icon: ShieldCheck },
  { name: 'Recruitment', icon: UserSearch },
  { name: 'BPO and Call Centres', icon: Headphones },
  { name: 'Automobile Dealerships', icon: Car },
  { name: 'Financial Services', icon: Landmark },
]

export function Industries() {
  const row = [...industries, ...industries] // duplicated for a seamless loop
  return (
    <section id="industries" aria-labelledby="industries-title" className="border-y border-line bg-mist py-12">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
        <h2 id="industries-title" className="text-center text-xl font-semibold text-muted sm:text-2xl">
          Built for businesses that grow through conversations.
        </h2>
      </div>
      <div className="marquee mt-8 overflow-hidden" aria-label="Industries served">
        <ul className="marquee-track flex w-max gap-4">
          {row.map((ind, i) => {
            const Icon = ind.icon
            return (
              <li
                key={`${ind.name}-${i}`}
                aria-hidden={i >= industries.length}
                className="flex items-center gap-3 whitespace-nowrap rounded-lg border border-line bg-white px-5 py-3 text-sm font-medium"
              >
                <Icon size={18} className="text-teal" aria-hidden /> {ind.name}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
