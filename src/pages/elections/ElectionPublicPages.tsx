import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, MapPin, Phone, Search } from 'lucide-react'
import { NIGER_STATE_LGAS } from './kit'
import { fetchElectionFeed, fetchElectionManagers, telLink, type ElectionManagerEntry, type ElectionReport } from '../../services/api'
import { useApiData } from '../../lib/useApiData'
import { useWards } from '../../lib/useWards'
import { EmptyState, ErrorState, LoadingGrid } from '../../components/states'
import { FilterPanel, SampleTag, SelectFilter } from './kit'

const ZONES = [...new Map(NIGER_STATE_LGAS.map((l) => [l.zone, `${l.zoneName} (${l.zone})`])).entries()]
const LEVELS: [string, string][] = [['pu', 'Polling unit'], ['ward', 'Ward'], ['lga', 'Local government'], ['zone', 'Zone'], ['state', 'State']]

/** Typing in a search box shouldn't hit the server on every key. */
function useDebounced(value: string, ms = 400) {
  const [out, setOut] = useState(value)
  useEffect(() => {
    const id = window.setTimeout(() => setOut(value), ms)
    return () => window.clearTimeout(id)
  }, [value, ms])
  return out
}

function useLocationFilters<T extends Record<string, string>>(initial: T) {
  const [filters, setFilters] = useState(initial)
  const wards = useWards(filters.lga)
  const lgas = NIGER_STATE_LGAS.filter((l) => !filters.zone || l.zone === filters.zone)
  const update = (key: keyof T, value: string) =>
    setFilters((f) => ({
      ...f,
      [key]: value,
      ...(key === 'zone' ? { lga: '', ward: '' } : {}),
      ...(key === 'lga' ? { ward: '' } : {}),
    }))
  const active = Object.values(filters).filter(Boolean).length
  return { filters, update, reset: () => setFilters(initial), wards, lgas, active }
}

function PageTop({ title, intro }: { title: string; intro: string }) {
  return (
    <>
      <Link to="/elections" className="inline-flex min-h-11 items-center gap-2 text-sm font-extrabold underline"><ArrowLeft className="h-4 w-4" /> Elections</Link>
      <h1 className="display mt-3 text-4xl sm:text-6xl">{title}</h1>
      <p className="mt-2 mb-6 max-w-2xl text-ink-soft">{intro}</p>
    </>
  )
}

interface LocationFilterState {
  filters: { zone: string; lga: string; ward: string }
  update: (key: 'zone' | 'lga' | 'ward', value: string) => void
  wards: string[]
  lgas: typeof NIGER_STATE_LGAS
}

function LocationSelects({ f }: { f: LocationFilterState }) {
  return (
    <>
      <SelectFilter label="Zone" value={f.filters.zone} onChange={(v) => f.update('zone', v)} all="All zones" options={ZONES} />
      <SelectFilter label="LGA" value={f.filters.lga} onChange={(v) => f.update('lga', v)} all="All LGAs" options={f.lgas.map((l) => [l.name, l.name])} />
      <SelectFilter label="Ward" value={f.filters.ward} onChange={(v) => f.update('ward', v)} all={f.filters.lga ? 'All wards' : 'Choose an LGA first'} options={f.wards.map((w) => [w, w])} disabled={!f.wards.length} />
    </>
  )
}

function SearchBox({ value, onChange, placeholder, className = '' }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return (
    <label className={`relative block ${className}`}>
      <span className="field-label">Search</span>
      <Search className="absolute bottom-3.5 left-3 h-4 w-4 text-ink-soft" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="field !pl-9" />
    </label>
  )
}

// ─── Card 04: approved results & incidents ───────────────────────────────

export function ElectionResultsPage() {
  const f = useLocationFilters({ kind: '', zone: '', lga: '', ward: '', polling_unit: '' })
  const pu = useDebounced(f.filters.polling_unit)
  const params = { ...f.filters, polling_unit: pu }
  const { data, loading, error, retry } = useApiData(`feed:${JSON.stringify(params)}`, () => fetchElectionFeed(params))
  const count = data?.length ?? 0

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-12">
      <PageTop title="Results & incidents" intro="Reports from our polling units, wards and local governments, published after review by the situation room. INEC alone declares official results." />
      <FilterPanel active={f.active} resultLabel={`Show ${count} ${count === 1 ? 'report' : 'reports'}`} onClear={f.reset}>
        <SelectFilter label="Type" value={f.filters.kind} onChange={(v) => f.update('kind', v)} all="Results and incidents" options={[['result', 'Results'], ['incident', 'Incidents']]} />
        <LocationSelects f={f} />
        <SearchBox value={f.filters.polling_unit} onChange={(v) => f.update('polling_unit', v)} placeholder="Polling unit or INEC code" className="sm:col-span-2 lg:col-span-1" />
      </FilterPanel>
      {loading ? <LoadingGrid count={4} className="lg:grid-cols-2" />
        : error ? <ErrorState error={error} onRetry={retry} title="Could not load reports" />
          : !data?.length ? (
            <EmptyState title={f.active ? 'No matching reports' : 'No published reports yet'}>
              {f.active ? 'Try fewer filters.' : 'Approved results and incidents appear here on election day.'}
            </EmptyState>
          ) : (
            <ul className="mt-5 grid gap-4 lg:grid-cols-2">{data.map((r) => <FeedCard key={r.id} report={r} />)}</ul>
          )}
    </div>
  )
}

