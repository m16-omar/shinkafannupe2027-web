import { products } from '../data/content'
import SectionHeading from './SectionHeading'

export default function Products() {
  return (
    <section id="products" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeading
          eyebrow="Our rice"
          title="A grain for every pot"
          description="Three varieties, each milled for the dishes you love."
          center
        />

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {products.map((p) => (
            <article
              key={p.name}
              className="group relative flex flex-col rounded-3xl bg-white p-7 shadow-sm ring-1 ring-paddy-100 transition-shadow hover:shadow-lg"
            >
              {p.badge && (
                <span className="absolute right-5 top-5 rounded-full bg-harvest-400 px-3 py-1 text-xs font-semibold text-paddy-900">
                  {p.badge}
                </span>
              )}
              <div className="mb-6 flex h-36 items-center justify-center rounded-2xl bg-gradient-to-br from-paddy-50 to-harvest-100">
                <GrainCluster />
              </div>
              <h3 className="font-display text-2xl font-bold text-paddy-900">{p.name}</h3>
              <p className="mt-3 flex-1 text-paddy-800/75">{p.description}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {p.sizes.map((size) => (
                  <span
                    key={size}
                    className="rounded-full border border-paddy-200 px-3 py-1 text-sm font-medium text-paddy-700"
                  >
                    {size}
                  </span>
                ))}
              </div>
              <a
                href="#contact"
                className="mt-6 inline-flex items-center gap-1.5 font-semibold text-paddy-700 hover:text-harvest-500"
              >
                Order this rice
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function GrainCluster() {
  const grains = [
    [50, 40, -20], [70, 50, 15], [60, 70, -40], [85, 35, 40], [40, 62, 25],
    [80, 72, -10], [100, 55, 30], [30, 45, -50], [95, 80, 5], [55, 90, 50],
  ]
  return (
    <svg viewBox="0 0 130 120" className="h-24 w-24" aria-hidden="true">
      {grains.map(([x, y, r], i) => (
        <ellipse
          key={i}
          cx={x}
          cy={y}
          rx={5}
          ry={12}
          transform={`rotate(${r} ${x} ${y})`}
          className={i % 3 === 0 ? 'fill-harvest-300' : 'fill-white stroke-harvest-300'}
          strokeWidth={1.5}
        />
      ))}
    </svg>
  )
}
