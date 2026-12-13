import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { FiMenu, FiX } from 'react-icons/fi'
import { navLinks, profile } from '../data/site'
import { asset } from '../lib/assets'
import { btn, cn } from '../lib/styles'
import ThemeToggle from './ThemeToggle'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [pill, setPill] = useState({ left: 0, width: 0, ready: false })
  const listRef = useRef(null)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  // Positionne la pastille bleu marine sur la page active.
  const measurePill = useCallback(() => {
    const list = listRef.current
    if (!list) return
    const active = list.querySelector('[aria-current="page"]')
    // Pas de page active (ou pas encore mesurable) : on garde l'état précédent
    // pour éviter que la pastille disparaisse pendant une transition.
    if (!active || !active.offsetWidth) return
    setPill({ left: active.offsetLeft, width: active.offsetWidth, ready: true })
  }, [])

  useLayoutEffect(() => {
    measurePill()
    const frame = window.requestAnimationFrame(measurePill)
    const settle = window.setTimeout(measurePill, 260)
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(settle)
    }
  }, [measurePill, pathname, scrolled, open])

  useEffect(() => {
    window.addEventListener('resize', measurePill)
    if (document.fonts?.ready) document.fonts.ready.then(measurePill).catch(() => {})
    return () => window.removeEventListener('resize', measurePill)
  }, [measurePill])

  return (
    <header className="no-print fixed inset-x-0 top-0 z-50">
      <div
        className={cn(
          'mx-auto w-full max-w-7xl px-3 transition-all duration-300 sm:px-5 lg:px-8',
          scrolled ? 'pt-2 md:pt-2.5' : 'pt-3 md:pt-5',
        )}
      >
        <div className="relative flex items-center justify-between gap-3">
          <Link
            to="/"
            className="group flex items-center gap-2.5 rounded-xl focus-visible:outline-none"
            aria-label="Accueil — TCHALLA Obafemi Gérard"
          >
            <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl border border-white/70 bg-white/80 shadow-sm transition group-hover:-translate-y-0.5 dark:border-white/10 dark:bg-white/5">
              <img src={asset(profile.logo)} alt="" className="h-8 w-8 object-contain" aria-hidden="true" />
            </span>
            <span className="hidden text-sm font-extrabold tracking-tight text-gray-900 sm:block dark:text-white">
              Obafemi<span className="text-[#0b1f4d] dark:text-[#60a5fa]">_dev</span>
            </span>
          </Link>

          {/* Capsule vitrée centrée (desktop) */}
          <nav
            aria-label="Navigation principale"
            className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block"
          >
            <ul
              ref={listRef}
              className={cn(
                'pointer-events-auto relative flex items-center gap-0.5 rounded-full border border-white/70 bg-white/65 shadow-xl shadow-[#0b1f4d]/10 backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl dark:border-white/10 dark:bg-night/60 dark:shadow-black/40',
                scrolled ? 'p-1' : 'p-1.5',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'absolute bottom-1 left-0 top-1 rounded-full bg-[#0b1f4d] shadow-md shadow-[#0b1f4d]/30 transition-[transform,width,opacity] duration-300 ease-out dark:bg-[#60a5fa]',
                  pill.ready ? 'opacity-100' : 'opacity-0',
                )}
                style={{ width: pill.width, transform: `translateX(${pill.left}px)` }}
              />
              {navLinks.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) =>
                      cn(
                        'relative z-10 inline-flex items-center rounded-full px-3 py-2 text-[13px] font-semibold tracking-tight transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b1f4d] focus-visible:ring-offset-2 focus-visible:ring-offset-white xl:px-3.5 dark:focus-visible:ring-[#60a5fa] dark:focus-visible:ring-offset-night',
                        isActive
                          ? 'text-white dark:text-[#040c1c]'
                          : 'text-gray-600 hover:-translate-y-px hover:text-[#0b1f4d] dark:text-gray-300 dark:hover:text-[#60a5fa]',
                      )
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/contact" className={cn(btn('primary', 'sm'), 'hidden xl:inline-flex')}>
              Me contacter
            </Link>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200/70 bg-white/70 text-xl text-gray-700 shadow-sm transition hover:-translate-y-0.5 hover:border-[#0b1f4d]/30 hover:text-[#0b1f4d] lg:hidden dark:border-white/10 dark:bg-white/5 dark:text-gray-200 dark:hover:border-[#60a5fa]/40 dark:hover:text-[#60a5fa]"
            >
              {open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div
          id="mobile-menu"
          className={cn(
            'overflow-hidden transition-all duration-300 ease-out lg:hidden',
            open ? 'max-h-[30rem] opacity-100' : 'max-h-0 opacity-0',
          )}
        >
          <div className="mt-2 rounded-2xl border border-white/70 bg-white/95 p-2 shadow-2xl shadow-[#0b1f4d]/15 backdrop-blur-xl dark:border-white/10 dark:bg-night-soft/95">
            <ul className="flex flex-col gap-0.5">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) =>
                      cn(
                        'block rounded-xl px-4 py-3 text-sm font-semibold transition-colors',
                        isActive
                          ? 'bg-[#0b1f4d] text-white dark:bg-[#60a5fa] dark:text-[#040c1c]'
                          : 'text-gray-700 hover:bg-[#0b1f4d]/5 hover:text-[#0b1f4d] dark:text-gray-200 dark:hover:bg-white/5 dark:hover:text-[#60a5fa]',
                      )
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <Link to="/contact" className={cn(btn('primary', 'md'), 'mt-2 w-full')}>
              Me contacter
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
