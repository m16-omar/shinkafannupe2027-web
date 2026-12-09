import { useEffect, useState, type ReactNode } from 'react'
import {
  fetchNigerLgas,
  fetchNigerPollingUnits,
  fetchNigerWards,
  pollingUnitLabel,
  type NigerLga,
  type NigerPollingUnit,
  type NigerWard,
} from '../services/nigerLocations'

export interface VoterLocation {
  lgaId: string
  lga: string
  senatorialDistrict: string
  wardId: string
  ward: string
  pollingUnitId: string
  pollingUnit: string
}

type LocationKey = 'lga' | 'ward' | 'pollingUnit'

interface Props {
  value: VoterLocation
  onChange: (next: VoterLocation, changed: LocationKey) => void
  renderError: (key: LocationKey) => ReactNode
  invalid: (key: LocationKey) => Record<string, unknown>
}

const loadLgas = () => fetchNigerLgas()

/** Loads options for `key`; results from an earlier selection are ignored. */
function useOptions<T>(key: string, load: (key: string) => Promise<T[]>) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ id: string; items: T[]; failed: boolean } | null>(null)
  const id = `${key}:${attempt}`

  useEffect(() => {
    if (!key) return
    let live = true
    load(key)
      .then((items) => { if (live) setResult({ id, items, failed: false }) })
      .catch(() => { if (live) setResult({ id, items: [], failed: true }) })
    return () => { live = false }
  }, [key, id, load])

  const current = key && result?.id === id ? result : null
  return {
    items: current?.items ?? [],
    loading: Boolean(key) && !current,
    failed: Boolean(current?.failed),
    retry: () => setAttempt((n) => n + 1),
  }
}

function placeholder(o: { loading: boolean; failed: boolean; items: unknown[] }, ready: boolean, names: { select: string; loading: string; empty: string; failed: string }) {
  if (!ready) return names.select
  if (o.loading) return names.loading
  if (o.failed) return names.failed
  return o.items.length ? names.select : names.empty
}

function RetryNote({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <p className="mt-1.5 text-sm font-semibold text-red" role="alert">
      Couldn't load {what}.{' '}
      <button type="button" onClick={onRetry} className="underline">Try again</button>
    </p>
  )
}

export function VoterLocationFields({ value, onChange, renderError, invalid }: Props) {
  const lgas = useOptions<NigerLga>('niger', loadLgas)
  const wards = useOptions<NigerWard>(value.lgaId, fetchNigerWards)
  const units = useOptions<NigerPollingUnit>(value.wardId, fetchNigerPollingUnits)

  const selectLga = (id: string) => {
    const lga = lgas.items.find((l) => l.id === id)
    onChange(
      {
        lgaId: id,
        lga: lga?.name ?? '',
        senatorialDistrict: lga?.senatorial_zone ?? 'Niger State',
        wardId: '',
        ward: '',
        pollingUnitId: '',
        pollingUnit: '',
      },
      'lga',
    )
  }

  const selectWard = (id: string) => {
    const ward = wards.items.find((w) => w.id === id)
    onChange({ ...value, wardId: id, ward: ward?.name ?? '', pollingUnitId: '', pollingUnit: '' }, 'ward')
  }

  const selectUnit = (id: string) => {
    const unit = units.items.find((u) => u.id === id)
    onChange({ ...value, pollingUnitId: id, pollingUnit: unit ? pollingUnitLabel(unit) : '' }, 'pollingUnit')
  }

  return (
    <>
      <div>
        <label className="label" htmlFor="f-lga">Local government</label>
        <select
          id="f-lga"
          required
          value={value.lgaId}
          onChange={(e) => selectLga(e.target.value)}
          disabled={lgas.loading || lgas.failed}
          aria-busy={lgas.loading}
          className="input disabled:cursor-not-allowed disabled:opacity-60"
          {...invalid('lga')}
        >
          <option value="">{placeholder(lgas, true, { select: 'Select LGA', loading: 'Loading LGAs…', empty: 'No LGAs found', failed: 'LGAs unavailable' })}</option>
          {lgas.items.map((l) => (
            <option key={l.id} value={l.id}>{l.name} — {l.senatorial_zone}</option>
          ))}
        </select>
        {lgas.failed && <RetryNote what="LGAs" onRetry={lgas.retry} />}
        {renderError('lga')}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="min-w-0">
          <label className="label" htmlFor="f-ward">Ward</label>
          <select
            id="f-ward"
            required
            value={value.wardId}
            onChange={(e) => selectWard(e.target.value)}
            disabled={!value.lgaId || wards.loading || wards.failed || wards.items.length === 0}
            aria-busy={wards.loading}
            className="input disabled:cursor-not-allowed disabled:opacity-60"
            {...invalid('ward')}
          >
            <option value="">{placeholder(wards, Boolean(value.lgaId), { select: 'Select Ward', loading: 'Loading wards…', empty: 'No wards found', failed: 'Wards unavailable' })}</option>
            {wards.items.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
          {wards.failed && <RetryNote what="wards" onRetry={wards.retry} />}
          {renderError('ward')}
        </div>
        <div className="min-w-0">
          <label className="label" htmlFor="f-pu">Polling unit</label>
          <select
            id="f-pu"
            required
            value={value.pollingUnitId}
            onChange={(e) => selectUnit(e.target.value)}
            disabled={!value.wardId || units.loading || units.failed || units.items.length === 0}
            aria-busy={units.loading}
            className="input disabled:cursor-not-allowed disabled:opacity-60"
            {...invalid('pollingUnit')}
          >
            <option value="">{placeholder(units, Boolean(value.wardId), { select: 'Select Polling Unit', loading: 'Loading polling units…', empty: 'No polling units found', failed: 'Polling units unavailable' })}</option>
            {units.items.map((u) => <option key={u.id} value={u.id}>{pollingUnitLabel(u)}</option>)}
          </select>
          {units.failed && <RetryNote what="polling units" onRetry={units.retry} />}
          {renderError('pollingUnit')}
        </div>
      </div>
    </>
  )
}
