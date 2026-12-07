import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Check, ChevronRight } from 'lucide-react'
import { AGENDA } from '../data/content'
import { fetchAgenda } from '../services/api'
import { useContent } from '../lib/useContent'
import { useTitle } from '../lib/useTitle'
import { Chip, Icon, PageHero } from '../components/ui'

export default function AgendaPage() {
  useTitle('Agenda')
  const pillars = useContent('agenda', fetchAgenda, AGENDA)
  const [params, setParams] = useSearchParams()
  const active = pillars.find((p) => p.slug === params.get('p')) ?? pillars[0]
  const index = pillars.indexOf(active)

  const select = (slug: string) => {
    setParams({ p: slug }, { replace: true, preventScrollReset: true })
    // On phones the detail sits below the list — bring it into view.
    if (window.matchMedia('(max-width: 1023px)').matches) {
      requestAnimationFrame(() => document.getElementById('pillar-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }
  }

  return (
    <div>
      <PageHero
        chip="The agenda"
        title={<>Birthing a New<br /><span className="text-gradient">Niger Renaissance</span></>}
        intro={`${pillars.length} priorities for security, farming, schools, health, infrastructure and enterprise across all 25 local governments.`}
      />

      <section className="container-x py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-12">
          <nav className="lg:col-span-4" aria-label="Agenda priorities">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:sticky lg:top-28 lg:grid-cols-1">
              {pillars.map((p) => {
                const isActive = p.slug === active.slug
                return (
                  <li key={p.slug}>
                    <button
                      type="button"
                      onClick={() => select(p.slug)}
                      aria-current={isActive}
                      className={`group flex w-full min-w-0 items-center gap-3 rounded-2xl p-3.5 text-left transition-all lg:p-4 ${
                        isActive ? 'bg-navy text-white shadow-[var(--shadow-lift)]' : 'bg-white text-ink ring-1 ring-line hover:ring-blue/40'
                      }`}
                    >
                      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${isActive ? 'bg-white/15 text-white' : 'bg-sky text-blue'}`}>
                        <Icon name={p.icon} className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1 text-[0.86rem] leading-snug font-bold sm:text-sm">{p.title}</span>
                      <ChevronRight className={`hidden h-4 w-4 shrink-0 lg:block ${isActive ? 'opacity-80' : 'opacity-30'}`} />
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>

          <article key={active.slug} id="pillar-detail" className="reveal min-w-0 scroll-mt-24 lg:col-span-8">
            <div className="card overflow-hidden">
              <div className="bg-hero relative p-7 text-white sm:p-10">
                <span className="display absolute top-4 right-6 text-7xl text-white/10 sm:text-8xl">{String(active.order).padStart(2, '0')}</span>
                <Chip dark>Priority {index + 1} of {pillars.length}</Chip>
                <h2 className="display relative mt-5 text-[2.1rem] sm:text-5xl">{active.title}</h2>
                <p className="relative mt-5 max-w-2xl text-lg leading-relaxed text-white/85">{active.summary}</p>
              </div>
              <div className="p-7 sm:p-10">
                <p className="text-lg leading-relaxed text-ink/85">{active.fullContent}</p>
                {active.keyTargets.length > 0 && (
                  <>
                    <h3 className="mt-10 text-xs font-bold tracking-[0.16em] text-blue uppercase">Our commitments</h3>
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                      {active.keyTargets.map((t) => (
                        <li key={t} className="flex gap-3 rounded-2xl bg-paper p-4 ring-1 ring-line">
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue text-white"><Check className="h-3.5 w-3.5" /></span>
                          <span className="font-semibold text-ink">{t}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                  <Link to="/join" className="btn btn-red">Back this agenda <ArrowRight className="h-4 w-4" /></Link>
                  {index < pillars.length - 1 && (
                    <button type="button" onClick={() => select(pillars[index + 1].slug)} className="btn btn-ghost">
                      Next: {pillars[index + 1].title}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="bg-white">
        <div className="container-x flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
          <div>
            <h2 className="display text-3xl text-navy sm:text-4xl">Have an idea for Niger State?</h2>
            <p className="mt-2 text-muted">This agenda grows with the people. Tell us what matters in your community.</p>
          </div>
          <Link to="/contact?topic=feedback" className="btn btn-navy">Share your ideas</Link>
        </div>
      </section>
    </div>
  )
}
