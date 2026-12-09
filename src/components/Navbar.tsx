import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowRight, Menu, Phone, UserRound, X } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { SITE } from '../config'

export const NAV_LINKS = [
  { name: 'My Declaration', path: '/declaration' },
  { name: 'Manifesto', path: '/manifesto' },
  { name: 'Tour', path: '/tour' },
  { name: 'Elections', path: '/elections' },
  { name: 'News', path: '/news' },
  { name: 'Gallery', path: '/gallery' },
  { name: 'Get Involved', path: '/get-involved' },
  { name: 'Contact', path: '/contact' },
]

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <img src="/assets/adp-logo.png" alt="" className="h-11 w-11 rounded-full bg-white object-contain p-0.5 shadow-sm ring-1 ring-black/5" />
      <span className="leading-none">
        <span className={`display block text-[1.18rem] ${light ? 'text-white' : 'text-navy'}`}>Shinkafan Nupe</span>
        <span className={`mt-1 block text-[0.66rem] font-bold tracking-[0.18em] uppercase ${light ? 'text-white/60' : 'text-muted'}`}>
          2027 · Niger State · <span className="text-red">ADP</span>
        </span>
      </span>
    </span>
  )
}

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  const { isSignedIn } = useAuth()

  // Close the menu and jump to the top on every route change.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const close = () => setIsOpen(false)

  return (
    <>
      <div className="hidden bg-navy-3 text-white/80 lg:block">
        <div className="container-x flex h-9 items-center justify-between text-xs font-semibold tracking-wide">
          <span>{SITE.slogan} · Governorship 2027</span>
          <a href={`tel:${SITE.phoneIntl}`} className="flex items-center gap-1.5 hover:text-white">
            <Phone className="h-3.5 w-3.5" /> {SITE.phoneDisplay}
          </a>
        </div>
      </div>

      <nav
        className={`sticky top-0 z-50 transition-[background-color,box-shadow] duration-300 ${
          scrolled || isOpen ? 'bg-white/90 shadow-[0_1px_0_rgb(14_27_44/0.06),0_10px_30px_-20px_rgb(14_27_44/0.3)] backdrop-blur-xl' : 'bg-white'
        }`}
        aria-label="Main"
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-4">
          <Link to="/" onClick={close} aria-label={`${SITE.name} — home`} className="shrink-0">
            <Brand />
          </Link>

          <div className="hidden items-center gap-0.5 xl:flex">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `rounded-full px-2.5 py-2 text-[0.88rem] font-semibold whitespace-nowrap transition-colors 2xl:px-3.5 2xl:text-[0.92rem] ${
                    isActive ? 'bg-sky text-blue-dark' : 'text-ink/75 hover:bg-paper hover:text-navy'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {isSignedIn ? (
              <Link to="/dashboard" onClick={close} className="btn btn-navy btn-sm hidden sm:inline-flex">
                <UserRound className="h-4 w-4" /> My dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={close} className="btn btn-ghost btn-sm hidden !px-3 xl:inline-flex" aria-label="Log in">
                  <UserRound className="h-4 w-4" /><span className="hidden 2xl:inline">Log in</span>
                </Link>
                <Link to="/join" onClick={close} className="btn btn-red btn-sm hidden sm:inline-flex">
                  Become a member
                </Link>
              </>
            )}
            <button
              type="button"
              onClick={() => setIsOpen((v) => !v)}
              className="grid h-11 w-11 place-items-center rounded-full bg-paper text-navy ring-1 ring-line xl:hidden"
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu — outside <nav>: its backdrop-blur would trap `fixed` children */}
      {isOpen && (
        <div className="bg-hero fixed inset-x-0 top-[72px] bottom-0 z-40 flex flex-col overflow-y-auto text-white xl:hidden">
          <div className="container-x flex flex-1 flex-col py-6">
            {[{ name: 'Home', path: '/' }, ...NAV_LINKS].map((link, i) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/'}
                onClick={close}
                style={{ animationDelay: `${i * 35}ms` }}
                className={({ isActive }) =>
                  `reveal display flex items-center justify-between border-b border-white/10 py-3.5 text-[1.7rem] ${isActive ? 'text-[#7cc0ff]' : ''}`
                }
              >
                {link.name}
                <ArrowRight className="h-5 w-5 opacity-40" />
              </NavLink>
            ))}
            <div className="mt-8 grid gap-3">
              {isSignedIn ? (
                <Link to="/dashboard" onClick={close} className="btn btn-red w-full">My dashboard</Link>
              ) : (
                <>
                  <Link to="/join" onClick={close} className="btn btn-red w-full">Become a member</Link>
                  <Link to="/login" onClick={close} className="btn btn-glass w-full">Log in</Link>
                </>
              )}
              <a href={`tel:${SITE.phoneIntl}`} className="btn btn-glass w-full">
                <Phone className="h-4 w-4" /> {SITE.phoneDisplay}
              </a>
            </div>
            <p className="mt-auto pt-10 text-sm font-semibold tracking-[0.2em] text-white/50 uppercase">{SITE.values.join(' · ')}</p>
          </div>
        </div>
      )}
    </>
  )
}
