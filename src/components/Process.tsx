import { processSteps } from '../data/content'
import SectionHeading from './SectionHeading'

export default function Process() {
  return (
    <section id="process" className="scroll-mt-20 bg-paddy-800 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeading
          eyebrow="Farm to table"
          title="How every grain reaches you"
          description="A short, careful journey from the riverbank fields to your kitchen."
          light
        />

        <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((step, i) => (
            <li key={step.title} className="relative rounded-2xl bg-paddy-700/50 p-6 ring-1 ring-white/10">
              <span className="font-display text-5xl font-bold text-harvest-400/90">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-4 text-xl font-semibold text-husk">{step.title}</h3>
              <p className="mt-2 text-paddy-100/75">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
