import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ExternalLink, Search, Users } from 'lucide-react'
import { NIGER_STATE_LGAS } from './kit'
import { Eyebrow, PageHero } from './kit'

const STATUS = [
  { label: 'Election', value: 'Niger State Governorship 2027' },
  { label: 'Coverage', value: `${NIGER_STATE_LGAS.length} LGAs · 3 zones` },
  { label: 'Results desk', value: 'Opens on election day' },
]

const CHAIN = [
  { level: 'Polling unit', role: 'Polling agent', form: 'EC8A', task: 'Observes accreditation, voting and the count, then records the announced result.', to: '/elections/polling-unit', cta: 'Report or transmit' },
  { level: 'Ward', role: 'Ward supervisor', form: 'EC8B', task: 'Follows up every unit in the ward and attends ward collation.', to: '/elections/ward', cta: 'Report or transmit' },
  { level: 'Local government', role: 'LGA coordinator', form: 'EC8C', task: 'Checks ward figures against unit records and attends LGA collation.', to: '/elections/lga', cta: 'Report or transmit' },
  { level: 'State', role: 'Situation room', form: 'EC8D', task: 'Brings all 25 LGAs together, tracks incidents and escalates to the legal team. See the approved results and incidents.', to: '/elections/results', cta: 'View results & incidents' },
]

const PHASES = [
  { title: 'Before the election', items: ['Recruit and train agents', 'Map wards and polling units', 'Confirm agent accreditation'] },
  { title: 'Voting', items: ['Agents report arrival and opening', 'Track accreditation and voting', 'Log incidents as they happen'] },
  { title: 'Count', items: ['Witness the public count', 'Record each party’s score', 'Compare with the result on IReV'] },
  { title: 'Collation', items: ['Follow results from ward to state', 'Reconcile every figure', 'Refer disputes to the legal team'] },
]

const ZONES = ['All', 'Zone A', 'Zone B', 'Zone C'] as const

export function ElectionsPage() {
  const [zone, setZone] = useState<(typeof ZONES)[number]>('All')
  const [query, setQuery] = useState('')

  const lgas = useMemo(() => {
    const q = query.trim().toLowerCase()
    return NIGER_STATE_LGAS.filter((l) => (zone === 'All' || l.zone === zone) && (!q || l.name.toLowerCase().includes(q)))
  }, [zone, query])

  return (
    <div>
      <PageHero
        eyebrow="Election monitoring & management"
        title={<>Protect<br /><span className="text-brand">every vote.</span></>}
        intro="How the Shinkafan Nupe 2027 campaign organises, monitors and follows the 2027 governorship election, from each polling unit to the state collation centre."
      />

      <section className="border-b-2 border-ink bg-paper-2">
        <dl className="mx-auto grid max-w-7xl px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
          {STATUS.map((s, i) => (
            <div key={s.label} className={`py-5 sm:px-6 sm:first:pl-0 ${i ? 'border-t border-line sm:border-t-0 sm:border-l sm:border-ink' : ''}`}>
              <dt className="text-[11px] font-bold tracking-[0.16em] text-ink-soft uppercase">{s.label}</dt>
              <dd className="mt-1 text-lg font-extrabold">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <Eyebrow>Chain of custody</Eyebrow>
        <h2 className="display mt-4 text-4xl sm:text-6xl">From unit to state</h2>
        <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CHAIN.map((c, i) => (
            <li key={c.level} className="min-w-0">
              <Link to={c.to} className="group flex h-full flex-col border-2 border-ink bg-white p-5 transition-shadow hover:shadow-[6px_6px_0_#141614]">
                <div className="flex items-start justify-between gap-3">
                  <span className="display text-4xl text-signal">{String(i + 1).padStart(2, '0')}</span>
                  <span className="bg-forest px-2 py-1 font-mono text-xs font-bold text-white">{c.form}</span>
                </div>
                <h3 className="mt-4 text-lg font-extrabold">{c.level}</h3>
                <p className="text-sm font-bold text-brand-dark">{c.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{c.task}</p>
                <span className="btn btn-red mt-auto w-full !py-3 text-xs group-hover:shadow-none">{c.cta} <ArrowRight className="h-4 w-4" /></span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-ink-soft">Cards 01 to 03 are for authorised election managers. Each one sees only the locations assigned to them.</p>

        <Link to="/elections/managers" className="group mt-6 flex flex-col gap-4 border-2 border-ink bg-forest p-5 text-paper transition-shadow hover:shadow-[6px_6px_0_#141614] sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <span className="flex items-start gap-4">
            <Users className="mt-1 h-8 w-8 shrink-0 text-mint" />
            <span>
              <span className="display block text-3xl sm:text-4xl">Our election managers</span>
              <span className="mt-1 block text-sm text-white/80">Search any polling unit to see who is in charge there, with their phone number, up to ward, LGA, zone and state.</span>
            </span>
          </span>
          <span className="btn btn-paper shrink-0 !py-3 text-xs">Find a manager <ArrowRight className="h-4 w-4" /></span>
        </Link>
      </section>

      <section className="bg-forest text-paper">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <Eyebrow className="text-mint">Election plan</Eyebrow>
          <h2 className="display mt-4 text-4xl sm:text-6xl">Four stages</h2>
          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PHASES.map((p) => (
              <div key={p.title} className="border-t-2 border-white/40 pt-4">
                <h3 className="text-lg font-extrabold">{p.title}</h3>
                <ul className="mt-3 space-y-2 text-sm text-white/80">
                  {p.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <Eyebrow>Monitoring coverage</Eyebrow>
        <h2 className="display mt-4 text-4xl sm:text-6xl">All 25 LGAs</h2>
        <div className="mt-8 flex flex-col gap-4 border-b-2 border-ink pb-5 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by zone">
            {ZONES.map((z) => (
              <button
                key={z}
                type="button"
                aria-pressed={zone === z}
                onClick={() => setZone(z)}
                className={`border-2 border-ink px-3 py-2 text-xs font-bold tracking-[0.08em] uppercase ${zone === z ? 'bg-ink text-paper' : 'bg-white hover:bg-paper-2'}`}
              >
                {z}
              </button>
            ))}
          </div>
          <label className="relative block w-full md:w-72">
            <span className="sr-only">Search local governments</span>
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search LGA" className="field !pl-9" />
          </label>
        </div>
        {lgas.length === 0 ? (
          <p className="py-10 text-lg">No local government matches that search.</p>
        ) : (
          <ul className="grid sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">
            {lgas.map((l) => (
              <li key={l.name} className="flex items-center justify-between gap-3 border-b border-line py-3">
                <span className="min-w-0">
                  <span className="block font-extrabold">{l.name}</span>
                  <span className="block text-xs text-ink-soft">{l.zoneName}</span>
                </span>
                <Link to={`/elections/managers?lga=${encodeURIComponent(l.name)}`} className="shrink-0 text-xs font-bold text-signal underline">Managers</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="border-t-2 border-ink bg-paper-2">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="max-w-2xl">
            <h2 className="display text-3xl sm:text-5xl">Stand for your polling unit</h2>
            <p className="mt-3 text-ink-soft">
              Register as a mobiliser with your ward and polling unit. INEC alone conducts the election and declares results; campaign records are for internal monitoring.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
            <Link to="/id-card" className="btn btn-red">Register as a mobiliser <ArrowRight className="h-4 w-4" /></Link>
            <a href="https://inecnigeria.org" target="_blank" rel="noreferrer" className="btn btn-ink">INEC timetable <ExternalLink className="h-4 w-4" /></a>
          </div>
        </div>
      </section>
    </div>
  )
}
