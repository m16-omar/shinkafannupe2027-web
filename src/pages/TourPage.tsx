import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { BellRing, CalendarDays, Clock, MapPin, Users } from 'lucide-react'
import { ZONES, type AttendanceResponse, type TourStop } from '../data/content'
import { fetchTour, respondToStop } from '../services/api'
import { useApiData } from '../lib/useApiData'
import { useAuth } from '../lib/auth'
import { useTitle } from '../lib/useTitle'
import { splitDate } from '../lib/date'
import { PageHero } from '../components/ui'
import { EmptyState, ErrorState, LoadingGrid, errorText } from '../components/states'

const ANSWERS: [AttendanceResponse, string][] = [['yes', "I'll be there"], ['maybe', 'Maybe'], ['no', "Can't make it"]]

export default function TourPage() {
  useTitle('Campaign tour')
  const { data, error, loading, retry, set } = useApiData('tour', fetchTour)
  const [tab, setTab] = useState<'Upcoming' | 'Completed'>('Upcoming')
  const [zone, setZone] = useState('')

  const stops = (data ?? []).filter((t) => (tab === 'Upcoming' ? t.status !== 'Completed' : t.status === 'Completed'))
  const shown = zone ? stops.filter((t) => t.zone.startsWith(zone)) : stops
  const ordered = tab === 'Completed' ? [...shown].reverse() : shown

  const update = (id: number, myResponse: AttendanceResponse) =>
    data && set(data.map((t) => (t.id === id ? { ...t, myResponse } : t)))

  return (
    <div>
      <PageHero
        chip="On the road"
        title={<>Campaign tour</>}
        intro="Town halls, rallies and consultations across Niger South, Niger East and Niger North. Come and meet the candidate."
      />

      <section className="container-x py-12 sm:py-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex rounded-full bg-white p-1 ring-1 ring-line" role="tablist">
            {(['Upcoming', 'Completed'] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`rounded-full px-5 py-2 text-sm font-bold transition-colors ${tab === t ? 'bg-navy text-white' : 'text-muted hover:text-navy'}`}
              >
                {t === 'Upcoming' ? 'Upcoming' : 'Past stops'}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {[['', 'All zones'], ...ZONES.map((z) => [z.name, z.name])].map(([v, label]) => (
              <button
                key={label}
                type="button"
                onClick={() => setZone(v)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-colors ${zone === v ? 'bg-sky text-blue-dark ring-blue/30' : 'bg-white text-muted ring-line hover:text-navy'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10">
          {loading ? (
            <LoadingGrid count={3} className="lg:grid-cols-1" />
          ) : error ? (
            <ErrorState error={error} onRetry={retry} title="Could not load the tour" />
          ) : ordered.length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="h-8 w-8" />}
              title={tab === 'Upcoming' ? 'New dates coming soon' : 'No past stops yet'}
              action={<Link to="/get-involved#updates" className="btn btn-blue"><BellRing className="h-4 w-4" /> Alert me when the tour is near me</Link>}
            >
              The campaign is planning visits to every local government. Sign up and we'll tell you when the candidate is coming to your area.
            </EmptyState>
          ) : (
            <ul className="grid gap-5">
              {ordered.map((t) => <StopCard key={t.id} stop={t} onAnswer={update} />)}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}

function StopCard({ stop, onAnswer }: { stop: TourStop; onAnswer: (id: number, r: AttendanceResponse) => void }) {
  const { isSignedIn } = useAuth()
  const [busy, setBusy] = useState(false)
  const d = splitDate(stop.date)
  const canAnswer = stop.status !== 'Completed'

  const answer = async (r: AttendanceResponse) => {
    setBusy(true)
    try {
      const res = await respondToStop(stop.id, r)
      onAnswer(stop.id, res.response)
      toast.success(res.message)
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="card overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        <div className="flex items-center gap-4 bg-navy px-6 py-5 text-white sm:w-44 sm:flex-col sm:justify-center sm:gap-1 sm:text-center">
          <span className="display text-5xl">{d.day}</span>
          <span>
            <span className="block text-sm font-bold tracking-widest">{d.month} {d.year}</span>
            <span className="block text-xs text-white/65">{d.weekday}</span>
          </span>
        </div>
        <div className="flex-1 p-6 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-sky px-3 py-1 text-xs font-bold text-blue-dark">{stop.zone}</span>
            {stop.status === 'Postponed' && <span className="rounded-full bg-gold/20 px-3 py-1 text-xs font-bold text-[#8a5a00]">Postponed</span>}
          </div>
          <h3 className="display mt-3 text-2xl text-navy">{stop.title}</h3>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
            <li className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {stop.venue}, {stop.lga}</li>
            <li className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {stop.time}</li>
            <li className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {stop.audience}</li>
          </ul>
          {stop.description && <p className="mt-4 leading-relaxed text-ink/80">{stop.description}</p>}

          {canAnswer && (
            <div className="mt-5 border-t border-line pt-5">
              {isSignedIn ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 text-sm font-semibold text-muted">Will you attend?</span>
                  {ANSWERS.map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      disabled={busy}
                      onClick={() => answer(value)}
                      aria-pressed={stop.myResponse === value}
                      className={`btn btn-sm ${stop.myResponse === value ? (value === 'yes' ? 'btn-blue' : 'btn-navy') : 'btn-ghost'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">
                  <Link to="/login" className="font-bold text-blue">Log in</Link> or <Link to="/join" className="font-bold text-blue">join</Link> to tell the team you're coming.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </li>
  )
}
