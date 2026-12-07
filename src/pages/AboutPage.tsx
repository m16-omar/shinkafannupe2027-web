import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { VALUES } from '../data/content'
import { SITE } from '../config'
import { useTitle } from '../lib/useTitle'
import { Chip, Icon, PageHero, TriRule } from '../components/ui'

/*
 * Biography copy. Keep to facts the campaign has confirmed; add the full life story
 * (background, education, career, public service) here when the media office supplies it.
 */
const FACTS: [string, string][] = [
  ['Full name', SITE.candidate],
  ['Popularly known as', SITE.nickname],
  ['Office sought', SITE.office],
  ['Party', `${SITE.party} (${SITE.partyShort})`],
  ['Election', '2027 general elections'],
]

export default function AboutPage() {
  useTitle('About the candidate')
  return (
    <div>
      <PageHero
        chip="About the candidate"
        title={<>{SITE.candidate}</>}
        intro={`Popularly known as ${SITE.nickname}. The ${SITE.party}'s candidate for ${SITE.office}, 2027.`}
      />

      <section className="container-x py-16 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <picture>
                <source srcSet="/assets/candidate-portrait.webp" type="image/webp" />
                <img
                  src="/assets/candidate-portrait.jpg"
                  alt={`Official portrait of ${SITE.candidate}`}
                  className="aspect-[4/5] w-full rounded-[2rem] object-cover object-top shadow-[var(--shadow-lift)]"
                />
              </picture>
              <dl className="card mt-6 divide-y divide-line px-6">
                {FACTS.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6 py-3.5 text-sm">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right font-bold text-navy">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>

          <div className="lg:col-span-7">
            <Chip>Profile</Chip>
            <p className="display mt-6 text-3xl leading-tight text-navy sm:text-4xl">
              A campaign built on one idea: Niger State can rise again — and every family should feel it.
            </p>
            <div className="prose-sn mt-8">
              <p>
                {SITE.candidate}, whom supporters across the state call <strong>{SITE.nickname}</strong>, is standing
                for Governor of Niger State on the platform of the {SITE.party} — {SITE.partyMottos[1].toLowerCase()} in this election.
              </p>
              <p>
                His campaign, <em>{SITE.slogan}</em>, sets out to restore the promise of the Power State: farms that
                feed the nation, communities that are safe, schools and clinics that work, and a government that is open
                about how it spends the people's money.
              </p>
              <p>
                The campaign is organising in every one of Niger State's 25 local government areas and invites
                citizens from every background — farmers and traders, students and civil servants, women's groups and
                youth associations — to take part.
              </p>
            </div>

            <h2 className="display mt-14 text-3xl text-navy sm:text-4xl">What he stands for</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {VALUES.map((v) => (
                <li key={v.title} className="card p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-sky text-blue"><Icon name={v.icon} className="h-5 w-5" /></span>
                  <h3 className="mt-4 text-lg font-bold text-navy">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{v.body}</p>
                </li>
              ))}
            </ul>

            <div className="mt-14 overflow-hidden rounded-[2rem] bg-navy p-8 text-white sm:p-10">
              <div className="flex items-center gap-4">
                <img src="/assets/adp-logo.png" alt="ADP logo" className="h-16 w-16 rounded-full bg-white object-contain p-1" />
                <div>
                  <p className="text-xs font-bold tracking-[0.18em] text-white/60 uppercase">The platform</p>
                  <p className="display text-2xl">{SITE.party}</p>
                </div>
              </div>
              <ul className="mt-6 space-y-2 text-white/85">
                {SITE.partyMottos.map((m) => (
                  <li key={m} className="flex items-center gap-2.5"><CheckCircle2 className="h-5 w-5 text-[#7cc0ff]" /> {m}</li>
                ))}
              </ul>
              <TriRule className="mt-8 max-w-[10rem]" />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="container-x flex flex-col items-start justify-between gap-6 py-16 md:flex-row md:items-center">
          <h2 className="display text-4xl text-navy sm:text-5xl">Back the renaissance.</h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/join" className="btn btn-red">Get your supporter card <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/agenda" className="btn btn-ghost">Read the agenda</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
