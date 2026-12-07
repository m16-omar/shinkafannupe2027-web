import { stats, values } from '../data/content'
import SectionHeading from './SectionHeading'

export default function About() {
  return (
    <section id="about" className="scroll-mt-20 bg-white py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid gap-12 md:grid-cols-2 md:gap-16">
          <SectionHeading
            eyebrow="Our story"
            title="Grown by Nupe farmers, for every Nigerian table"
          />
          <div className="space-y-4 text-lg text-paddy-800/80">
            <p>
              For generations, the floodplains around Bida, Lapai and Mokwa have
              produced some of the finest rice in the country. Shinkafan Nupe brings
              that heritage to a modern, quality-controlled brand.
            </p>
            <p>
              We work directly with smallholder farmers, providing fair prices and
              support, and process every grain in clean, modern mills so you get
              rice that's stone-free and cooks beautifully.
            </p>
          </div>
        </div>

        <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-paddy-100 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-paddy-50 p-6 text-center">
              <dt className="text-sm text-paddy-800/70">{s.label}</dt>
              <dd className="mt-1 font-display text-3xl font-bold text-paddy-700">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {values.map((v) => (
            <div key={v.title} className="rounded-2xl border border-paddy-100 p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-harvest-100 text-harvest-500">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12l5 5L19 7" />
                </svg>
              </div>
              <h3 className="font-semibold text-paddy-900">{v.title}</h3>
              <p className="mt-2 text-paddy-800/75">{v.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
