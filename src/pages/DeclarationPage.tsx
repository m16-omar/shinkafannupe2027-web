import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Factory, GraduationCap, Info, MapPin, MessageCircle, ShieldCheck, X } from 'lucide-react'
import { SITE, whatsappShare } from '../config'
import { useTitle } from '../lib/useTitle'
import { Chip, TriRule } from '../components/ui'
import { DownloadManifesto } from '../components/DownloadManifesto'
import * as D from '../data/declaration'

/*
 * About · My Declaration. The candidate's declaration, word for word (src/data/declaration.ts),
 * laid out as chapters with a reading rail, shareable pull quotes and a few interactive pieces.
 */

const PAGE_URL = `${SITE.url}/about`
const shareText = (q: string) => `“${q}”\n\n${SITE.candidate} (${SITE.nickname}), A Personal Declaration to the People of Niger State\n${PAGE_URL}`
const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

export default function DeclarationPage() {
  useTitle('About · My Declaration')
  useReveal()
  const active = useActiveChapter()

  return (
    <div className="relative">
      <ReadingProgress />
      <ChapterRail active={active} />

      <Hero />
      <Introduction />

      <Section id="journey" tone="paper">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-5">
            <div className="lg:sticky lg:top-36">
              <Photo src="makanta-1" className="aspect-[20/21]" />
              <p className="mt-4 text-sm font-semibold text-muted">{SITE.candidate} · {SITE.nickname}</p>
            </div>
          </div>
          <div className="min-w-0 lg:col-span-7">
            <ChapterHead n={1} chapter={D.JOURNEY} />
            <Paras paras={D.JOURNEY.paras} />
          </div>
        </div>
      </Section>

      <Section id="conviction" tone="navy">
        <div className="max-w-3xl">
          <ChapterHead n={2} chapter={D.CONVICTION} dark />
          <Paras paras={D.CONVICTION.paras} dark />
        </div>
        <ul className="mt-14 grid gap-4 md:grid-cols-3">
          {D.DOES_NOT_NEED.map((line, i) => {
            const [who, need] = line.split(' does not need ')
            return (
              <li key={line} data-reveal style={delay(i * 120)} className="rounded-[1.5rem] border border-white/12 bg-white/[0.05] p-7">
                <p className="display text-2xl text-white sm:text-3xl">{who}</p>
                <p className="mt-4 text-lg leading-snug text-white/70">
                  does not need <span className="font-semibold text-[#ff8a84] line-through decoration-2">{need.replace(/\.$/, '')}</span>.
                </p>
              </li>
            )
          })}
        </ul>
        <p data-reveal className="display mt-14 max-w-4xl text-4xl text-white sm:text-6xl">
          Niger State needs <span className="text-gradient">solutions</span>, not slogans without substance.
        </p>
      </Section>

      <Vision />

      <Section id="approach" tone="paper">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-7">
            <ChapterHead n={4} chapter={D.APPROACH} />
            <Paras paras={D.APPROACH.paras} />
          </div>
          <div className="min-w-0 lg:col-span-5">
            <figure data-reveal className="card p-7 lg:sticky lg:top-36">
              <figcaption className="text-[0.95rem] leading-relaxed text-ink">{D.PRECEDENCE_SENTENCE}</figcaption>
              <ul className="mt-6 divide-y divide-line">
                {D.PRECEDENCE.map(([win, lose]) => (
                  <li key={win} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-4">
                    <span className="display text-xl text-navy capitalize sm:text-2xl">{win}</span>
                    <span className="text-xs font-bold tracking-[0.14em] text-muted uppercase">over</span>
                    <span className="text-base text-muted capitalize line-through decoration-red/60 sm:text-lg">{lose}</span>
                  </li>
                ))}
              </ul>
            </figure>
          </div>
        </div>

        <div className="mt-20">
          <p data-reveal className="text-lg font-semibold text-ink">{D.VALUES_LEAD}</p>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {D.VALUES.map((v, i) => (
              <li key={v} data-reveal style={delay(i * 120)} className="group relative overflow-hidden rounded-[1.75rem] bg-navy px-7 pt-16 pb-8 text-white">
                <span className="display pointer-events-none absolute -top-4 right-4 text-[7rem] text-white/[0.06] transition-colors group-hover:text-red/40" aria-hidden="true">0{i + 1}</span>
                <p className="display relative text-[2.1rem] tracking-tight sm:text-4xl lg:text-[2.6rem]">{v}</p>
                <TriRule className="relative mt-5 w-16" />
              </li>
            ))}
          </ol>
          <p data-reveal className="mt-6 max-w-3xl text-muted">{D.VALUES_CLOSE}</p>
        </div>
      </Section>

      <Section id="philosophy" tone="white">
        <div className="max-w-3xl">
          <ChapterHead n={5} chapter={D.PHILOSOPHY} />
          <Paras paras={D.PHILOSOPHY.paras} />
        </div>
        <figure data-reveal className="mt-12 overflow-hidden rounded-[2rem] border border-line">
          <div className="grid md:grid-cols-2">
            <div className="bg-sky p-8 sm:p-12">
              <span className="inline-flex items-center gap-2 rounded-full bg-blue px-3 py-1 text-xs font-bold tracking-[0.12em] text-white uppercase"><Check className="h-3.5 w-3.5" /> Yes</span>
              <p className="display mt-6 text-6xl text-navy sm:text-7xl">Hammayya</p>
              <p className="mt-3 text-xl font-semibold text-blue-dark">constructive engagement</p>
            </div>
            <div className="bg-white p-8 sm:p-12">
              <span className="inline-flex items-center gap-2 rounded-full bg-red/10 px-3 py-1 text-xs font-bold tracking-[0.12em] text-red uppercase"><X className="h-3.5 w-3.5" /> Not</span>
              <p className="display mt-6 text-6xl text-ink/25 line-through decoration-red decoration-4 sm:text-7xl">Adawa</p>
              <p className="mt-3 text-xl font-semibold text-muted">hostility</p>
            </div>
          </div>
          <figcaption className="border-t border-line bg-paper px-8 py-5 text-lg font-semibold text-navy sm:px-12">{D.PHILOSOPHY_LINE}</figcaption>
        </figure>
        <div className="mt-12 max-w-3xl">
          <Paras paras={[D.PHILOSOPHY_REST[0], D.PHILOSOPHY_REST[1], { quote: D.PHILOSOPHY_REST[2] }, D.PHILOSOPHY_REST[3]]} />
        </div>
      </Section>

      <Section id="covenant" tone="navy">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-7">
            <ChapterHead n={6} chapter={D.COVENANT} dark />
            <Paras paras={D.COVENANT.paras} dark />
          </div>
          <div className="min-w-0 lg:col-span-5">
            <div data-reveal className="rounded-[1.75rem] bg-white p-7 text-ink sm:p-9 lg:sticky lg:top-36">
              <p className="display text-3xl text-navy">{D.FUTURE_LEAD}</p>
              <ul className="mt-5 space-y-3">
                {D.FUTURE_CLAUSES.map((c, i) => (
                  <li key={c} data-reveal style={delay(i * 90)} className="flex gap-3 text-[1.02rem] leading-snug">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue text-white"><Check className="h-3.5 w-3.5" /></span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Section>

      <Section id="faith" tone="paper">
        <div className="mx-auto max-w-3xl text-center">
          <Photo src="makanta-3" className="mx-auto aspect-square !w-36 rounded-full sm:!w-44" round />
          <div className="mt-8"><ChapterHead n={7} chapter={D.FAITH} center /></div>
          <div className="mx-auto max-w-2xl text-left"><Paras paras={D.FAITH.paras} /></div>
        </div>
      </Section>

      <Section id="people" tone="white">
        <div className="max-w-3xl">
          <ChapterHead n={8} chapter={D.PEOPLE} />
          <Paras paras={D.PEOPLE.paras} />
        </div>
        <blockquote data-reveal className="mt-12 border-l-4 border-red pl-6 sm:pl-10">
          <p className="text-lg font-semibold text-muted">{D.THE_QUESTION_LEAD}</p>
          <p className="display mt-3 max-w-5xl text-3xl text-navy sm:text-5xl">{D.THE_QUESTION}</p>
          <ShareQuote text={D.THE_QUESTION} className="mt-6" />
        </blockquote>
        <p data-reveal className="mt-12 max-w-3xl text-xl font-semibold text-ink">{D.INVITATION}</p>

        <figure data-reveal className="mt-10 rounded-[2rem] bg-paper p-6 sm:p-10">
          <figcaption className="max-w-3xl text-[1.05rem] leading-relaxed text-ink">{D.REPLACE_SENTENCE}</figcaption>
          <ul className="mt-8 grid gap-3">
            {D.REPLACE.map(([from, to], i) => (
              <li key={from} data-reveal style={delay(i * 100)} className="grid items-center gap-2 rounded-2xl bg-white p-4 shadow-[var(--shadow-soft)] sm:grid-cols-[1fr_auto_1.4fr] sm:gap-6 sm:p-5">
                <span className="text-lg text-muted line-through decoration-red/70 first-letter:uppercase">{from}</span>
                <ArrowRight className="hidden h-5 w-5 text-red sm:block" aria-label="replaced with" />
                <span className="display text-2xl text-navy first-letter:uppercase">{to}</span>
              </li>
            ))}
          </ul>
        </figure>
        <p data-reveal className="display mt-12 max-w-4xl text-3xl text-navy sm:text-4xl">{D.PEOPLE_CLOSE}</p>
      </Section>

      <Signed />
    </div>
  )
}

/* ------------------------------------------------------------------ hero & intro */

function Hero() {
  return (
    <header id="moment" className="bg-hero relative scroll-mt-28 overflow-hidden text-white">
      <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="container-x relative grid items-end gap-10 pt-14 lg:grid-cols-12 lg:pt-20">
        <div className="pb-14 lg:col-span-7 lg:pb-24">
          <Chip dark>About · My Declaration</Chip>
          <p className="mt-6 text-xs font-bold tracking-[0.2em] text-white/60 uppercase sm:text-sm">{D.DECLARATION_TITLE}</p>
          <h1 className="display reveal mt-3 text-[3rem] leading-[0.95] sm:text-7xl lg:text-[5.5rem]">
            Niger Renaissance <span className="text-gradient">2027</span>
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-white/75">{D.PREAMBLE}</p>
          <p className="display mt-10 text-4xl text-white sm:text-6xl">
            <span className="relative inline-block">
              {D.MOMENT}
              <span className="underline-grow absolute -bottom-2 left-0 h-1.5 w-full rounded-full bg-red" aria-hidden="true" />
            </span>
          </p>
          <a href="#introduction" className="mt-12 inline-flex items-center gap-2 text-sm font-bold text-white/70 hover:text-white">
            Read the declaration <ArrowRight className="h-4 w-4 rotate-90" />
          </a>
        </div>
        <div className="relative hidden self-end lg:col-span-5 lg:block">
          <div className="absolute inset-x-6 bottom-0 h-3/4 rounded-t-[12rem] bg-white/[0.06]" aria-hidden="true" />
          <img src="/assets/candidate-cutout.webp" alt={SITE.candidate} className="relative mx-auto max-h-[38rem] w-auto object-contain object-bottom" />
        </div>
      </div>
    </header>
  )
}

function Introduction() {
  return (
    <section id="introduction" className="scroll-mt-28 bg-white">
      <div className="container-x py-16 sm:py-24">
        <p data-reveal className="max-w-4xl text-xl leading-relaxed text-ink first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-7xl first-letter:leading-[0.8] first-letter:font-bold first-letter:text-red sm:text-2xl sm:leading-relaxed">
          {D.INTRODUCTION}
        </p>
        <ol className="mt-16 grid gap-px overflow-hidden rounded-[2rem] bg-line md:grid-cols-3">
          {D.TRIAD.map((t, i) => (
            <li key={t.lead} data-reveal style={delay(i * 120)} className="bg-paper p-7 sm:p-9">
              <span className="text-xs font-bold tracking-[0.18em] text-muted">0{i + 1}</span>
              <p className="display mt-4 text-3xl text-red">{t.lead}</p>
              <p className="display mt-1 text-2xl text-navy">{t.rest}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ vision */

const PILLAR_ICONS = [ShieldCheck, GraduationCap, Factory]

function Vision() {
  const [pillar, setPillar] = useState(0)
  const p = D.PILLARS[pillar]
  const PIcon = PILLAR_ICONS[pillar]
  return (
    <Section id="vision" tone="white">
      <div className="max-w-3xl">
        <ChapterHead n={3} chapter={{ id: 'vision', label: 'MY VISION', title: 'NIGER RENAISSANCE 2027', paras: [] }} />
        <Paras paras={D.VISION_INTRO} />
      </div>

      <div className="mt-10" data-reveal>
        <div role="tablist" aria-label="The three strategic pillars" className="grid gap-3 md:grid-cols-3">
          {D.PILLARS.map((x, i) => {
            const I = PILLAR_ICONS[i]
            const on = i === pillar
            return (
              <button
                key={x.n}
                type="button"
                role="tab"
                id={`pillar-tab-${x.n}`}
                aria-selected={on}
                aria-controls="pillar-panel"
                onClick={() => setPillar(i)}
                className={`flex items-center gap-4 rounded-[1.25rem] p-5 text-left transition ${on ? 'bg-navy text-white shadow-[var(--shadow-lift)]' : 'bg-paper text-navy hover:bg-sky'}`}
              >
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${on ? 'bg-red text-white' : 'bg-white text-blue'}`}><I className="h-6 w-6" /></span>
                <span>
                  <span className={`block text-xs font-bold tracking-[0.16em] ${on ? 'text-white/60' : 'text-muted'}`}>PILLAR {x.n}</span>
                  <span className="display mt-0.5 block text-lg leading-tight">{x.title}</span>
                </span>
              </button>
            )
          })}
        </div>
        <div id="pillar-panel" role="tabpanel" aria-labelledby={`pillar-tab-${p.n}`} key={p.n} className="reveal mt-4 grid gap-8 rounded-[2rem] bg-paper p-7 sm:p-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-4">
            <PIcon className="h-10 w-10 text-red" />
            <h3 className="display mt-5 text-3xl text-navy">{p.n}. {p.title}</h3>
            <p className="mt-6 hidden text-sm text-muted lg:block">Pillar {p.n} of 3. Choose another pillar above.</p>
          </div>
          <div className="min-w-0 lg:col-span-8"><Paras paras={p.paras} plain still /></div>
        </div>
      </div>

      <CityNetwork />
    </Section>
  )
}

/* Rough map frame: longitude 3.9–7.7 °E, latitude 8.6–11.0 °N. Schematic, not to scale. */
const W = 640, H = 420
const px = (lon: number) => ((lon - 3.9) / (7.7 - 3.9)) * W
const py = (lat: number) => ((11.0 - lat) / (11.0 - 8.6)) * H
const LINKS: [string, string][] = [['borgu', 'kontagora'], ['kontagora', 'minna'], ['borgu', 'bida'], ['bida', 'minna'], ['minna', 'suleja'], ['bida', 'suleja'], ['kontagora', 'bida']]
const ABUJA = { lon: 7.49, lat: 9.06 }

function CityNetwork() {
  const [sel, setSel] = useState('bida')
  const byId = Object.fromEntries(D.CITIES.map((c) => [c.id, c]))
  const city = byId[sel]
  const suleja = byId.suleja
  return (
    <div className="mt-20">
      <p data-reveal className="display max-w-3xl text-3xl text-navy sm:text-4xl">{D.CITIES_INTRO}</p>
      <div data-reveal className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-[2rem] bg-navy-3 lg:col-span-7">
          <div className="grid-lines pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
          <svg viewBox={`0 0 ${W} ${H}`} className="relative block h-auto w-full" role="img" aria-label="Schematic map of the five proposed economic prosperity cities">
            <defs>
              <radialGradient id="cityGlow"><stop offset="0" stopColor="#ef2b22" stopOpacity=".55" /><stop offset="1" stopColor="#ef2b22" stopOpacity="0" /></radialGradient>
            </defs>
            {LINKS.map(([a, b]) => {
              const A = byId[a], B = byId[b]
              const lit = a === sel || b === sel
              return <line key={a + b} x1={px(A.lon)} y1={py(A.lat)} x2={px(B.lon)} y2={py(B.lat)} stroke={lit ? '#7cc0ff' : 'rgba(255,255,255,.18)'} strokeWidth={lit ? 2.5 : 1.5} strokeDasharray={lit ? '0' : '5 6'} className="transition-all duration-300" />
            })}
            <g opacity=".7" aria-hidden="true">
              <line x1={px(suleja.lon)} y1={py(suleja.lat)} x2={px(ABUJA.lon)} y2={py(ABUJA.lat)} stroke="rgba(255,255,255,.25)" strokeDasharray="2 5" strokeWidth="1.5" />
              <rect x={px(ABUJA.lon) - 5} y={py(ABUJA.lat) - 5} width="10" height="10" fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="1.5" transform={`rotate(45 ${px(ABUJA.lon)} ${py(ABUJA.lat)})`} />
              <text x={px(ABUJA.lon)} y={py(ABUJA.lat) + 24} textAnchor="middle" fill="rgba(255,255,255,.6)" fontSize="12" fontWeight="700" letterSpacing="1.5">ABUJA</text>
            </g>
            {D.CITIES.map((c) => {
              const on = c.id === sel
              const x = px(c.lon), y = py(c.lat)
              return (
                <g key={c.id} onClick={() => setSel(c.id)} className="cursor-pointer">
                  {on && <circle cx={x} cy={y} r="46" fill="url(#cityGlow)" />}
                  <circle cx={x} cy={y} r="26" fill="transparent" />
                  <circle cx={x} cy={y} r={on ? 11 : 8} fill={on ? '#ef2b22' : '#fff'} stroke="#072240" strokeWidth="3" className="transition-all duration-300" />
                  <text x={x} y={y - 20} textAnchor="middle" fill={on ? '#fff' : 'rgba(255,255,255,.75)'} fontSize={on ? 17 : 14} fontWeight="800" letterSpacing="1.5">{c.name}</text>
                </g>
              )
            })}
          </svg>
          <p className="relative flex items-center gap-1.5 px-6 pb-4 text-[11px] font-semibold text-white/45"><MapPin className="h-3.5 w-3.5" /> Schematic. Positions are approximate and not to scale.</p>
        </div>

        <div className="flex flex-col lg:col-span-5">
          <div key={city.id} className="reveal flex-1 rounded-[2rem] bg-paper p-7 sm:p-9" aria-live="polite">
            <p className="text-xs font-bold tracking-[0.16em] text-red">PROSPERITY CITY {D.CITY_ORDER.indexOf(city.id) + 1} OF 5</p>
            <h3 className="display mt-3 text-5xl text-navy">{city.name}</h3>
            <p className="display mt-2 text-xl leading-tight text-blue-dark">{city.title}</p>
            <p className="mt-5 text-lg leading-relaxed text-ink">{city.text}</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Choose a city">
            {D.CITY_ORDER.map((id) => (
              <button key={id} type="button" onClick={() => setSel(id)} aria-pressed={id === sel} className={`rounded-full px-4 py-2 text-sm font-bold transition ${id === sel ? 'bg-red text-white' : 'bg-paper text-navy hover:bg-sky'}`}>
                {byId[id].name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div data-reveal className="mt-8 flex gap-4 rounded-[1.5rem] border border-line bg-white p-6 sm:p-7">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue" />
        <p className="text-[0.98rem] leading-relaxed text-ink">{D.CITIES_CAVEAT}</p>
      </div>
      <p data-reveal className="display mt-12 max-w-4xl text-3xl text-navy sm:text-4xl">{D.VISION_OBJECTIVE}</p>
    </div>
  )
}

/* ------------------------------------------------------------------ closing */

function Signed() {
  return (
    <section id="signed" className="bg-hero relative scroll-mt-28 overflow-hidden text-white">
      <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="container-x relative py-20 sm:py-28">
        <ol className="space-y-3 sm:space-y-4">
          {D.LITANY.map((line, i) => {
            const m = line.match(/^(MY [A-Z ]+?) (IS .*)$/)
            return (
              <li key={line} data-reveal style={delay(i * 140)} className="display text-3xl leading-[1.05] sm:text-5xl lg:text-6xl">
                {m ? <><span className="text-[#7cc0ff]">{m[1]}</span> {m[2]}</> : line}
              </li>
            )
          })}
        </ol>

        <div className="mt-20 grid gap-12 lg:grid-cols-12">
          <div data-reveal className="min-w-0 lg:col-span-6">
            <TriRule className="w-24" />
            <p className="display mt-8 text-4xl sm:text-5xl">{D.SIGNATURE}</p>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">{D.BELIEF}</p>
          </div>
          <div data-reveal className="min-w-0 lg:col-span-6">
            <p className="text-sm font-bold tracking-[0.2em] text-white/60">{D.TAGLINE_LEAD}</p>
            <ul className="mt-4 divide-y divide-white/10 rounded-[1.75rem] border border-white/12 bg-white/[0.04]">
              {D.TAGLINE.map(([from, to]) => (
                <li key={from} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 px-6 py-5">
                  <span className="text-sm font-bold tracking-[0.12em] text-white/50">FROM {from}</span>
                  <ArrowRight className="h-5 w-5 text-red" aria-hidden="true" />
                  <span className="display text-right text-xl whitespace-nowrap sm:text-2xl">TO {to}.</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p data-reveal className="mx-auto mt-20 max-w-3xl text-center text-lg leading-relaxed text-white/70 italic">{D.PRAYER}</p>

        <div className="mt-14 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/join" className="btn btn-red">Become a member <ArrowRight className="h-4 w-4" /></Link>
          <DownloadManifesto className="btn btn-glass" label="Download the manifesto" />
          <a href={whatsappShare(`${SITE.candidate} (${SITE.nickname}): A Personal Declaration to the People of Niger State. ${PAGE_URL}`)} target="_blank" rel="noreferrer" className="btn btn-glass">
            <MessageCircle className="h-4 w-4" /> Share on WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ building blocks */

function Section({ id, tone, children }: { id: string; tone: 'white' | 'paper' | 'navy'; children: ReactNode }) {
  const bg = tone === 'navy' ? 'bg-navy text-white' : tone === 'paper' ? 'bg-paper' : 'bg-white'
  return (
    <section id={id} className={`scroll-mt-28 ${bg}`}>
      <div className="container-x py-20 sm:py-28">{children}</div>
    </section>
  )
}

function ChapterHead({ n, chapter, dark = false, center = false }: { n: number; chapter: D.Chapter; dark?: boolean; center?: boolean }) {
  return (
    <header data-reveal className={center ? 'text-center' : ''}>
      <p className={`flex items-center gap-3 text-xs font-bold tracking-[0.2em] ${center ? 'justify-center' : ''} ${dark ? 'text-white/50' : 'text-muted'}`}>
        <span className={`grid h-8 w-8 place-items-center rounded-full text-[11px] ${dark ? 'bg-white/10 text-white' : 'bg-navy text-white'}`}>{String(n).padStart(2, '0')}</span>
        CHAPTER {n} OF 8
      </p>
      <h2 className={`display mt-5 text-4xl sm:text-6xl ${dark ? 'text-white' : 'text-navy'}`}>{chapter.label}</h2>
      {chapter.title && <p className={`display mt-3 text-xl leading-tight sm:text-2xl ${dark ? 'text-[#7cc0ff]' : 'text-red'}`}>{chapter.title}</p>}
    </header>
  )
}

/** `still` skips the scroll fade, for text that swaps in after the page has loaded (the pillar tabs). */
function Paras({ paras, dark = false, plain = false, still = false }: { paras: D.Para[]; dark?: boolean; plain?: boolean; still?: boolean }) {
  return (
    <div className={plain ? '' : 'mt-8'}>
      {paras.map((p, i) =>
        typeof p === 'string' ? (
          <p key={i} data-reveal={still ? undefined : true} className={`mt-5 text-[1.08rem] leading-[1.8] first:mt-0 ${dark ? 'text-white/75' : 'text-[#2a3a52]'}`}>{p}</p>
        ) : (
          <PullQuote key={i} text={p.quote} dark={dark} still={still} />
        ),
      )}
    </div>
  )
}

function PullQuote({ text, dark, still }: { text: string; dark: boolean; still: boolean }) {
  return (
    <blockquote data-reveal={still ? undefined : true} className={`my-10 border-l-4 pl-6 first:mt-0 sm:pl-8 ${dark ? 'border-[#7cc0ff]' : 'border-red'}`}>
      <p className={`display text-2xl leading-snug sm:text-[2rem] ${dark ? 'text-white' : 'text-navy'}`}>{text}</p>
      <ShareQuote text={text} dark={dark} className="mt-4" />
    </blockquote>
  )
}

function ShareQuote({ text, dark = false, className = '' }: { text: string; dark?: boolean; className?: string }) {
  return (
    <a
      href={whatsappShare(shareText(text))}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${dark ? 'bg-white/10 text-white/80 hover:bg-white/20' : 'bg-sky text-blue-dark hover:bg-sky-2'} ${className}`}
    >
      <MessageCircle className="h-3.5 w-3.5" /> Share this line
    </a>
  )
}

function Photo({ src, className = '', round = false }: { src: string; className?: string; round?: boolean }) {
  return (
    <picture>
      <source srcSet={`/assets/${src}.webp`} type="image/webp" />
      <img src={`/assets/${src}.jpg`} alt={SITE.candidate} loading="lazy" className={`w-full bg-white object-cover object-top shadow-[var(--shadow-lift)] ${round ? '' : 'rounded-[2rem]'} ${className}`} />
    </picture>
  )
}

/** Thin bar under the navbar that fills as you read. */
function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf) }
  }, [])
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[72px] z-40 h-1" aria-hidden="true">
      <div ref={bar} className="h-full origin-left scale-x-0 bg-gradient-to-r from-red via-white to-blue" />
    </div>
  )
}

/** Chapter list: a strip under the navbar on small screens, a dot rail on the right on wide ones. */
function ChapterRail({ active }: { active: string }) {
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = strip.current?.querySelector<HTMLElement>(`[data-id="${active}"]`)
    if (el && strip.current) strip.current.scrollTo({ left: el.offsetLeft - 16, behavior: 'smooth' })
  }, [active])
  return (
    <>
      <nav aria-label="Declaration chapters" className="sticky top-[72px] z-30 border-b border-line bg-white/90 backdrop-blur xl:hidden">
        <div ref={strip} className="flex gap-1.5 overflow-x-auto px-4 py-2.5 [scrollbar-width:none]">
          {D.CHAPTERS.map((c, i) => (
            <a key={c.id} data-id={c.id} href={`#${c.id}`} aria-current={active === c.id ? 'true' : undefined} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${active === c.id ? 'bg-navy text-white' : 'text-muted hover:text-navy'}`}>
              <span className="mr-1 opacity-50">{String(i + 1).padStart(2, '0')}</span>{c.label}
            </a>
          ))}
        </div>
      </nav>
      <nav aria-label="Declaration chapters" className="fixed top-1/2 right-5 z-30 hidden -translate-y-1/2 xl:block">
        <ol className="flex flex-col items-end gap-2.5">
          {D.CHAPTERS.map((c) => {
            const on = active === c.id
            return (
              <li key={c.id}>
                <a href={`#${c.id}`} aria-current={on ? 'true' : undefined} className="group flex items-center gap-3">
                  <span className={`rounded-full bg-navy px-2.5 py-1 text-[11px] font-bold text-white shadow-[var(--shadow-soft)] transition ${on ? 'opacity-100' : 'translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100'}`}>{c.label}</span>
                  <span className={`block rounded-full ring-2 ring-white transition-all ${on ? 'h-3 w-3 bg-red' : 'h-2 w-2 bg-navy/30 group-hover:bg-navy'}`} />
                </a>
              </li>
            )
          })}
        </ol>
      </nav>
    </>
  )
}

/* ------------------------------------------------------------------ hooks */

function useActiveChapter() {
  const [active, setActive] = useState(D.CHAPTERS[0].id)
  useEffect(() => {
    const ids = [...D.CHAPTERS.map((c) => c.id), 'introduction']
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id === 'introduction' ? 'moment' : e.target.id) }),
      { rootMargin: '-40% 0px -55% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return active
}

/** Fades blocks marked data-reveal in as they scroll into view. */
function useReveal() {
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('js-reveal')
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } }),
      { rootMargin: '0px 0px -8% 0px' },
    )
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el))
    return () => { io.disconnect(); root.classList.remove('js-reveal') }
  }, [])
}