function FeedCard({ report: r }: { report: ElectionReport }) {
  const images = r.media.filter((m) => m.kind === 'image' && m.url)
  const video = r.media.find((m) => m.kind === 'video' && m.url)
  return (
    <li className="min-w-0 border-2 border-ink bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`px-2 py-0.5 text-[11px] font-extrabold tracking-[0.08em] uppercase ${r.kind === 'result' ? 'bg-brand text-white' : 'bg-signal text-white'}`}>{r.kind_label}</span>
        {r.kind === 'incident' && <span className="border-2 border-ink px-2 py-0.5 text-[11px] font-extrabold uppercase">{r.severity_label}</span>}
        <span className="text-xs text-ink-soft">{new Date(r.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span>
      </div>
      <h2 className="mt-3 text-lg leading-snug font-extrabold">{r.title}</h2>
      <p className="mt-1 flex items-start gap-1.5 text-sm font-bold text-ink-soft"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-signal" />{r.place}</p>
      <p className="mt-3 text-sm leading-relaxed whitespace-pre-line">{r.body}</p>
      {r.kind === 'result' && r.party_results.length > 0 && (
        <table className="mt-4 w-full text-sm">
          <tbody>
            {r.party_results.map((p) => (
              <tr key={p.party} className="border-t border-line"><td className="py-1.5 font-bold">{p.party}</td><td className="py-1.5 text-right font-mono font-bold">{p.votes.toLocaleString()}</td></tr>
            ))}
          </tbody>
        </table>
      )}
      {(images.length > 0 || video) && (
        <div className="mt-4 flex gap-2 overflow-x-auto">
          {images.map((m) => (
            <a key={m.url} href={m.url!} target="_blank" rel="noreferrer" className="shrink-0"><img src={m.url!} alt="" loading="lazy" className="h-24 w-32 border-2 border-ink object-cover" /></a>
          ))}
          {video && <video src={video.url!} controls preload="metadata" className="h-24 shrink-0 border-2 border-ink bg-ink" />}
        </div>
      )}
    </li>
  )
}

// ─── Our election managers ───────────────────────────────────────────────

export function ElectionManagersPage() {
  const [search] = useSearchParams()
  const lga = search.get('lga') ?? ''
  const f = useLocationFilters({ level: '', zone: '', lga: NIGER_STATE_LGAS.some((l) => l.name === lga) ? lga : '', ward: '', polling_unit: '', q: '' })
  const q = useDebounced(f.filters.q)
  const pu = useDebounced(f.filters.polling_unit)
  const params = { ...f.filters, q, polling_unit: pu }
  const { data, loading, error, retry } = useApiData(`managers:${JSON.stringify(params)}`, () => fetchElectionManagers(params))
  const count = data?.length ?? 0

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-12">
      <PageTop title="Our election managers" intro="Find the people protecting the vote at every polling unit, ward, local government, zone and across the state." />
      <FilterPanel active={f.active} resultLabel={`Show ${count} ${count === 1 ? 'manager' : 'managers'}`} onClear={f.reset} columns="lg:grid-cols-4">
        <SearchBox value={f.filters.polling_unit} onChange={(v) => f.update('polling_unit', v)} placeholder="Polling unit name or INEC code" className="sm:col-span-2" />
        <SearchBox value={f.filters.q} onChange={(v) => f.update('q', v)} placeholder="Name or place" className="sm:col-span-2" />
        <SelectFilter label="Level" value={f.filters.level} onChange={(v) => f.update('level', v)} all="All levels" options={LEVELS} />
        <LocationSelects f={f} />
      </FilterPanel>
      {loading ? <LoadingGrid count={6} />
        : error ? <ErrorState error={error} onRetry={retry} title="Could not load election managers" />
          : !data?.length ? (
            <EmptyState title={f.active ? 'No one matches' : 'Managers are being appointed'}>
              {f.active ? 'Try a different polling unit or fewer filters.' : 'Election managers will be listed here as they are confirmed.'}
            </EmptyState>
          ) : (
            <>
              <p className="mt-5 text-sm font-bold" aria-live="polite">{count} {count === 1 ? 'manager' : 'managers'}{count >= 300 ? ' (showing the first 300; narrow your search)' : ''}</p>
              <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.map((m) => <ManagerCard key={m.id} m={m} />)}</ul>
            </>
          )}
    </div>
  )
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase()
}

function ManagerCard({ m }: { m: ElectionManagerEntry }) {
  const where = m.level === 'pu' ? m.polling_unit : m.level === 'ward' ? `${m.ward} ward` : m.level === 'lga' ? `${m.lga} LGA` : m.level === 'zone' ? m.zone_label : 'Niger State'
  return (
    <li className="flex min-w-0 gap-4 border-2 border-ink bg-white p-4">
      {m.photo ? (
        <img src={m.photo} alt="" loading="lazy" className="h-16 w-16 shrink-0 border-2 border-ink object-cover" />
      ) : (
        <span className="grid h-16 w-16 shrink-0 place-items-center bg-forest font-display text-2xl text-paper" aria-hidden>{initials(m.name)}</span>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-extrabold">{m.name}</p>
          {m.is_sample && <SampleTag />}
        </div>
        <p className="text-xs font-bold tracking-[0.08em] text-brand-dark uppercase">{m.role}</p>
        <p className="mt-2 text-sm font-bold break-words">{where}</p>
        <p className="text-xs text-ink-soft">
          {[m.level === 'pu' && m.ward, m.level !== 'zone' && m.level !== 'state' && m.lga, m.zone_label].filter(Boolean).join(' · ')}
          {m.polling_unit_code && <span className="block font-mono">{m.polling_unit_code}</span>}
        </p>
        <a href={telLink(m.phone)} className="mt-3 inline-flex min-h-11 items-center gap-2 border-2 border-ink px-3 text-sm font-extrabold hover:bg-paper-2">
          <Phone className="h-4 w-4 text-signal" /> {m.phone}
        </a>
      </div>
    </li>
  )
}
