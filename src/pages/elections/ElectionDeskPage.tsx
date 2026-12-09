import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, Camera, CheckCircle2, ImagePlus, Loader2, Lock, Plus, Send, Trash2, Video, X } from 'lucide-react'
import { toast } from 'sonner'
import {
  ApiError, fetchElectionDuties, fetchMyElectionReports, submitElectionReport,
  type ElectionAssignment, type ElectionLevel, type ElectionReport, type PartyVotes, type ReportKind,
} from '../../services/api'
import { useAuth } from '../../lib/auth'
import { useApiData } from '../../lib/useApiData'
import { EmptyState, ErrorState } from '../../components/states'

export const DESKS: Record<string, { level: ElectionLevel; number: string; title: string; place: string }> = {
  'polling-unit': { level: 'pu', number: '01', title: 'Polling unit desk', place: 'polling unit' },
  ward: { level: 'ward', number: '02', title: 'Ward desk', place: 'ward' },
  lga: { level: 'lga', number: '03', title: 'Local government desk', place: 'local government' },
}

const MAX_IMAGES = 5
const MAX_IMAGE_MB = 12
const MAX_VIDEO_MB = 50

export function ElectionDeskPage() {
  const { desk = '' } = useParams()
  const config = DESKS[desk]
  const { supporter } = useAuth()
  const ready = Boolean(config && supporter)
  const duties = useApiData(ready ? `duties:${supporter?.membership_id}` : null, fetchElectionDuties)
  const isManager = duties.data?.is_manager === true
  const reports = useApiData(ready && isManager ? `my-reports:${supporter?.membership_id}` : null, fetchMyElectionReports)

  if (!config) return <Navigate to="/elections" replace />

  const back = `/elections/${desk}`
  let content
  if (supporter === undefined || (supporter && duties.loading)) {
    content = <p className="mt-8 flex items-center gap-2 text-ink-soft"><Loader2 className="h-5 w-5 animate-spin" /> Checking your access…</p>
  } else if (!supporter) {
    content = (
      <Gate title="Authorised election managers only">
        <p>Log in with the supporter account the Election Directorate assigned to you.</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Link to={`/login?next=${encodeURIComponent(back)}`} className="btn btn-red !py-3 text-xs">Log in</Link>
          <Link to={`/register?next=${encodeURIComponent(back)}`} className="btn btn-ink !py-3 text-xs">Register first</Link>
        </div>
      </Gate>
    )
  } else if (duties.error) {
    content = <ErrorState error={duties.error} onRetry={duties.retry} title="Could not check your access" />
  } else if (duties.data && !duties.data.is_manager) {
    content = <Gate title="No election duties on this account">{duties.data.message}</Gate>
  } else if (duties.data?.is_manager) {
    const d = duties.data
    const places = d.assignments.filter((a) => a.level === config.level)
    const kinds: ReportKind[] = [...(d.can_report_incidents ? ['incident' as const] : []), ...(d.can_transmit_results ? ['result' as const] : [])]
    if (!places.length) {
      content = (
        <Gate title={`You are not assigned to a ${config.place}`}>
          {d.assignments.length ? (
            <>
              <p>Your assignments are at other levels:</p>
              <ul className="mt-3 space-y-2">
                {d.assignments.map((a) => (
                  <li key={a.id}><Link className="font-bold underline" to={`/elections/${deskFor(a.level)}`}>{a.level_label}: {a.label}</Link></li>
                ))}
              </ul>
            </>
          ) : <p>Ask the Election Directorate to assign your location.</p>}
        </Gate>
      )
    } else if (!kinds.length) {
      content = <Gate title="No reporting permission yet">The Super Admin has not allowed this account to report incidents or transmit results.</Gate>
    } else {
      content = (
        <>
          <p className="mt-2 text-sm text-ink-soft">Signed in as <strong className="text-ink">{d.name}</strong> · {d.role_label}</p>
          <ReportForm places={places} kinds={kinds} onSent={(r) => reports.set([r, ...(reports.data ?? [])])} />
          <MyReports state={reports} level={config.level} />
        </>
      )
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:py-12">
      <Link to="/elections" className="inline-flex min-h-11 items-center gap-2 text-sm font-extrabold underline"><ArrowLeft className="h-4 w-4" /> Elections</Link>
      <p className="mt-4 font-display text-5xl text-signal">{config.number}</p>
      <h1 className="display text-4xl sm:text-6xl">{config.title}</h1>
      <p className="mt-2 text-ink-soft">Report incidents and transmit results for your assigned {config.place} only.</p>
      {content}
    </div>
  )
}

const deskFor = (level: ElectionLevel) => Object.entries(DESKS).find(([, c]) => c.level === level)?.[0] ?? ''

function Gate({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-8 border-2 border-ink bg-white p-5 sm:p-7">
      <Lock className="h-7 w-7 text-signal" />
      <h2 className="mt-3 text-2xl font-extrabold">{title}</h2>
      <div className="mt-2 text-ink-soft">{children}</div>
    </div>
  )
}

const EMPTY_FORM = { title: '', body: '', needs: '', severity: 'medium', accredited: '', valid: '', rejected: '', registered: '' }

function ReportForm({ places, kinds, onSent }: { places: ElectionAssignment[]; kinds: ReportKind[]; onSent: (r: ElectionReport) => void }) {
  const [kind, setKind] = useState<ReportKind>(kinds[0])
  const [placeId, setPlaceId] = useState(places[0].id)
  const [form, setForm] = useState(EMPTY_FORM)
  const [parties, setParties] = useState<PartyVotes[]>([{ party: '', votes: 0 }])
  const [images, setImages] = useState<File[]>([])
  const [video, setVideo] = useState<File | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState('')
  const camera = useRef<HTMLInputElement>(null)
  const gallery = useRef<HTMLInputElement>(null)
  const videoInput = useRef<HTMLInputElement>(null)
  const previews = useMemo(() => images.map((f) => URL.createObjectURL(f)), [images])
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews])

  const set = (key: keyof typeof EMPTY_FORM) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setErrors((x) => ({ ...x, [key]: '' }))
    setForm((f) => ({ ...f, [key]: e.target.value }))
  }

  const addImages = (files: FileList | null) => {
    if (!files) return
    const list = [...files].filter((f) => {
      if (f.size > MAX_IMAGE_MB * 1024 * 1024) { toast.error(`${f.name} is larger than ${MAX_IMAGE_MB}MB.`); return false }
      return true
    })
    setImages((cur) => {
      const next = [...cur, ...list].slice(0, MAX_IMAGES)
      if (cur.length + list.length > MAX_IMAGES) toast.error(`Up to ${MAX_IMAGES} photos per report.`)
      return next
    })
  }

  const pickVideo = (files: FileList | null) => {
    const f = files?.[0]
    if (!f) return
    if (f.size > MAX_VIDEO_MB * 1024 * 1024) return toast.error(`The video must be smaller than ${MAX_VIDEO_MB}MB. Record a shorter clip.`)
    setVideo(f)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const missing: Record<string, string> = {}
    if (!form.title.trim()) missing.title = 'Give the report a short title.'
    if (!form.body.trim()) missing.body = 'Describe what happened.'
    if (Object.keys(missing).length) { setErrors(missing); return }
    const data = new FormData()
    data.append('kind', kind)
    data.append('assignment', String(placeId))
    data.append('title', form.title.trim())
    data.append('body', form.body.trim())
    data.append('needs', form.needs.trim())
    if (kind === 'incident') data.append('severity', form.severity)
    if (kind === 'result') {
      const nums: [string, string][] = [['registered_voters', form.registered], ['accredited_voters', form.accredited], ['valid_votes', form.valid], ['rejected_votes', form.rejected]]
      nums.forEach(([k, v]) => { if (v !== '') data.append(k, v) })
      data.append('party_results', JSON.stringify(parties.filter((p) => p.party.trim())))
    }
    images.forEach((f) => data.append('images', f))
    if (video) data.append('video', video)
    setBusy(true)
    setErrors({})
    try {
      const res = await submitElectionReport(data)
      onSent(res.report)
      setSent(res.message)
      setForm(EMPTY_FORM)
      setParties([{ party: '', votes: 0 }])
      setImages([])
      setVideo(null)
      toast.success(res.message)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors)
        toast.error(Object.values(err.fieldErrors)[0] || err.message)
      } else toast.error('Could not send. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  const err = (k: string) => errors[k] ? <p className="mt-1.5 text-sm font-semibold text-signal" role="alert">{errors[k]}</p> : null

  return (
    <form onSubmit={submit} className="mt-6 border-2 border-ink bg-white" noValidate>
      {sent && (
        <div className="flex items-start gap-3 border-b-2 border-ink bg-brand/10 p-4 text-sm font-semibold text-brand-dark" role="status">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span className="flex-1">{sent} You can send another below.</span>
          <button type="button" onClick={() => setSent('')} aria-label="Dismiss"><X className="h-4 w-4" /></button>
        </div>
      )}
      {kinds.length > 1 && (
        <div className="grid grid-cols-2 border-b-2 border-ink" role="tablist">
          {kinds.map((k) => (
            <button key={k} type="button" role="tab" aria-selected={kind === k} onClick={() => setKind(k)}
              className={`min-h-12 text-sm font-extrabold tracking-[0.06em] uppercase ${kind === k ? 'bg-ink text-paper' : 'bg-white'}`}>
              {k === 'incident' ? 'Report incident' : 'Transmit result'}
            </button>
          ))}
        </div>
      )}
      <div className="space-y-5 p-4 sm:p-6">
        <h2 className="text-xl font-extrabold">{kind === 'incident' ? 'Report an incident' : 'Transmit a result'}</h2>
        <label className="block">
          <span className="field-label">Location</span>
          <select value={placeId} onChange={(e) => setPlaceId(Number(e.target.value))} className="field" disabled={places.length === 1}>
            {places.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
          {err('assignment')}
        </label>
        <label className="block">
          <span className="field-label">Title</span>
          <input value={form.title} onChange={set('title')} maxLength={200} className="field" placeholder={kind === 'incident' ? 'e.g. Voting materials arrived late' : 'e.g. Final result, PU 001'} aria-invalid={Boolean(errors.title)} />
          {err('title')}
        </label>
        <label className="block">
          <span className="field-label">What happened</span>
          <textarea value={form.body} onChange={set('body')} rows={5} maxLength={5000} className="field" aria-invalid={Boolean(errors.body)} />
          {err('body')}
        </label>
        {kind === 'incident' && (
          <label className="block">
            <span className="field-label">How serious is it?</span>
            <select value={form.severity} onChange={set('severity')} className="field">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical: violence or danger</option>
            </select>
          </label>
        )}
        {kind === 'result' && (
          <fieldset className="space-y-4 border-2 border-line p-4">
            <legend className="px-1 text-xs font-extrabold tracking-[0.12em] uppercase">Figures from the result sheet (optional)</legend>
            <div className="grid grid-cols-2 gap-3">
              {([['registered', 'Registered voters'], ['accredited', 'Accredited voters'], ['valid', 'Valid votes'], ['rejected', 'Rejected votes']] as const).map(([k, label]) => (
                <label key={k} className="block min-w-0">
                  <span className="field-label">{label}</span>
                  <input inputMode="numeric" value={form[k]} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value.replace(/\D/g, '').slice(0, 6) }))} className="field" />
                </label>
              ))}
            </div>
            <div>
              <span className="field-label">Votes by party</span>
              <ul className="space-y-2">
                {parties.map((p, i) => (
                  <li key={i} className="flex gap-2">
                    <input value={p.party} onChange={(e) => setParties((rows) => rows.map((r, j) => j === i ? { ...r, party: e.target.value.toUpperCase().slice(0, 20) } : r))} placeholder="Party" className="field min-w-0 flex-1" aria-label="Party" />
                    <input inputMode="numeric" value={p.votes || ''} onChange={(e) => setParties((rows) => rows.map((r, j) => j === i ? { ...r, votes: Number(e.target.value.replace(/\D/g, '').slice(0, 6)) } : r))} placeholder="Votes" className="field w-24 shrink-0" aria-label="Votes" />
                    {parties.length > 1 && (
                      <button type="button" onClick={() => setParties((rows) => rows.filter((_, j) => j !== i))} className="grid w-11 shrink-0 place-items-center border-2 border-ink" aria-label="Remove party"><Trash2 className="h-4 w-4" /></button>
                    )}
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => setParties((rows) => [...rows, { party: '', votes: 0 }])} className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-extrabold underline"><Plus className="h-4 w-4" /> Add party</button>
              {err('party_results')}
            </div>
          </fieldset>
        )}

        <div>
          <span className="field-label">Photos ({images.length}/{MAX_IMAGES})</span>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => camera.current?.click()} disabled={images.length >= MAX_IMAGES} className="btn btn-ink !py-3 text-xs disabled:opacity-40"><Camera className="h-4 w-4" /> Take photo</button>
            <button type="button" onClick={() => gallery.current?.click()} disabled={images.length >= MAX_IMAGES} className="btn btn-paper border-2 border-ink !py-3 text-xs disabled:opacity-40"><ImagePlus className="h-4 w-4" /> Upload photo</button>
          </div>
          <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { addImages(e.target.files); e.target.value = '' }} />
          <input ref={gallery} type="file" accept="image/*" multiple hidden onChange={(e) => { addImages(e.target.files); e.target.value = '' }} />
          {images.length > 0 && (
            <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {previews.map((src, i) => (
                <li key={src} className="relative aspect-square border-2 border-ink">
                  <img src={src} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                  <button type="button" onClick={() => setImages((cur) => cur.filter((_, j) => j !== i))} className="absolute top-1 right-1 grid h-8 w-8 place-items-center bg-ink text-paper" aria-label={`Remove photo ${i + 1}`}><X className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
          )}
          {err('images')}
        </div>

        <div>
          <span className="field-label">Video (optional, up to {MAX_VIDEO_MB}MB)</span>
          {video ? (
            <div className="flex items-center gap-3 border-2 border-ink p-3 text-sm">
              <Video className="h-5 w-5 shrink-0 text-signal" />
              <span className="min-w-0 flex-1 truncate font-bold">{video.name} · {(video.size / 1024 / 1024).toFixed(1)}MB</span>
              <button type="button" onClick={() => setVideo(null)} className="grid h-9 w-9 place-items-center" aria-label="Remove video"><X className="h-4 w-4" /></button>
            </div>
          ) : (
            <button type="button" onClick={() => videoInput.current?.click()} className="btn btn-paper w-full border-2 border-ink !py-3 text-xs"><Video className="h-4 w-4" /> Record or upload video</button>
          )}
          <input ref={videoInput} type="file" accept="video/*" hidden onChange={(e) => { pickVideo(e.target.files); e.target.value = '' }} />
          {err('video')}
        </div>

        <label className="block">
          <span className="field-label">What do you need?</span>
          <textarea value={form.needs} onChange={set('needs')} rows={3} maxLength={2000} className="field" placeholder="e.g. Security, legal support, more agents, transport" />
        </label>

        <button type="submit" disabled={busy} className="btn btn-red w-full !py-4 disabled:opacity-60">
          {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending… keep this page open</> : <><Send className="h-4 w-4" /> Submit</>}
        </button>
      </div>
    </form>
  )
}

const STATUS_STYLE: Record<string, string> = {
  pending: 'bg-gold text-ink',
  approved: 'bg-brand text-white',
  rejected: 'bg-signal text-white',
}

function MyReports({ state, level }: { state: { data?: ElectionReport[]; loading: boolean; error?: unknown; retry: () => void }; level: ElectionLevel }) {
  const list = (state.data ?? []).filter((r) => r.level === level)
  return (
    <section className="mt-10">
      <h2 className="border-b-2 border-ink pb-3 text-xl font-extrabold">Your reports</h2>
      {state.loading ? (
        <p className="mt-4 flex items-center gap-2 text-ink-soft"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>
      ) : state.error ? (
        <ErrorState error={state.error} onRetry={state.retry} title="Could not load your reports" />
      ) : list.length === 0 ? (
        <EmptyState title="Nothing sent yet">Reports you send from this desk appear here with their review status.</EmptyState>
      ) : (
        <ul className="divide-y divide-line">
          {list.map((r) => (
            <li key={r.id} className="py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2 py-0.5 text-[11px] font-extrabold tracking-[0.08em] uppercase ${r.kind === 'incident' ? 'bg-ink text-paper' : 'border-2 border-ink'}`}>{r.kind_label}</span>
                <span className={`px-2 py-0.5 text-[11px] font-extrabold tracking-[0.08em] uppercase ${STATUS_STYLE[r.status ?? 'pending']}`}>{r.status_label}</span>
                {r.kind === 'incident' && (r.severity === 'high' || r.severity === 'critical') && <AlertTriangle className="h-4 w-4 text-signal" aria-label={r.severity_label} />}
              </div>
              <p className="mt-2 font-extrabold">{r.title}</p>
              <p className="text-sm text-ink-soft">{r.place} · {new Date(r.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</p>
              {r.review_note && <p className="mt-1 text-sm"><strong>Note from the directorate:</strong> {r.review_note}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
