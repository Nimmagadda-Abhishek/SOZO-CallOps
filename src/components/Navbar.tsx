import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { navLinks } from '../config/site'
import { Logo } from './Logo'

export function Navbar({ onLandingPage = true }: { onLandingPage?: boolean }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const home = onLandingPage ? '' : '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-200 ${
        scrolled ? 'border-line bg-white/85 backdrop-blur-md' : 'border-transparent bg-white'
      }`}
    >
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-5 lg:px-8">
        <a href={`${home}#top`} aria-label="SOZO CallOps home"><Logo /></a>

        <ul className="hidden items-center gap-5 lg:flex xl:gap-8">
          {navLinks.map((l) => (
            <li key={l.href}>
              <a href={home + l.href} className="text-sm font-medium text-muted transition-colors hover:text-navy">{l.label}</a>
            </li>
          ))}
          <li><NavLink to="/contact" end className="text-sm font-medium text-muted transition-colors hover:text-navy aria-[current=page]:text-blue">Contact Us</NavLink></li>
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          <Link to="/owner/login" className="px-3 py-2 text-sm font-medium text-navy hover:text-blue">Login</Link>
          <Link to="/contact?topic=demo" className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-navy transition-colors hover:border-navy">Book a Demo</Link>
          <Link to="/signup" className="rounded-lg bg-blue px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy">Get Started</Link>
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg text-navy lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-white px-5 pb-6 pt-2 lg:hidden">
          {navLinks.map((l) => (
            <a key={l.href} href={home + l.href} onClick={() => setOpen(false)} className="block border-b border-line py-3 font-medium text-navy">{l.label}</a>
          ))}
          <NavLink to="/contact" end onClick={() => setOpen(false)} className="block border-b border-line py-3 font-medium text-navy aria-[current=page]:text-blue">Contact Us</NavLink>
          <div className="mt-4 grid gap-3">
            <Link to="/owner/login" onClick={() => setOpen(false)} className="rounded-lg border border-line py-3 text-center font-medium">Login</Link>
            <Link to="/contact?topic=demo" onClick={() => setOpen(false)} className="rounded-lg border border-line py-3 text-center font-medium">Book a Demo</Link>
            <Link to="/signup" onClick={() => setOpen(false)} className="rounded-lg bg-blue py-3 text-center font-semibold text-white">Get Started</Link>
          </div>
        </div>
      )}
    </header>
  )
}
