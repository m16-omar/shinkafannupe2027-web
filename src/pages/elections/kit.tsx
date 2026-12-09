/* Pieces the election pages share, ported as-is from the NCM site (colours come from this site's tokens). */
import { useState, type ReactNode } from 'react'
import { AlertTriangle, ChevronDown, RotateCw, SlidersHorizontal, X } from 'lucide-react'
import { ZONES } from '../../data/content'
import { errorText } from '../../components/states'

export const NIGER_STATE_LGAS = ZONES.flatMap((z) => z.lgas.map((name) => ({ name, zone: z.code, zoneName: z.name })))
  .sort((a, b) => a.name.localeCompare(b.name))

export function Eyebrow({
  children,
  className = '',
  mark = 'bg-signal',
}: {
  children: ReactNode
  className?: string
  mark?: string
}) {
  return (
    <p className={`eyebrow flex items-center gap-2.5 ${className}`}>
      <span className={`inline-block h-2.5 w-2.5 shrink-0 ${mark}`} />
      {children}
    </p>
  )
}

/** Shared header for inner pages. */
export function PageHero({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string
  title: ReactNode
  intro?: ReactNode
  children?: ReactNode
}) {
  return (
    <header className="relative overflow-hidden bg-forest text-paper">
      <div
        className="pointer-events-none absolute -right-10 -bottom-16 select-none font-display text-[16rem] leading-none text-white/[0.04] sm:text-[22rem]"
        aria-hidden="true"
      >
        2027
      </div>
      <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-12 sm:px-6 sm:pt-20 sm:pb-16 lg:px-8">
        <Eyebrow className="text-mint">{eyebrow}</Eyebrow>
        <h1 className="display mt-5 max-w-4xl text-5xl sm:text-7xl lg:text-8xl">{title}</h1>
        {intro && <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">{intro}</p>}
        {children}
      </div>
      <div className="flag-stripe h-2" />
    </header>
  )
}

/**
 * Filters that stay folded away on phones (so results show first) and open on large screens.
 * `active` is how many filters are set, shown on the toggle.
 */
export function FilterPanel({ active, resultLabel, onClear, children, columns = 'lg:grid-cols-5' }: {
  active: number
  resultLabel: string
  onClear: () => void
  children: ReactNode
  columns?: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-2 border-ink bg-white">
      <div className="flex items-center justify-between gap-3 p-3 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-h-11 items-center gap-2 border-2 border-ink px-3 text-sm font-extrabold"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Search &amp; filter
          {active > 0 && <span className="grid h-5 min-w-5 place-items-center bg-signal px-1 text-[11px] text-white">{active}</span>}
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {active > 0 && (
          <button type="button" onClick={onClear} className="flex min-h-11 items-center gap-1 text-sm font-bold underline">
            <X className="h-4 w-4" /> Clear
          </button>
        )}
      </div>
      <div className={`${open ? 'grid' : 'hidden'} gap-3 border-t-2 border-ink p-4 sm:grid-cols-2 lg:grid lg:border-t-0 ${columns}`}>
        {children}
        <div className="flex gap-2 self-end sm:col-span-2 lg:col-span-1">
          <button
            type="button"
            onClick={onClear}
            disabled={!active}
            className="btn btn-ink min-w-0 flex-1 !px-3 !py-3 text-xs disabled:opacity-40"
          >
            <X className="h-4 w-4" /> Clear filters
          </button>
          <button type="button" onClick={() => setOpen(false)} className="btn btn-red min-w-0 flex-1 !px-3 !py-3 text-xs lg:hidden">
            {resultLabel}
          </button>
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
      <span className="field-label">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} className="field disabled:opacity-50">
        <option value="">{all}</option>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </label>
  )
}

/** Small "Sample" tag for entries added for review. */
export function SampleTag({ className = '' }: { className?: string }) {
  return <span className={`bg-gold px-2 py-0.5 text-[10px] font-extrabold tracking-[0.12em] text-ink uppercase ${className}`}>Sample</span>
}

/** Placeholder cards while a list loads. */
export function LoadingGrid({ count = 6, className = 'sm:grid-cols-2 lg:grid-cols-3', tall = true }: { count?: number; className?: string; tall?: boolean }) {
  return (
    <ul className={`mt-4 grid gap-5 ${className}`} aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="animate-pulse border-2 border-ink/15 bg-white">
          {tall && <div className="aspect-[16/10] bg-paper-2" />}
          <div className="space-y-3 p-5">
            <div className="h-5 w-3/4 bg-paper-2" />
            <div className="h-3 w-full bg-paper-2" />
            <div className="h-3 w-2/3 bg-paper-2" />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function ErrorState({ error, onRetry, title = 'Could not load this page' }: { error: unknown; onRetry?: () => void; title?: string }) {
  return (
    <div className="mt-6 border-2 border-signal bg-signal/5 px-5 py-8 text-center" role="alert">
      <AlertTriangle className="mx-auto h-8 w-8 text-signal" />
      <h2 className="mt-3 text-xl font-extrabold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">{errorText(error)}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-ink mt-5 !py-3 text-xs">
          <RotateCw className="h-4 w-4" /> Try again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mt-6 border-2 border-dashed border-ink bg-paper-2 px-6 py-14 text-center">
      <h2 className="display text-3xl sm:text-4xl">{title}</h2>
      {children && <div className="mx-auto mt-3 max-w-lg text-ink-soft">{children}</div>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
