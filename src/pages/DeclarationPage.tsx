import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { SITE } from '../config'
import { POSTER_VALUES } from '../data/manifesto'
import { useTitle } from '../lib/useTitle'
import { Chip, Icon, PageHero, TriRule } from '../components/ui'
import { DownloadManifesto } from '../components/DownloadManifesto'

/*
 * The candidate's declaration. Until the campaign sends the final text, this uses the closing
 * covenant of the Niger Renaissance 2027 manifesto (his own published words). Replace the
 * paragraphs below with the declaration when it arrives; each string is one paragraph.
 */
const DECLARATION = {
  date: '',
  place: 'Minna, Niger State',
  opening: 'Niger Renaissance 2027 is a declaration of our belief in the enormous potential of Niger State and its people.',
  beliefs: [
    'Our state can become a centre of agricultural excellence, industrial productivity, educational advancement, technological innovation and economic prosperity.',
    'Our young people deserve opportunities rather than perpetual political promises.',
    'Our farmers deserve modern agricultural support, reliable markets and profitable value chains.',
    'Our women deserve economic inclusion and equal opportunities.',
    'Our communities deserve security, basic amenities and access to essential public services.',
    'Public resources must serve the public interest.',
  ],
  body: [
    'Our commitment is to build a government that listens, plans, delivers and accounts for its stewardship. We shall pursue development without discrimination, leadership without arrogance, politics without vendetta and governance without unnecessary extravagance.',
    'We shall not promise what cannot be delivered. We shall not borrow merely to create political impressions. We shall not sacrifice long-term prosperity for short-term political convenience.',
    'Our ambition is to leave behind a state whose institutions are stronger, whose people are more productive, whose economy is more diversified and whose future generations have greater opportunities. We seek a Niger State where prosperity is not concentrated in a few hands but is reflected in the lives of ordinary citizens.',
  ],
  close: ['This is our vision.', 'This is our commitment.', 'This is our covenant.'],
}

const FACTS: [string, string][] = [
  ['Full name', SITE.candidate],
  ['Popularly known as', SITE.nickname],
  ['Office sought', SITE.office],
  ['Party', `${SITE.party} (${SITE.partyShort})`],
  ['Election', '2027 general elections'],
]

export default function DeclarationPage() {
  useTitle('My Declaration')
  return (
    <div>
      <PageHero chip="My Declaration" title={<>For a secure, productive and <span className="text-gradient">prosperous</span> Niger State</>} intro={`${SITE.candidate} (${SITE.nickname}), the ${SITE.party}'s candidate for ${SITE.office}.`} />

      <section className="container-x py-16 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <picture>
                <source srcSet="/assets/makanta-3.webp" type="image/webp" />
                <img src="/assets/makanta-3.jpg" alt={`${SITE.candidate}`} className="aspect-[4/5] w-full rounded-[2rem] bg-white object-cover object-top shadow-[var(--shadow-lift)]" />
              </picture>
              <dl className="card mt-6 divide-y divide-line px-6">
                {FACTS.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6 py-3.5 text-sm"><dt className="text-muted">{k}</dt><dd className="text-right font-bold text-navy">{v}</dd></div>
                ))}
              </dl>
            </div>
          </aside>

          <article className="lg:col-span-7">
            <Chip>In his words</Chip>
            <p className="display mt-6 text-3xl leading-tight text-navy sm:text-4xl">{DECLARATION.opening}</p>
            <TriRule className="mt-8 max-w-[10rem]" />
            <p className="mt-8 text-sm font-bold tracking-[0.14em] text-muted uppercase">We believe that</p>
            <ul className="mt-4 grid gap-3">
              {DECLARATION.beliefs.map((b) => (
                <li key={b} className="flex gap-3 text-lg text-ink"><CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-blue" /> {b}</li>
              ))}
            </ul>
            <div className="prose-sn mt-10">{DECLARATION.body.map((p) => <p key={p}>{p}</p>)}</div>
            <div className="mt-10 rounded-[1.75rem] bg-navy p-8 text-white">
              {DECLARATION.close.map((l) => <p key={l} className="display text-2xl sm:text-3xl">{l}</p>)}
              <p className="mt-6 font-semibold">{SITE.candidate}</p>
              <p className="text-sm text-white/60">{[DECLARATION.place, DECLARATION.date].filter(Boolean).join(' · ')}</p>
            </div>

            <h2 className="display mt-14 text-3xl text-navy">What he stands for</h2>
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {POSTER_VALUES.map((v) => (
                <li key={v.title} className="card p-5 text-center">
                  <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-red text-white"><Icon name={v.icon} className="h-5 w-5" /></span>
                  <p className="display mt-3 text-lg text-navy">{v.title}</p>
                  <p className="text-xs font-semibold text-muted">{v.sub}</p>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className="bg-white">
        <div className="container-x flex flex-col items-start justify-between gap-6 py-16 md:flex-row md:items-center">
          <h2 className="display text-4xl text-navy sm:text-5xl">Back the renaissance.</h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/join" className="btn btn-red">Become a member <ArrowRight className="h-4 w-4" /></Link>
            <DownloadManifesto className="btn btn-ghost" label="Manifesto" />
          </div>
        </div>
      </section>
    </div>
  )
}
