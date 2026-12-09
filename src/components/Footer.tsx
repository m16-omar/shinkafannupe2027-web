import { Link } from 'react-router-dom'
import { Mail, MessageCircle, Phone } from 'lucide-react'
import { ZONES } from '../data/content'
import { SITE } from '../config'
import { useAuth } from '../lib/auth'
import { Brand, NAV_LINKS } from './Navbar'
import { TriRule } from './ui'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  const { isSignedIn } = useAuth()
  return (
    <footer className="bg-navy-3 text-white">
      {/* Closing call to action */}
      <div className="container-x pt-16 sm:pt-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue to-navy-2 px-6 py-12 sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-red/40 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-bold tracking-[0.2em] text-white/70 uppercase">{SITE.values.join(' · ')}</p>
              <h2 className="display mt-3 text-4xl sm:text-5xl">Be part of the New Niger Renaissance.</h2>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              {isSignedIn ? (
                <Link to="/dashboard" className="btn btn-white">My dashboard</Link>
              ) : (
                <Link to="/join" className="btn btn-red">Register as a member</Link>
              )}
              <Link to="/get-involved" className="btn btn-glass">Volunteer</Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-4">
          <Brand light />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">
            Official campaign of {SITE.candidate} ({SITE.nickname}), {SITE.party} ({SITE.partyShort}) candidate for {SITE.office}.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            <li>
              <a href={`tel:${SITE.phoneIntl}`} className="flex items-center gap-3 text-white/80 hover:text-white">
                <Phone className="h-4 w-4 text-[#7cc0ff]" /> {SITE.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} className="flex items-center gap-3 text-white/80 hover:text-white">
                <Mail className="h-4 w-4 text-[#7cc0ff]" /> {SITE.email}
              </a>
            </li>
            <li>
              <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-white/80 hover:text-white">
                <MessageCircle className="h-4 w-4 text-[#7cc0ff]" /> WhatsApp the campaign
              </a>
            </li>
          </ul>
        </div>

        <div className="min-w-0 lg:col-span-3">
          <p className="text-xs font-bold tracking-[0.18em] text-white/45 uppercase">Explore</p>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm font-semibold lg:grid-cols-1">
            {NAV_LINKS.map((l) => (
              <li key={l.path}><Link to={l.path} className="text-white/80 hover:text-white">{l.name}</Link></li>
            ))}
            <li><Link to="/join" className="text-white/80 hover:text-white">Membership card</Link></li>
            <li><Link to="/verify" className="text-white/80 hover:text-white">Verify a card</Link></li>
            <li><Link to="/login" className="text-white/80 hover:text-white">Member login</Link></li>
          </ul>
        </div>

        <div className="sm:col-span-2 lg:col-span-5">
          <p className="text-xs font-bold tracking-[0.18em] text-white/45 uppercase">All 25 LGAs · 3 zones</p>
          <ul className="mt-5 grid gap-6 sm:grid-cols-3">
            {ZONES.map((z) => (
              <li key={z.code}>
                <p className="display text-xl">{z.name}</p>
                <p className="mt-2 text-xs leading-relaxed text-white/55">{z.lgas.join(', ')}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-x">
        <TriRule className="opacity-80" />
      </div>
      <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-white/45 sm:flex-row">
        <p>© {CURRENT_YEAR} {SITE.name}. All rights reserved.</p>
        <p>{SITE.party} · {SITE.partyMottos[0]}</p>
      </div>
    </footer>
  )
}
