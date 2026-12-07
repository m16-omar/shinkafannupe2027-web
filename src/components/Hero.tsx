import { site } from '../data/content'

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-10 md:grid-cols-2 md:pb-28 md:pt-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-harvest-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-harvest-500">
            <span className="h-1.5 w-1.5 rounded-full bg-harvest-500" />
            Launching {site.year}
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold leading-tight text-paddy-900 sm:text-5xl lg:text-6xl">
            {site.tagline}
          </h1>
          <p className="mt-5 max-w-lg text-lg text-paddy-800/80">
            Clean, stone-free, locally grown rice from the Niger floodplains,
            milled with care and delivered fresh to your table.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#products"
              className="rounded-full bg-paddy-700 px-6 py-3 font-semibold text-husk transition-colors hover:bg-paddy-800"
            >
              Explore our rice
            </a>
            <a
              href="#about"
              className="rounded-full border border-paddy-700/30 px-6 py-3 font-semibold text-paddy-800 transition-colors hover:border-paddy-700 hover:bg-paddy-50"
            >
              Our story
            </a>
          </div>
        </div>

        <HeroArt />
      </div>
    </section>
  )
}

// Decorative illustration: a rice bag over a field of paddy stalks.
// Swap for a real product photo when one is available.
function HeroArt() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md">
      <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-br from-paddy-600 to-paddy-900" />
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {/* sun */}
        <circle cx="300" cy="90" r="40" className="fill-harvest-400/90" />
        {/* stalks */}
        {Array.from({ length: 14 }).map((_, i) => {
          const x = 20 + i * 27
          const h = 120 + ((i * 37) % 60)
          return (
            <g key={i} className="fill-harvest-300/70 stroke-harvest-300/70">
              <line x1={x} y1={400} x2={x + 8} y2={400 - h} strokeWidth={3} />
              {[0, 1, 2, 3].map((k) => (
                <ellipse
                  key={k}
                  cx={x + 8 + (k % 2 ? 6 : -6)}
                  cy={400 - h + 10 + k * 14}
                  rx={3.5}
                  ry={8}
                  transform={`rotate(${k % 2 ? 30 : -30} ${x + 8 + (k % 2 ? 6 : -6)} ${400 - h + 10 + k * 14})`}
                />
              ))}
            </g>
          )
        })}
        {/* bag */}
        <g transform="translate(120 130)">
          <path d="M10 20 Q80 0 150 20 L160 230 Q80 250 0 230 Z" className="fill-husk" />
          <path d="M10 20 Q80 0 150 20 L148 40 Q80 22 12 40 Z" className="fill-harvest-400" />
          <text x="80" y="110" textAnchor="middle" className="fill-paddy-800 font-display" fontSize="22" fontWeight="700">
            Shinkafan
          </text>
          <text x="80" y="138" textAnchor="middle" className="fill-paddy-800 font-display" fontSize="22" fontWeight="700">
            Nupe
          </text>
          <rect x="40" y="160" width="80" height="26" rx="13" className="fill-paddy-700" />
          <text x="80" y="178" textAnchor="middle" className="fill-husk" fontSize="13" fontWeight="600">
            50 KG
          </text>
        </g>
      </svg>
    </div>
  )
}
