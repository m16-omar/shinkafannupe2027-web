import { PILLARS, type Pillar } from '../data/manifesto'
import { fetchAgenda } from '../services/api'
import { useContent } from './useContent'

/**
 * The manifesto pillars as the secretariat edits them (admin → Agenda): title, icon, summary and
 * highlights come from the API; the budget figures stay with the website's copy of the manifesto,
 * matched by web address. Falls back to the built-in copy when the API is empty or unreachable.
 */
export function usePillars(): Pillar[] {
  const agenda = useContent('agenda', fetchAgenda, [])
  if (!agenda.length) return PILLARS
  return agenda.map((a, i) => {
    const base = PILLARS.find((p) => p.slug === a.slug)
    return {
      n: i + 1,
      slug: a.slug,
      title: a.title,
      icon: a.icon,
      summary: a.summary,
      highlights: a.keyTargets.length ? a.keyTargets : base?.highlights ?? [],
      commitment: base?.commitment ?? '',
      envelope: base?.envelope ?? '',
      areas: base?.areas ?? [],
    }
  })
}
