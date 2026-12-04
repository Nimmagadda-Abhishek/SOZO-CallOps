import { Link } from 'react-router-dom'
import { company, navLinks } from '../config/site'
import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="public-footer border-t border-line">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted">{company.tagline}</p>
          <p className="mt-6 text-xs text-muted">A product by {company.legalName}.</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Explore</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            {navLinks.map((l) => (
              <li key={l.href}><a href={`/${l.href}`} className="hover:text-navy">{l.label}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Get in touch</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li><Link to="/contact" className="hover:text-navy">Contact Us</Link></li>
            <li><Link to="/contact?topic=demo" className="hover:text-navy">Book a Demo</Link></li>
            <li><Link to="/terms-and-conditions" className="hover:text-navy">Terms and Conditions</Link></li>
            <li><Link to="/refund-policy" className="hover:text-navy">Refund Policy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-[1280px] px-5 py-5 text-xs text-muted lg:px-8">
          © {company.year} {company.legalName}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
