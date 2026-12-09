import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, BadgeCheck, CalendarDays, Gift, MapPin, MessageCircle, Quote, Sparkles, UserPlus } from 'lucide-react'
import { LGAS, NEWS, ZONES } from '../data/content'
import { GOVERNANCE_VALUES, MANIFESTO, POSTER_VALUES, SEVEN_COMMITMENTS } from '../data/manifesto'
import { fetchEndorsements, fetchNews, fetchStats, fetchTour } from '../services/api'
import { useContent } from '../lib/useContent'
import { useApiData } from '../lib/useApiData'
import { useTitle } from '../lib/useTitle'
import { usePillars } from '../lib/usePillars'
import { formatDate, splitDate } from '../lib/date'
import { SITE, whatsappShare } from '../config'
import { Chip, Icon, SectionHeading } from '../components/ui'
import { Countdown, useCountdown } from '../components/Countdown'
import { CARD_H, CARD_W, SupporterCard } from '../components/SupporterCard'
import { FitToWidth } from '../components/FitToWidth'
import { useAuth } from '../lib/auth'
import { DownloadManifesto } from '../components/DownloadManifesto'

/** Live supporter numbers replace the state facts once registrations pass this. */
const LIVE_COUNT_FROM = 100

export function HomePage() {
  useTitle()
  const pillars = usePillars()
  const news = useContent('news', fetchNews, NEWS)
  const tour = useContent('tour', fetchTour, [])
  const endorsements = useContent('endorsements', fetchEndorsements, [])
  const stats = useApiData('stats', fetchStats)
  const launch = useCountdown(SITE.launchAt)
  const { isSignedIn } = useAuth()

  const upcoming = tour.filter((t) => t.status === 'Upcoming').slice(0, 3)
  const latest = news.slice(0, 3)
  const shareText = `I support ${SITE.candidate} (${SITE.nickname}) for Governor of Niger State. Become a member: ${SITE.url}/join`

  return (
    <div>
      {/* ───────────── Hero ───────────── */}
      <section className="bg-hero relative overflow-hidden text-white">
        <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-10 pt-12 pb-0 lg:grid-cols-12 lg:gap-6 lg:pt-16">
          <div className="reveal pb-4 lg:col-span-7 lg:pb-20">
            <Chip dark>ADP · Governorship 2027 · Niger State</Chip>
            <h1 className="display mt-6 text-[clamp(2.9rem,11.5vw,5.6rem)]">
              Birthing a New Niger <span className="text-gradient">Renaissance.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">
              <strong className="font-bold text-white">{SITE.candidate}</strong> — popularly known as{' '}
              <strong className="font-bold text-white">{SITE.nickname}</strong> — is the {SITE.party}'s candidate for {SITE.office}.
              His manifesto, <em>Niger Renaissance 2027</em>, sets out a costed plan to take our state{' '}
              <strong className="font-bold text-white">from untapped potential to productive prosperity</strong>.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to={isSignedIn ? '/dashboard' : '/join'} className="btn btn-red">
                {isSignedIn ? 'Open my dashboard' : 'Become a member'} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/manifesto" className="btn btn-glass">Read the manifesto</Link>
            </div>

            {launch.done ? (
              <ul className="mt-10 flex flex-wrap gap-2">
                {POSTER_VALUES.map((v) => (
                  <li key={v.title} className="flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-sm font-semibold ring-1 ring-white/15">
                    <Icon name={v.icon} className="h-4 w-4 text-[#7cc0ff]" /> {v.title} <span className="font-medium text-white/60">{v.sub}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-10 max-w-lg">
                <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-white/70">
                  <Sparkles className="h-4 w-4 text-gold" /> Official launch countdown
                </p>
                <Countdown target={SITE.launchAt} />
              </div>
            )}
          </div>

          <div className="relative mx-auto w-full max-w-[460px] self-end lg:col-span-5 lg:max-w-none">
            <div className="absolute inset-x-6 bottom-0 top-10 rounded-t-[999px] bg-gradient-to-b from-blue/60 to-blue/0" aria-hidden="true" />
            <div className="absolute top-16 right-0 left-0 mx-auto aspect-square w-[85%] rounded-full bg-red/25 blur-3xl" aria-hidden="true" />
            <picture>
              <source srcSet="/assets/candidate-cutout.webp" type="image/webp" />
              <img
                src="/assets/candidate-portrait.jpg"
                alt={`${SITE.candidate} (${SITE.nickname})`}
                className="relative mx-auto w-[88%] [mask-image:linear-gradient(to_bottom,#000_78%,transparent)]"
                fetchPriority="high"
              />
            </picture>
            <div className="animate-float absolute top-[14%] -left-2 flex items-center gap-3 rounded-2xl bg-white p-3 pr-4 text-ink shadow-[var(--shadow-lift)] sm:left-0">
              <img src="/assets/adp-logo.png" alt="ADP logo" className="h-11 w-11 rounded-full object-contain" />
              <div className="leading-tight">
                <p className="text-[0.68rem] font-bold tracking-[0.14em] text-muted uppercase">Action Democratic Party</p>
                <p className="display text-base text-navy">The Credible Alternative</p>
              </div>
            </div>
            <div className="absolute right-0 bottom-8 left-0 mx-auto w-[92%] rounded-2xl bg-white/95 p-4 text-center text-ink shadow-[var(--shadow-lift)] backdrop-blur sm:w-[80%]">
              <p className="display text-xl text-navy sm:text-2xl">{SITE.candidate}</p>
              <p className="mt-1 text-sm font-semibold text-muted">({SITE.nickname}) · for <span className="text-red">Governor, Niger State</span></p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── LGA marquee ───────────── */}
      <section className="overflow-hidden border-b border-line bg-white py-4" aria-label="The 25 local government areas of Niger State">
        <div className="animate-marquee flex w-max">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
              {LGAS.map((lga) => (
                <span key={lga} className="flex items-center">
                  <span className="display px-5 text-xl text-navy/80 sm:text-2xl">{lga}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-red" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ───────────── Values ───────────── */}
      <section className="container-x py-20 sm:py-28">
        <SectionHeading
          chip="What we stand for"
          title={<>Five values.<br className="hidden sm:block" /> One Niger State.</>}
          intro="The governance values in the Niger Renaissance 2027 manifesto, and the standard we ask you to hold us to."
        />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {GOVERNANCE_VALUES.map((v, i) => (
            <li key={v.title} className="card card-hover group relative overflow-hidden p-7">
              <span className="display absolute -top-3 right-4 text-[5.5rem] text-sky select-none" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-blue text-white shadow-[0_12px_24px_-12px_rgb(26_120_214)] transition-colors group-hover:bg-red">
                <Icon name={v.icon} />
              </span>
              <h3 className="display relative mt-6 text-xl text-navy">{v.title}</h3>
              <p className="relative mt-3 text-sm leading-relaxed text-muted">{v.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ───────────── The candidate ───────────── */}
      <section className="overflow-hidden bg-white">
        <div className="container-x grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-2 lg:gap-20">
          <figure className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute -inset-3 rotate-[-3deg] rounded-[2.5rem] bg-gradient-to-br from-blue to-navy" aria-hidden="true" />
            <picture>
              <source srcSet="/assets/makanta-2.webp" type="image/webp" />
              <img
                src="/assets/makanta-2.jpg"
                alt={`${SITE.candidate}`}
                loading="lazy"
                className="relative aspect-[4/5] w-full rounded-[2rem] bg-white object-cover object-top shadow-[var(--shadow-lift)]"
              />
            </picture>
            <picture>
              <source srcSet="/assets/makanta-1.webp" type="image/webp" />
              <img src="/assets/makanta-1.jpg" alt="" loading="lazy" className="absolute -bottom-6 -left-3 hidden w-36 rounded-2xl bg-white object-cover ring-4 ring-white shadow-[var(--shadow-lift)] sm:block" />
            </picture>
            <figcaption className="absolute -right-2 -bottom-5 rounded-2xl bg-red px-5 py-3 text-white shadow-[var(--shadow-glow)] sm:-right-5">
              <span className="block text-xs font-bold tracking-[0.16em] text-white/80 uppercase">Vote</span>
              <span className="display text-xl">ADP · 2027</span>
            </figcaption>
          </figure>

          <div>
            <Chip>Meet the candidate</Chip>
            <h2 className="display mt-4 text-[2.3rem] text-navy sm:text-6xl">
              {SITE.candidate}
            </h2>
            <p className="mt-2 text-xl font-semibold text-blue">({SITE.nickname})</p>
            <p className="mt-6 text-lg leading-relaxed text-muted">
              A leader who has walked with the people of Niger State, {SITE.nickname} is running to give our state the
              government it deserves: one that listens, delivers and accounts for every naira. His campaign is a call to
              every farmer, trader, student, worker and elder to build a new Niger together.
            </p>
            <ul className="mt-8 grid grid-cols-3 gap-2 sm:gap-3">
              {SITE.values.map((v) => (
                <li key={v} className="rounded-2xl bg-paper px-2 py-4 text-center ring-1 ring-line">
                  <span className="display text-[0.95rem] text-navy sm:text-lg">{v}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/declaration" className="btn btn-navy">Read my declaration <ArrowRight className="h-4 w-4" /></Link>
              <a href={whatsappShare(shareText)} target="_blank" rel="noreferrer" className="btn btn-ghost">
                <MessageCircle className="h-4 w-4" /> Share on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Manifesto ───────────── */}
      <section className="container-x py-20 sm:py-28">
        <SectionHeading
          chip="The manifesto"
          title={<>Niger Renaissance 2027</>}
          intro={`Three pillars, one costed plan for 2027–2031. ${MANIFESTO.lines.join(' ')}`}
          action={<DownloadManifesto className="btn btn-ghost" label="Download" />}
        />
        <ul className="mt-12 grid gap-5 lg:grid-cols-3">
          {pillars.map((p) => (
            <li key={p.slug}>
              <Link to={`/manifesto#${p.slug}`} className="card card-hover group flex h-full flex-col p-7">
                <div className="flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky text-blue transition-colors group-hover:bg-blue group-hover:text-white">
                    <Icon name={p.icon} />
                  </span>
                  <span className="display text-2xl text-navy">{p.envelope}</span>
                </div>
                <p className="mt-6 text-xs font-bold tracking-[0.14em] text-red uppercase">Pillar {p.n}{p.commitment && ` · ${p.commitment}`}</p>
                <h3 className="display mt-1 text-2xl text-navy">{p.title}</h3>
                <p className="mt-3 flex-1 leading-relaxed text-muted">{p.summary}</p>
                <span className="link-arrow mt-6 text-sm">Read more <ArrowRight className="h-4 w-4" /></span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-5 grid gap-5 lg:grid-cols-3">
          <div className="bg-hero relative overflow-hidden rounded-[1.75rem] p-7 text-white lg:col-span-1">
            <p className="text-xs font-bold tracking-[0.14em] text-white/60 uppercase">No ward left behind</p>
            <p className="display mt-2 text-3xl">One impactful project in each of the 274 wards</p>
            <p className="mt-3 text-sm text-white/75">₦250m average per ward · ₦68.5bn ring-fenced. Each ward helps choose its own priority.</p>
          </div>
          <div className="card p-7 lg:col-span-2">
            <p className="text-xs font-bold tracking-[0.14em] text-muted uppercase">The seven commitments of 2027</p>
            <ol className="mt-4 flex flex-wrap gap-2">
              {SEVEN_COMMITMENTS.map((c, i) => (
                <li key={c.title} className="inline-flex items-center gap-2 rounded-full bg-paper py-1.5 pr-4 pl-1.5 font-semibold text-navy ring-1 ring-line">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-navy text-xs text-white">{i + 1}</span> {c.title}
                </li>
              ))}
            </ol>
            <p className="mt-5 text-sm text-muted">{MANIFESTO.disclaimer}</p>
            <Link to="/manifesto" className="link-arrow mt-4 text-sm">See the full plan and budget <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      {/* ───────────── Supporter card ───────────── */}
      <section className="bg-hero relative overflow-hidden text-white">
        <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-14 py-20 sm:py-28 lg:grid-cols-2">
          <div className="min-w-0">
            <Chip dark>Membership</Chip>
            <h2 className="display mt-5 text-[2.6rem] sm:text-6xl">Stand up.<br />Be counted.</h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-white/80">
              Register as a member in two minutes. You get a membership card with a QR code, your own referral code and a dashboard to follow your progress.
            </p>
            <ol className="mt-10 grid max-w-lg gap-4 sm:grid-cols-3">
              {[
                { icon: <UserPlus className="h-5 w-5" />, t: 'Register as a member' },
                { icon: <BadgeCheck className="h-5 w-5" />, t: 'Verify your identity' },
                { icon: <Gift className="h-5 w-5" />, t: 'Refer and unlock support' },
              ].map((s, i) => (
                <li key={s.t} className="rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10">
                  <span className="flex items-center justify-between text-[#7cc0ff]">{s.icon}<span className="display text-white/30">{i + 1}</span></span>
                  <span className="mt-3 block font-semibold">{s.t}</span>
                </li>
              ))}
            </ol>
            <Link to={isSignedIn ? '/dashboard' : '/join'} className="btn btn-red mt-10">
              {isSignedIn ? 'Open my dashboard' : 'Become a member'} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="min-w-0">
            <div className="mx-auto max-w-[540px] rotate-[-4deg] rounded-[22px] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6)] transition-transform duration-500 hover:rotate-0">
              <FitToWidth width={CARD_W} height={CARD_H}>
                <SupporterCard data={{ membershipId: 'SN27-BI-7K3QX9', fullName: 'Your Name Here', lga: 'Bida', ward: 'Your ward', pollingUnit: 'Your polling unit', position: 'Member', referralCode: '7K3QX9', identity: 'verified' }} />
              </FitToWidth>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Movement numbers ───────────── */}
      <section className="container-x py-20 sm:py-24">
        {stats.data && stats.data.total_registered >= LIVE_COUNT_FROM ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Stat value={stats.data.total_registered.toLocaleString()} label="Registered members" note="and counting" highlight />
            {ZONES.map((z) => {
              const count = stats.data!.by_senatorial_district.find((d) => d.senatorial_district === z.code)?.count ?? 0
              return <Stat key={z.code} value={count.toLocaleString()} label={z.name} note={`members · ${z.lgas.length} LGAs`} />
            })}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Stat value="25" label="Local governments" note="A campaign team in every LGA" highlight />
            <Stat value="274" label="Electoral wards" note="Organised ward by ward" />
            <Stat value="3" label="Senatorial zones" note="Niger South, East and North" />
            <Stat value="1" label="Shared goal" note="A new Niger renaissance" />
          </div>
        )}
      </section>

      {/* ───────────── Tour ───────────── */}
      <section className="bg-white">
        <div className="container-x py-20 sm:py-28">
          <SectionHeading
            chip="On the road"
            title="Campaign tour"
            intro="Meet the candidate in your local government. Town halls, rallies and consultations across all three zones."
            action={<Link to="/tour" className="btn btn-ghost">Full schedule <ArrowRight className="h-4 w-4" /></Link>}
          />
          {upcoming.length ? (
            <ul className="mt-12 grid gap-5 lg:grid-cols-3">
              {upcoming.map((t) => {
                const d = splitDate(t.date)
                return (
                  <li key={t.id} className="card card-hover flex gap-5 p-6">
                    <div className="flex h-20 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-navy text-white">
                      <span className="display text-3xl">{d.day}</span>
                      <span className="text-[0.68rem] font-bold tracking-widest text-white/70">{d.month}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold tracking-[0.14em] text-blue uppercase">{t.lga} · {t.time}</p>
                      <h3 className="mt-1.5 text-lg leading-snug font-bold text-navy">{t.title}</h3>
                      <p className="mt-2 flex items-center gap-1.5 text-sm text-muted"><MapPin className="h-4 w-4 shrink-0" /> {t.venue}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="mt-12 flex flex-col items-start gap-6 rounded-[2rem] bg-paper p-8 ring-1 ring-line sm:flex-row sm:items-center sm:justify-between sm:p-10">
              <div className="flex items-start gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-sky text-blue"><CalendarDays className="h-7 w-7" /></span>
                <div>
                  <h3 className="display text-2xl text-navy">Tour dates are on the way</h3>
                  <p className="mt-1 text-muted">Get a WhatsApp or SMS alert when the candidate is coming to your LGA.</p>
                </div>
              </div>
              <Link to="/get-involved#updates" className="btn btn-blue">Notify me</Link>
            </div>
          )}
        </div>
      </section>

      {/* ───────────── Endorsements (only once the secretariat publishes some) ───────────── */}
      {endorsements.length > 0 && (
        <section className="bg-paper">
          <div className="container-x py-20 sm:py-24">
            <SectionHeading chip="Voices of support" title="They stand with Shinkafan Nupe" />
            <ul className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
              {endorsements.slice(0, 6).map((e) => (
                <li key={e.id} className="card flex w-[85%] shrink-0 snap-start flex-col p-6 sm:w-auto">
                  <Quote className="h-7 w-7 text-red" aria-hidden="true" />
                  <blockquote className="mt-4 flex-1 text-[1.02rem] leading-relaxed text-ink">{e.quote}</blockquote>
                  <div className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                    {e.photo
                      ? <img src={e.photo} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-full bg-sky object-cover" />
                      : <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-navy font-bold text-white">{e.name.slice(0, 1)}</span>}
                    <div className="min-w-0">
                      <p className="font-bold text-navy">{e.name}</p>
                      <p className="truncate text-sm text-muted">{[e.role, e.organization].filter(Boolean).join(' · ')}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ───────────── News ───────────── */}
      <section className="container-x py-20 sm:py-28">
        <SectionHeading
          chip="Latest"
          title="News & updates"
          action={<Link to="/news" className="btn btn-ghost">All news <ArrowRight className="h-4 w-4" /></Link>}
        />
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {latest.map((n, i) => (
            <li key={n.slug}>
              <Link to={`/news/${n.slug}`} className="card card-hover group flex h-full flex-col overflow-hidden">
                <NewsCover image={n.image} title={n.title} index={i} />
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-bold tracking-[0.14em] text-blue uppercase">{n.category} · {formatDate(n.date)}</p>
                  <h3 className="mt-3 text-lg leading-snug font-bold text-navy group-hover:text-blue">{n.title}</h3>
                  <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{n.excerpt}</p>
                  <span className="link-arrow mt-5 text-sm">Read <ArrowUpRight className="h-4 w-4" /></span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function Stat({ value, label, note, highlight }: { value: string; label: string; note: string; highlight?: boolean }) {
  return (
    <div className={`rounded-[1.75rem] p-7 ${highlight ? 'bg-gradient-to-br from-blue to-navy text-white shadow-[var(--shadow-lift)]' : 'card'}`}>
      <p className={`display text-5xl tabular-nums sm:text-6xl ${highlight ? '' : 'text-navy'}`}>{value}</p>
      <p className={`mt-3 font-bold ${highlight ? '' : 'text-ink'}`}>{label}</p>
      <p className={`mt-1 text-sm ${highlight ? 'text-white/75' : 'text-muted'}`}>{note}</p>
    </div>
  )
}

/** Article image, or a branded panel when the article has none. */
export function NewsCover({ image, title, index = 0, className = 'aspect-[16/10]' }: { image: string; title: string; index?: number; className?: string }) {
  if (image) return <img src={image} alt="" loading="lazy" className={`${className} w-full object-cover`} />
  const tones = ['from-navy to-blue', 'from-blue to-navy-2', 'from-navy-2 to-red/80']
  return (
    <div className={`${className} relative flex w-full items-end overflow-hidden bg-gradient-to-br ${tones[index % tones.length]} p-5`} aria-hidden="true">
      <img src="/assets/adp-logo.png" alt="" className="absolute -top-6 -right-6 h-36 w-36 opacity-15" />
      <span className="display line-clamp-2 text-xl text-white/90">{title}</span>
    </div>
  )
}
