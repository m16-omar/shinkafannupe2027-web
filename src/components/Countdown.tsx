import { useEffect, useState } from 'react'

const UNITS = [
  { key: 'w', label: 'Weeks', one: 'Week', ms: 6048e5 },
  { key: 'd', label: 'Days', one: 'Day', ms: 864e5 },
  { key: 'h', label: 'Hours', one: 'Hour', ms: 36e5 },
  { key: 'm', label: 'Mins', one: 'Min', ms: 6e4 },
  { key: 's', label: 'Secs', one: 'Sec', ms: 1e3 },
] as const

function split(remaining: number) {
  let left = Math.max(0, remaining)
  return UNITS.map((u) => {
    const v = Math.floor(left / u.ms)
    left -= v * u.ms
    return { ...u, value: v }
  })
}

/** Same countdown as the launch page (weeks → seconds), ticking on the second. */
export function useCountdown(target: string) {
  const end = new Date(target).getTime()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (now >= end) return
    const t = setTimeout(() => setNow(Date.now()), 1000 - (Date.now() % 1000))
    return () => clearTimeout(t)
  }, [now, end])
  return { parts: split(end - now), done: now >= end }
}

export function Countdown({ target, light = true }: { target: string; light?: boolean }) {
  const { parts } = useCountdown(target)
  return (
    <div className="grid grid-cols-5 gap-2 sm:gap-3" role="timer" aria-label="Time remaining">
      {parts.map((p) => (
        <div
          key={p.key}
          className={`rounded-2xl px-1 py-3 text-center sm:py-4 ${
            light ? 'bg-white/10 ring-1 ring-white/15 backdrop-blur' : 'bg-white shadow-[var(--shadow-soft)] ring-1 ring-line'
          } ${p.key === 'w' || p.key === 'd' ? 'border-b-[3px] border-red' : ''}`}
        >
          <span className={`display block text-2xl tabular-nums sm:text-4xl ${light ? 'text-white' : 'text-navy'}`}>
            {String(p.value).padStart(2, '0')}
          </span>
          <span className={`mt-1 block text-[0.62rem] font-bold tracking-[0.14em] uppercase sm:text-[0.7rem] ${light ? 'text-white/65' : 'text-muted'}`}>
            {p.value === 1 ? p.one : p.label}
          </span>
        </div>
      ))}
    </div>
  )
}
