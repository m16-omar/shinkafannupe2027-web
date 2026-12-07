import { site } from '../data/content'

type LogoProps = { light?: boolean }

export function GrainIcon({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-paddy-700" />
      <g className="fill-harvest-400">
        <ellipse cx="32" cy="18" rx="5" ry="9" />
        <ellipse cx="22" cy="32" rx="5" ry="9" transform="rotate(-30 22 32)" />
        <ellipse cx="42" cy="32" rx="5" ry="9" transform="rotate(30 42 32)" />
        <rect x="30.5" y="26" width="3" height="28" rx="1.5" />
      </g>
    </svg>
  )
}

export default function Logo({ light = false }: LogoProps) {
  return (
    <a href="#top" className="flex items-center gap-2.5">
      <GrainIcon />
      <span
        className={`font-display text-xl font-bold tracking-tight ${
          light ? 'text-husk' : 'text-paddy-800'
        }`}
      >
        {site.name}
      </span>
    </a>
  )
}
