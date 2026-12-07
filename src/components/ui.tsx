import type { ReactNode } from 'react'
import {
  Award, Briefcase, Droplets, Eye, GraduationCap, HeartPulse, Landmark, Route, ShieldCheck, Sprout, TrendingUp, Users, Zap,
  type LucideIcon,
} from 'lucide-react'

/** Icon names the secretariat can choose for agenda pillars and values. */
const ICONS: Record<string, LucideIcon> = {
  sprout: Sprout, shield: ShieldCheck, graduation: GraduationCap, heart: HeartPulse, road: Route, users: Users,
  briefcase: Briefcase, droplets: Droplets, landmark: Landmark, zap: Zap, award: Award, eye: Eye, trending: TrendingUp,
}

export function Icon({ name, className = 'h-6 w-6' }: { name: string; className?: string }) {
  const Cmp = ICONS[name] ?? Sprout
  return <Cmp className={className} aria-hidden="true" />
}

export function Chip({ children, dark = false, className = '' }: { children: ReactNode; dark?: boolean; className?: string }) {
  return (
    <span className={`chip ${dark ? 'chip-dark' : ''} ${className}`}>
      <span className="chip-dot" />
      {children}
    </span>
  )
}

export function SectionHeading({
  chip,
  title,
  intro,
  align = 'left',
  dark = false,
  action,
}: {
  chip?: string
  title: ReactNode
  intro?: ReactNode
  align?: 'left' | 'center'
  dark?: boolean
  action?: ReactNode
}) {
  const centered = align === 'center'
  return (
    <div className={`flex flex-col gap-6 ${centered ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'}`}>
      <div className={centered ? 'max-w-3xl' : 'max-w-2xl'}>
        {chip && <Chip dark={dark}>{chip}</Chip>}
        <h2 className={`display mt-4 text-[2.15rem] sm:text-5xl ${dark ? 'text-white' : 'text-navy'}`}>{title}</h2>
        {intro && <p className={`mt-4 text-base leading-relaxed sm:text-lg ${dark ? 'text-white/75' : 'text-muted'}`}>{intro}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

/** Shared header for inner pages. */
export function PageHero({ chip, title, intro, children }: { chip: string; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <header className="bg-hero relative overflow-hidden text-white">
      <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
      <img
        src="/assets/adp-logo.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -bottom-24 hidden w-[26rem] opacity-[0.07] select-none md:block"
      />
      <div className="container-x relative pt-14 pb-14 sm:pt-20 sm:pb-20">
        <Chip dark>{chip}</Chip>
        <h1 className="display reveal mt-5 max-w-4xl text-[2.6rem] sm:text-6xl lg:text-7xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">{intro}</p>}
        {children}
      </div>
    </header>
  )
}

/** Thin red–white–blue rule, echoing the ADP logo ring. */
export function TriRule({ className = '' }: { className?: string }) {
  return (
    <div className={`flex h-1.5 overflow-hidden rounded-full ${className}`} aria-hidden="true">
      <span className="flex-1 bg-red" />
      <span className="flex-1 bg-white" />
      <span className="flex-1 bg-blue" />
    </div>
  )
}

export function FieldError({ children }: { children?: string }) {
  return children ? <p className="field-error" role="alert">{children}</p> : null
}

/** Hidden spam trap: people never see or fill it; bots usually do. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Website
        <input tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  )
}
