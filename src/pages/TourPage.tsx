import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowRight, BellRing, CalendarDays, Check, Clock, HelpCircle, Loader2, MapPin, Users, X } from 'lucide-react'
import type { AttendanceResponse, TourStop as Stop } from '../data/content'
import { fetchTour, respondToStop } from '../services/api'
import { useApiData } from '../lib/useApiData'
import { useAuth } from '../lib/auth'
import { useTitle } from '../lib/useTitle'
import { splitDate } from '../lib/date'
import { PageHero } from '../components/ui'
import { EmptyState, ErrorState, errorText } from '../components/states'

/*
 * One tour: the Gubernatorial Campaign Council (GCC). Same layout as the NCM site's tour pages,
 * without the second (movement) tour.
 */
export const TOUR = {
  short: 'GCC Tour',
  name: 'Gubernatorial Campaign Council',
  intro:
    'Campaign council rallies, inaugurations and stakeholder meetings led by the Gubernatorial Campaign Council across Niger South, Niger East and Niger North.',
}

const BACK = '/tour'

export default function TourPage() {
  useTitle('Campaign tour')
  const { supporter } = useAuth()
  // Reload when the person signs in or out, so their own answers show.
  const signedIn = supporter ? 'in' : supporter === null ? 'out' : 'checking'
  const { data, error, loading, retry, set } = useApiData(signedIn === 'checking' ? null : `tour:${signedIn}`, fetchTour)

  const list = data ?? []
  const upcoming = list.filter((t) => t.status !== 'Completed')
  const past = list.filter((t) => t.status === 'Completed').reverse()

  const update = (id: number, myResponse: AttendanceResponse) =>
    data && set(data.map((t) => (t.id === id ? { ...t, myResponse } : t)))

  return (
    <div>
      <PageHero chip={`Campaign tour · ${TOUR.short}`} title={<>{TOUR.name}</>} intro={TOUR.intro} />

      <section className="container-x py-12 sm:py-16">
        <div className="flex items-baseline justify-between border-b border-line pb-4">
          <p className="text-xs font-extrabold tracking-[0.18em] text-blue uppercase">Upcoming stops</p>
          {!loading && !error && <span className="text-sm font-semibold text-muted">{upcoming.length} scheduled</span>}
        </div>

        {loading || signedIn === 'checking' ? (
          <div className="space-y-4 py-6" aria-busy="true">
            {[0, 1].map((i) => <div key={i} className="h-44 animate-pulse rounded-3xl bg-sky/60" />)}
          </div>
        ) : error ? (
          <div className="pt-8"><ErrorState error={error} onRetry={retry} title="Could not load tour dates" /></div>
        ) : upcoming.length === 0 ? (
          <div className="pt-8">
            <EmptyState
              icon={<CalendarDays className="h-8 w-8" />}
              title="No dates yet"
              action={<Link to="/get-involved#updates" className="btn btn-blue"><BellRing className="h-4 w-4" /> Alert me when the tour is near me</Link>}
            >
              New {TOUR.short} dates are being confirmed. Sign up and we'll tell you when the campaign council is coming to your area.
            </EmptyState>
          </div>
        ) : (
          <ol>
            {upcoming.map((t) => <StopRow key={t.id} stop={t} onAnswer={update} />)}
          </ol>
        )}

        {past.length > 0 && (
          <div className="mt-16">
            <div className="border-b border-line pb-4">
              <p className="text-xs font-extrabold tracking-[0.18em] text-blue uppercase">Where we've been</p>
            </div>
            <ul>
              {past.map((t) => (
                <li key={t.id} className="grid gap-1 border-b border-line py-4 sm:grid-cols-12 sm:gap-6">
                  <span className="text-sm font-bold text-navy sm:col-span-3">{t.date}</span>
                  <span className="font-semibold text-ink sm:col-span-6">{t.title}</span>
                  <span className="text-sm text-muted sm:col-span-3 sm:text-right">{t.lga}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <InviteBand />
    </div>
  )
}

function StopRow({ stop, onAnswer }: { stop: Stop; onAnswer: (id: number, r: AttendanceResponse) => void }) {
  const d = splitDate(stop.date)
  return (
    <li className="grid gap-5 border-b border-line py-8 md:grid-cols-12 md:gap-10 md:py-10">
      <div className="flex items-baseline gap-4 md:col-span-3 md:block">
        <div className="display text-6xl text-navy sm:text-8xl">{d.day}</div>
        <div>
          <div className="display text-2xl text-navy">{d.month} {d.year}</div>
          <div className="text-sm text-muted">{d.weekday}</div>
        </div>
      </div>

      <div className="min-w-0 md:col-span-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-navy px-3 py-1 text-xs font-bold tracking-[0.1em] text-white uppercase">{stop.lga}</span>
          <span className="rounded-full bg-sky px-3 py-1 text-xs font-bold tracking-[0.1em] text-blue-dark uppercase">{stop.zone}</span>
          {stop.status === 'Postponed' && (
            <span className="rounded-full bg-red px-3 py-1 text-xs font-bold tracking-[0.1em] text-white uppercase">Postponed</span>
          )}
        </div>
        <h2 className="display mt-4 text-2xl leading-snug text-navy sm:text-3xl">{stop.title}</h2>
        {stop.description && <p className="mt-3 leading-relaxed text-ink/75">{stop.description}</p>}
        <div className="mt-4 space-y-2 text-sm">
          <div className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red" /><span className="font-semibold text-ink">{stop.venue}</span></div>
          <div className="flex gap-2.5"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-red" /><span className="font-semibold text-ink">{stop.time}</span></div>
          {stop.audience && (
            <div className="flex gap-2.5"><Users className="mt-0.5 h-4 w-4 shrink-0 text-red" /><span className="font-semibold text-ink">{stop.audience}</span></div>
          )}
        </div>
      </div>

      <div className="min-w-0 md:col-span-3">
        {stop.status === 'Upcoming' && <AttendancePicker stop={stop} onAnswer={onAnswer} />}
      </div>
    </li>
  )
}

const CHOICES: { value: AttendanceResponse; label: string; Icon: typeof Check; on: string }[] = [
  { value: 'yes', label: 'I will attend', Icon: Check, on: 'bg-blue text-white border-blue' },
  { value: 'no', label: 'I will not attend', Icon: X, on: 'bg-red text-white border-red' },
  { value: 'maybe', label: 'I am not sure yet', Icon: HelpCircle, on: 'bg-navy text-white border-navy' },
]

/** New visitors register first; signed-in supporters answer with one tap and can change it later. */
function AttendancePicker({ stop, onAnswer }: { stop: Stop; onAnswer: (id: number, r: AttendanceResponse) => void }) {
  const { supporter } = useAuth()
  const [saving, setSaving] = useState<AttendanceResponse | null>(null)
  const answer = stop.myResponse ?? null

  if (supporter === undefined) {
    return <div className="flex items-center gap-2 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" /> Checking your account…</div>
  }
  if (!supporter) {
    return (
      <div>
        <Link to={`/join?next=${encodeURIComponent(BACK)}`} className="btn btn-red w-full">Register to attend</Link>
        <p className="mt-2 text-center text-xs text-muted">
          Already registered? <Link to={`/login?next=${encodeURIComponent(BACK)}`} className="font-bold text-blue underline">Log in</Link>
        </p>
      </div>
    )
  }

  const choose = async (value: AttendanceResponse) => {
    if (saving || value === answer) return
    setSaving(value)
    try {
      const res = await respondToStop(stop.id, value)
      onAnswer(stop.id, res.response)
      toast.success(res.message)
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setSaving(null)
    }
  }

  return (
    <fieldset>
      <legend className="mb-2 text-xs font-extrabold tracking-[0.12em] text-navy uppercase">Will you attend?</legend>
      <div className="grid gap-2">
        {CHOICES.map(({ value, label, Icon, on }) => {
          const selected = answer === value
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected}
              disabled={Boolean(saving)}
              onClick={() => choose(value)}
              className={`flex min-h-12 items-center gap-2 rounded-xl border px-3 text-left text-sm font-bold transition-colors disabled:opacity-70 ${selected ? on : 'border-line bg-white text-ink hover:border-blue/40 hover:bg-sky/50'}`}
            >
              {saving === value ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : <Icon className="h-4 w-4 shrink-0" />}
              {label}
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-xs text-muted">{answer ? 'Saved. You can change your answer any time.' : 'Tap one to save your answer.'}</p>
    </fieldset>
  )
}

function InviteBand() {
  return (
    <section className="bg-navy text-white">
      <div className="container-x flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center lg:py-16">
        <div>
          <h2 className="display text-4xl sm:text-5xl">Invite us to your community</h2>
          <p className="mt-3 max-w-xl text-white/75">
            Community elders and ward coordinators can send an invitation directly to the Gubernatorial Campaign Council.
          </p>
        </div>
        <Link to="/contact?topic=event" className="btn btn-red shrink-0">Send an invitation <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </section>
  )
}
