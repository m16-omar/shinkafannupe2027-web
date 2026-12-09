/* Pieces the election pages share. Ported from the NCM site and restyled for this one. */
import { useState, type ReactNode } from 'react'
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import { ZONES } from '../../data/content'
import { Chip, PageHero as SitePageHero } from '../../components/ui'

export const NIGER_STATE_LGAS = ZONES.flatMap((z) => z.lgas.map((name) => ({ name, zone: z.code, zoneName: z.name })))
  .sort((a, b) => a.name.localeCompare(b.name))

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string; mark?: string }) {
  return <Chip className={className}>{children}</Chip>
}

export function PageHero({ eyebrow, title, intro, children }: { eyebrow: string; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return <SitePageHero chip={eyebrow} title={title} intro={intro}>{children}</SitePageHero>
}

export function FilterPanel({ active, resultLabel, onClear, children, columns = 'lg:grid-cols-5' }: {
  active: number
  resultLabel: string
  onClear: () => void
  children: ReactNode
  columns?: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="card">
      <div className="flex items-center justify-between gap-3 p-3 lg:hidden">
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="btn btn-ghost btn-sm">
          <SlidersHorizontal className="h-4 w-4" />
          Search &amp; filter
          {active > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-red px-1 text-[11px] text-white">{active}</span>}
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {active > 0 && (
          <button type="button" onClick={onClear} className="flex min-h-11 items-center gap-1 text-sm font-bold text-red">
            <X className="h-4 w-4" /> Clear
          </button>
        )}
      </div>
      <div className={`${open ? 'grid' : 'hidden'} gap-3 border-t border-line p-4 sm:grid-cols-2 lg:grid lg:border-t-0 ${columns}`}>
        {children}
        <div className="flex gap-2 self-end sm:col-span-2 lg:col-span-1">
          <button type="button" onClick={onClear} disabled={!active} className="btn btn-ghost btn-sm min-w-0 flex-1">
            <X className="h-4 w-4" /> Clear filters
          </button>
          <button type="button" onClick={() => setOpen(false)} className="btn btn-red btn-sm min-w-0 flex-1 lg:hidden">{resultLabel}</button>
        </div>
      </div>
    </div>
  )
}

export function SelectFilter({ label, value, onChange, all, options, disabled }: {
  label: string
  value: string
  onChange: (value: string) => void
  all: string
  options: [string, string][]
  disabled?: boolean
}) {
  return (
    <label className="block min-w-0">
      <span className="label">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} className="input disabled:opacity-50">
        <option value="">{all}</option>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </label>
  )
}

/** Small "Sample" tag for entries added for review. */
export function SampleTag({ className = '' }: { className?: string }) {
  return <span className={`rounded-full bg-gold px-2 py-0.5 text-[10px] font-extrabold tracking-[0.12em] text-ink uppercase ${className}`}>Sample</span>
}
