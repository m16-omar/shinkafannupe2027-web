import { Link } from 'react-router-dom'
import { ArrowRight, Check, FileText, MapPin, Quote } from 'lucide-react'
import { DownloadManifesto } from '../components/DownloadManifesto'
import {
  ACROSTIC, BELIEFS, COVENANTS, ENVELOPE, GOVERNANCE_VALUES, MANIFESTO,  PREAMBLE, SEVEN_COMMITMENTS, WARD_PROJECTS, YEARS,
} from '../data/manifesto'
import { useTitle } from '../lib/useTitle'
import { usePillars } from '../lib/usePillars'
import { Chip, Icon, SectionHeading, TriRule } from '../components/ui'
import { SITE } from '../config'

export default function ManifestoPage() {
  useTitle('Manifesto: Niger Renaissance 2027')
  const pillars = usePillars()
  const total = ENVELOPE.reduce((s, e) => s + e.amount, 0)
  const max = Math.max(...ENVELOPE.map((e) => e.amount))

  return (
    <div>
      {/* Hero with cover */}
      <header className="bg-hero relative overflow-hidden text-white">
        <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <Chip dark>The manifesto · 2027–2031</Chip>
            <h1 className="display reveal mt-5 text-[2.7rem] sm:text-6xl lg:text-7xl">
              Niger <span className="text-gradient">Renaissance</span> 2027
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{MANIFESTO.subtitle}.</p>
            <p className="mt-4 font-semibold tracking-[0.08em] text-[#7cc0ff] uppercase">{MANIFESTO.tagline}</p>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-white/80">
              {MANIFESTO.lines.map((l) => <li key={l} className="font-semibold">{l}</li>)}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <DownloadManifesto />
              <a href="#pillars" className="btn btn-glass">Read the summary</a>
            </div>
          </div>
          <div className="min-w-0 lg:col-span-5">
            <a href={MANIFESTO.pdf} target="_blank" rel="noreferrer" className="group relative mx-auto block max-w-sm">
              <div className="absolute -inset-3 rotate-[3deg] rounded-[1.75rem] bg-gradient-to-br from-red/70 to-blue/70" aria-hidden="true" />
              <picture>
                <source srcSet="/assets/manifesto-cover.webp" type="image/webp" />
                <img src="/assets/manifesto-cover.jpg" alt="Cover of the Niger Renaissance 2027 manifesto" className="relative w-full rounded-[1.25rem] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6)] transition-transform duration-500 group-hover:-translate-y-1" />
              </picture>
              <span className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-navy shadow-[var(--shadow-soft)]">
                <FileText className="h-3.5 w-3.5 text-red" /> {MANIFESTO.pages} pages
              </span>
            </a>
          </div>
        </div>
      </header>

      {/* Preamble */}
      <section className="container-x py-16 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <Chip>The need for a new Niger</Chip>
            <div className="prose-sn mt-6">{PREAMBLE.map((p) => <p key={p}>{p}</p>)}</div>
          </div>
          <aside className="min-w-0 lg:col-span-5">
            <div className="card p-7">
              <Quote className="h-8 w-8 text-red" />
              <p className="mt-2 text-sm font-bold tracking-[0.14em] text-muted uppercase">We believe</p>
              <ul className="mt-4 grid gap-3">
                {BELIEFS.map((b) => <li key={b} className="flex gap-3 font-semibold text-navy"><Check className="mt-0.5 h-5 w-5 shrink-0 text-blue" /> {b}</li>)}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {/* Acrostic */}
      <section className="bg-white">
        <div className="container-x py-16 sm:py-24">
          <SectionHeading chip="Our philosophy" title="What NIGER RENAISSANCE stands for" align="center" />
          <div className="mt-12 grid gap-8 lg:grid-cols-[5fr_11fr]">
            {ACROSTIC.map((a) => (
              <div key={a.word}>
                <p className="display text-center text-2xl tracking-[0.3em] text-red lg:text-left">{a.word}</p>
                <ul className={`mt-4 grid gap-2 ${a.letters.length > 6 ? 'sm:grid-cols-2' : ''}`}>
                  {a.letters.map(([l, t], i) => (
                    <li key={i} className="flex items-center gap-3 rounded-2xl bg-paper px-3 py-2.5 ring-1 ring-line">
                      <span className="display grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy text-xl text-white">{l}</span>
                      <span className="font-semibold text-navy">{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="container-x py-16 sm:py-24">
        <SectionHeading chip="Five governance values" title="The principles we will govern by" />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {GOVERNANCE_VALUES.map((v) => (
            <li key={v.title} className="card p-6">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue text-white"><Icon name={v.icon} className="h-5 w-5" /></span>
              <h3 className="display mt-5 text-xl text-navy">{v.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{v.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Pillars */}
      <section id="pillars" className="bg-hero relative scroll-mt-20 overflow-hidden text-white">
        <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="container-x relative py-16 sm:py-24">
          <SectionHeading chip="Three strategic pillars" title="Our plan, pillar by pillar" dark intro="Every naira in the plan sits under one of three pillars, with governance reforms and a contingency reserve alongside." />
          <ul className="mt-12 grid gap-5 lg:grid-cols-3">
            {pillars.map((p) => (
              <li key={p.slug} id={p.slug} className="flex scroll-mt-24 flex-col rounded-[1.75rem] bg-white p-7 text-ink">
                <div className="flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-red text-white"><Icon name={p.icon} /></span>
                  <span className="display text-3xl text-navy">{p.envelope}</span>
                </div>
                <p className="mt-5 text-xs font-bold tracking-[0.14em] text-blue uppercase">Pillar {p.n}{p.commitment && ` · ${p.commitment}`}</p>
                <h3 className="display mt-1 text-2xl text-navy">{p.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{p.summary}</p>
                <dl className="mt-5 divide-y divide-line rounded-2xl bg-paper px-4 ring-1 ring-line">
                  {p.areas.map((a) => (
                    <div key={a.name} className="flex justify-between gap-3 py-2.5 text-sm"><dt className="text-ink">{a.name}</dt><dd className="font-bold text-navy tabular-nums">{a.amount}</dd></div>
                  ))}
                </dl>
                <ul className="mt-5 grid gap-2 text-sm">
                  {p.highlights.map((h) => <li key={h} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-blue" /> {h}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Money */}
      <section className="container-x py-16 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <Chip>Four-year framework</Chip>
            <h2 className="display mt-4 text-[2.2rem] text-navy sm:text-5xl">₦1.2 trillion,<br />accounted for</h2>
            <p className="mt-4 text-muted">{MANIFESTO.disclaimer}</p>
            <ol className="mt-8 grid gap-3">
              {YEARS.map((y, i) => (
                <li key={y.year} className="flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-line">
                  <span className="display grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky text-lg text-blue">{i + 1}</span>
                  <span className="min-w-0 flex-1"><span className="block font-bold text-navy">{y.year}</span><span className="block text-sm text-muted">{y.theme}</span></span>
                  <span className="font-bold text-navy tabular-nums">{y.amount}</span>
                </li>
              ))}
            </ol>
          </div>
          <figure className="card p-6 sm:p-8 lg:col-span-7">
            <figcaption>
              <p className="font-bold text-navy">Indicative envelope by area</p>
              <p className="text-sm text-muted">₦ billion, over four years · total ₦{total.toLocaleString()}bn</p>
            </figcaption>
            <ul className="mt-6 grid gap-4">
              {ENVELOPE.map((e) => (
                <li key={e.name}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-semibold text-ink">{e.name}</span>
                    <span className="font-bold text-navy tabular-nums">₦{e.amount}bn <span className="font-medium text-muted">· {Math.round((e.amount / total) * 100)}%</span></span>
                  </div>
                  <div className="mt-1.5 h-3 rounded-r bg-sky">
                    <div className="h-full rounded-r bg-blue" style={{ width: `${(e.amount / max) * 100}%` }} title={`${e.name}: ₦${e.amount}bn`} />
                  </div>
                </li>
              ))}
            </ul>
          </figure>
        </div>
      </section>

      {/* Ward initiative */}
      <section className="bg-white">
        <div className="container-x grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2">
          <div>
            <Chip>The grassroots prosperity programme</Chip>
            <h2 className="display mt-4 text-[2.2rem] text-navy sm:text-5xl">One impactful project in every ward</h2>
            <p className="mt-4 text-lg text-muted">No ward left behind. Each of the state's 274 political wards helps choose its most urgent project, delivered within four years.</p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {[['274', 'wards'], ['₦250m', 'per ward (average)'], ['₦68.5bn', 'ring-fenced']].map(([v, l]) => (
                <div key={l} className="rounded-2xl bg-paper p-4 text-center ring-1 ring-line">
                  <p className="display text-2xl text-navy sm:text-3xl">{v}</p>
                  <p className="mt-1 text-xs font-semibold text-muted">{l}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted">Ring-fenced within sector budgets, not added on top of the ₦1.2 trillion. Every project has a defined scope, approved cost, procurement record, timeline, implementing agency and community monitoring.</p>
          </div>
          <ul className="flex flex-wrap gap-2.5">
            {WARD_PROJECTS.map((w) => (
              <li key={w} className="inline-flex items-center gap-2 rounded-full bg-sky px-4 py-2.5 font-semibold text-navy"><MapPin className="h-4 w-4 text-red" /> {w}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Seven commitments */}
      <section className="container-x py-16 sm:py-24">
        <SectionHeading chip="2027" title="The seven commitments" align="center" />
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SEVEN_COMMITMENTS.map((c, i) => (
            <li key={c.title} className={`card p-6 ${i === 6 ? 'sm:col-span-2 lg:col-span-1' : ''}`}>
              <span className="display text-4xl text-red">{i + 1}</span>
              <h3 className="display mt-2 text-xl text-navy">{c.title}</h3>
              <p className="mt-2 text-sm text-muted">{c.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Covenant */}
      <section className="bg-white">
        <div className="container-x py-16 sm:py-24">
          <SectionHeading chip="Our governance covenant" title="Seven promises on how we will govern" />
          <ol className="mt-10 grid gap-x-10 gap-y-6 md:grid-cols-2">
            {COVENANTS.map((c, i) => (
              <li key={c.title} className="flex gap-4">
                <span className="display w-10 shrink-0 text-2xl text-blue">{['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][i]}</span>
                <div><h3 className="font-bold text-navy">{c.title}</h3><p className="mt-1 text-muted">{c.body}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Download */}
      <section className="container-x py-16 sm:py-20">
        <div className="bg-hero relative overflow-hidden rounded-[2rem] p-8 text-white sm:p-12">
          <TriRule className="absolute inset-x-0 top-0 rounded-none" />
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="display text-3xl sm:text-4xl">Read the full manifesto</h2>
              <p className="mt-2 max-w-xl text-white/75">All {MANIFESTO.pages} pages: every programme, budget line, financing source and target. Share it with your ward.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <DownloadManifesto className="btn btn-white" label="Download" />
              <Link to="/join" className="btn btn-red">Become a member <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
          <p className="mt-6 text-xs text-white/50">{SITE.candidate} · {SITE.party} · Niger State Governorship 2027</p>
        </div>
      </section>
    </div>
  )
}
