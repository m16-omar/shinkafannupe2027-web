import { API_BASE } from './api'

export interface NigerLga {
  id: string
  code: string
  name: string
  /** e.g. "Niger East (Zone B)" */
  senatorial_zone: string
}

export interface NigerWard {
  id: string
  lga_id: string
  code: string
  name: string
}

export interface NigerPollingUnit {
  id: string
  ward_id: string
  /** e.g. "PU 004" */
  code: string
  name: string
  /** Full INEC delimitation code, e.g. "26/06/04/004" */
  inec_code: string
}

/**
 * Until the backend serves /api/niger/*, these read the same data from static
 * files in public/data/niger. Set VITE_NIGER_LOCATIONS_API=true to switch.
 */
const USE_API = import.meta.env.VITE_NIGER_LOCATIONS_API === 'true'

const url = (path: string) => (USE_API ? `${API_BASE}/niger/${path}` : `/data/niger/${path}.json`)

const cache = new Map<string, Promise<unknown[]>>()

function getList<T>(path: string): Promise<T[]> {
  let pending = cache.get(path)
  if (!pending) {
    pending = fetch(url(path), { headers: { Accept: 'application/json' } }).then(async (res) => {
      if (!res.ok) throw new Error(`Location request failed (${res.status})`)
      const body = await res.json()
      const list = Array.isArray(body) ? body : body?.data
      if (!Array.isArray(list)) throw new Error('Unexpected location response')
      return list
    })
    // Keep successes only, so a dropped connection can be retried
    pending.catch(() => cache.delete(path))
    cache.set(path, pending)
  }
  return pending as Promise<T[]>
}

export const fetchNigerLgas = () => getList<NigerLga>('lgas')
export const fetchNigerWards = (lgaId: string) => getList<NigerWard>(`lgas/${encodeURIComponent(lgaId)}/wards`)
export const fetchNigerPollingUnits = (wardId: string) =>
  getList<NigerPollingUnit>(`wards/${encodeURIComponent(wardId)}/polling-units`)

export const pollingUnitLabel = (pu: Pick<NigerPollingUnit, 'code' | 'name'>) => `${pu.code}, ${pu.name}`
