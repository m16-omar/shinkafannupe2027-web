import { navLinks, site } from '../data/content'
import Logo from './Logo'

const currentYear = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="bg-paddy-900 text-paddy-100/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo light />
          <p className="mt-3 max-w-xs text-sm">{site.tagline}.</p>
        </div>
        <ul className="flex flex-wrap gap-6 text-sm">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="hover:text-harvest-300">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-5 py-5 text-sm">
          © {currentYear} {site.name}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
