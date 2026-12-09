import { useEffect, useState } from 'react'
import { fetchNigerLgas, fetchNigerWards } from '../services/nigerLocations'

/** Official ward names for an LGA (by name), for filter dropdowns. */
export function useWards(lga: string) {
  const [state, setState] = useState<{ lga: string; wards: string[] }>({ lga: '', wards: [] })
  useEffect(() => {
    if (!lga) return
    let live = true
    fetchNigerLgas()
      .then((lgas) => {
        const match = lgas.find((l) => l.name === lga)
        return match ? fetchNigerWards(match.id) : []
      })
      .then((wards) => { if (live) setState({ lga, wards: wards.map((w) => w.name) }) })
      .catch(() => { if (live) setState({ lga, wards: [] }) })
    return () => { live = false }
  }, [lga])
  return lga && state.lga === lga ? state.wards : []
}
