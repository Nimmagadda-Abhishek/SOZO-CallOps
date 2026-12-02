import { Navbar } from '../components/Navbar'
import { Hero } from '../components/Hero'
import { Industries } from '../components/Industries'
import { Problem } from '../components/Problem'
import { Distribution } from '../components/Distribution'
import { Features } from '../components/Features'
import { HowItWorks } from '../components/HowItWorks'
import { Pricing } from '../components/Pricing'
import { Faq } from '../components/Faq'
import { FinalCta } from '../components/FinalCta'
import { Footer } from '../components/Footer'

export function LandingPage() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <Navbar />
      <main id="main">
        <Hero />
        <Industries />
        <Problem />
        <Distribution />
        <Features />
        <HowItWorks />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  )
}
