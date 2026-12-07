import type { ReactNode } from 'react'
import { AlertTriangle, RotateCw } from 'lucide-react'
import { ApiError } from '../services/api'

export function LoadingGrid({ count = 6, className = 'sm:grid-cols-2 lg:grid-cols-3' }: { count?: number; className?: string }) {
  return (
    <ul className={`grid gap-6 ${className}`} aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="card animate-pulse overflow-hidden">
          <div className="aspect-[16/10] bg-sky" />
          <div className="space-y-3 p-6">
            <div className="h-5 w-3/4 rounded-full bg-sky" />
            <div className="h-3 w-full rounded-full bg-sky" />
            <div className="h-3 w-2/3 rounded-full bg-sky" />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function errorText(err: unknown) {
  if (err instanceof ApiError || err instanceof Error) return err.message
  return 'Something went wrong while loading. Check your connection and try again.'
}

export function ErrorState({ error, onRetry, title = 'Could not load this page' }: { error: unknown; onRetry?: () => void; title?: string }) {
  return (
    <div className="card mx-auto max-w-xl px-6 py-10 text-center" role="alert">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red/10 text-red">
        <AlertTriangle className="h-7 w-7" />
      </span>
      <h2 className="display mt-5 text-2xl text-navy">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-muted">{errorText(error)}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-navy mt-6">
          <RotateCw className="h-4 w-4" /> Try again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="dots relative overflow-hidden rounded-[2rem] border border-dashed border-sky-2 bg-white/70 px-6 py-14 text-center sm:py-20">
      {icon && <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-sky text-blue">{icon}</span>}
      <h2 className="display mt-5 text-3xl text-navy sm:text-4xl">{title}</h2>
      {children && <div className="mx-auto mt-3 max-w-lg text-muted">{children}</div>}
      {action && <div className="mt-7 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}
