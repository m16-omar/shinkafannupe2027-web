import { useRef, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import {
  BadgeCheck, Camera, Check, CircleAlert, Clock, Copy, GraduationCap, HandHeart, HeartHandshake, IdCard, Lock, MessageCircle,
  Share2, ShieldCheck, Sprout, Stethoscope, Store, Upload, Users, Wrench, XCircle, type LucideIcon,
} from 'lucide-react'
import {
  applyForIntervention, fetchInterventions, fetchMyReferrals, submitIdentity, type InterventionApplication, type InterventionStatus,
  type InterventionType, type Supporter,
} from '../../services/api'
import { useAuth } from '../../lib/auth'
import { useApiData } from '../../lib/useApiData'
import { preparePhoto } from '../../lib/cardImage'
import { formatDate } from '../../lib/date'
import { SITE, whatsappShare } from '../../config'
import { FieldError } from '../../components/ui'
import { errorText } from '../../components/states'

export const referralLink = (code: string) => `${SITE.url}/join?ref=${code}`

/* ─── Identity ─────────────────────────────────────────────────────────── */

export function IdentityTab({ supporter }: { supporter: Supporter }) {
  const { setSupporter } = useAuth()
  const id = supporter.identity
  const [nin, setNin] = useState('')
  const [doc, setDoc] = useState<{ url: string; blob: Blob } | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const cameraRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const choose = (file?: File) => {
    if (file) preparePhoto(file, 1600).then(setDoc).catch((err) => toast.error(err.message))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const clean = nin.replace(/\D/g, '')
    const errs: Record<string, string> = {}
    if (clean.length !== 11) errs.nin = 'Your NIN is the 11-digit number on your National ID card or NIN slip.'
    if (!doc) errs.id_document = 'Add a photo of your National ID card.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      const res = await submitIdentity(clean, doc!.blob)
      setSupporter({ ...supporter, identity: res.data })
      toast.success(res.message)
    } catch (err) {
      setErrors((err as { fieldErrors?: Record<string, string> }).fieldErrors ?? {})
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  if (id.status === 'verified' || id.status === 'pending') {
    const ok = id.status === 'verified'
    return (
      <div className="mx-auto max-w-2xl text-center">
        <span className={`mx-auto grid h-20 w-20 place-items-center rounded-full ${ok ? 'bg-[#12a150] text-white' : 'bg-gold/20 text-[#7a4d00]'}`}>
          {ok ? <BadgeCheck className="h-10 w-10" /> : <Clock className="h-10 w-10" />}
        </span>
        <h2 className="display mt-5 text-3xl text-navy">{ok ? 'Identity verified' : 'Pending verification'}</h2>
        <p className="mt-2 text-muted">
          {ok
            ? 'The secretariat has confirmed your National ID. Your card now shows "Identity verified", and you count towards the person who referred you.'
            : 'Thank you. The secretariat will check your NIN against your ID card. This page and your card update as soon as they do.'}
        </p>
        <dl className="mx-auto mt-6 grid max-w-sm gap-0 divide-y divide-line rounded-2xl bg-paper px-5 text-sm ring-1 ring-line">
          <div className="flex justify-between py-3"><dt className="text-muted">NIN</dt><dd className="font-mono font-bold text-navy">{id.nin_masked}</dd></div>
          {id.submitted_at && <div className="flex justify-between py-3"><dt className="text-muted">Submitted</dt><dd className="font-bold text-navy">{formatDate(id.submitted_at)}</dd></div>}
          {ok && id.reviewed_at && <div className="flex justify-between py-3"><dt className="text-muted">Verified</dt><dd className="font-bold text-navy">{formatDate(id.reviewed_at)}</dd></div>}
        </dl>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-5">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sky text-blue"><IdCard className="h-7 w-7" /></span>
        <h2 className="display mt-4 text-3xl text-navy">Verify your identity</h2>
        <p className="mt-2 text-muted">
          Enter your National Identification Number (NIN) and add a photo of your National ID card. Each NIN can belong to one member only, so nobody can register twice.
        </p>
        {id.status === 'rejected' && (
          <p className="mt-4 flex items-start gap-2 rounded-2xl bg-red/10 p-4 text-sm text-red-dark" role="alert">
            <XCircle className="h-5 w-5 shrink-0" />
            <span><strong>Your last submission was not accepted.</strong>{id.note ? ` ${id.note}` : ' Check the number and photo, then try again.'}</span>
          </p>
        )}
        <ul className="mt-6 grid gap-2.5 text-sm text-ink">
          {['Your NIN and ID photo are only seen by the secretariat', 'Status shows "Pending verification" until they approve it', 'Verified members get "Identity verified" on their card'].map((t) => (
            <li key={t} className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue" /> {t}</li>
          ))}
        </ul>
      </div>
      <div className="grid content-start gap-5 lg:col-span-7">
        <div>
          <label className="label" htmlFor="i-nin">National Identification Number (NIN)</label>
          <input
            id="i-nin" className="input font-mono text-lg tracking-[0.18em]" inputMode="numeric" autoComplete="off" placeholder="11 digits" maxLength={13}
            value={nin} onChange={(e) => setNin(e.target.value.replace(/[^\d ]/g, ''))} aria-invalid={!!errors.nin || undefined}
          />
          <FieldError>{errors.nin}</FieldError>
        </div>
        <div>
          <span className="label">Photo of your National ID card</span>
          <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
            <div className="grid aspect-[1.586] place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-sky-2 bg-paper">
              {doc ? <img src={doc.url} alt="Your ID card" className="h-full w-full object-contain" /> : <span className="flex flex-col items-center gap-2 p-4 text-center text-sm font-semibold text-muted"><IdCard className="h-8 w-8 text-blue/60" /> Front of the card, all four corners showing</span>}
            </div>
            <div className="grid content-start gap-2.5 sm:w-48">
              <button type="button" onClick={() => cameraRef.current?.click()} className="btn btn-blue"><Camera className="h-4 w-4" /> Snap the card</button>
              <button type="button" onClick={() => fileRef.current?.click()} className="btn btn-ghost"><Upload className="h-4 w-4" /> Upload photo</button>
            </div>
          </div>
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => choose(e.target.files?.[0])} />
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => choose(e.target.files?.[0])} />
          <FieldError>{errors.id_document}</FieldError>
        </div>
        <button type="submit" disabled={busy} className="btn btn-red">{busy ? 'Sending…' : <><ShieldCheck className="h-4 w-4" /> Submit for verification</>}</button>
      </div>
    </form>
  )
}

/* ─── Referrals ────────────────────────────────────────────────────────── */

export function ReferralCodeBox({ code, compact = false }: { code: string; compact?: boolean }) {
  const link = referralLink(code)
  const message = `Become a member of the Shinkafan Nupe 2027 movement. Register with my referral code ${code}: ${link}`
  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(`${what} copied`)
    } catch {
      toast.error('Could not copy. Press and hold to copy instead.')
    }
  }
  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'Shinkafan Nupe 2027', text: message, url: link }) } catch { /* cancelled */ }
    } else copy(message, 'Invitation')
  }
  return (
    <div className={`rounded-2xl bg-navy text-white ${compact ? 'p-4' : 'p-6'}`}>
      <p className="text-xs font-bold tracking-[0.16em] text-white/60 uppercase">Your referral code</p>
      <div className="mt-2 flex items-center gap-3">
        <span className={`font-mono font-bold tracking-[0.22em] ${compact ? 'text-2xl' : 'text-4xl'}`}>{code}</span>
        <button type="button" onClick={() => copy(code, 'Code')} className="grid h-9 w-9 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Copy referral code"><Copy className="h-4 w-4" /></button>
      </div>
      {!compact && <p className="mt-2 truncate text-sm text-white/60">{link}</p>}
      <div className={`grid gap-2 ${compact ? 'mt-3 grid-cols-2' : 'mt-5 sm:grid-cols-2'}`}>
        <a href={whatsappShare(message)} target="_blank" rel="noreferrer" className="btn btn-sm bg-[#25d366] text-white hover:bg-[#1ebe5a]"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
        <button type="button" onClick={share} className="btn btn-sm btn-glass"><Share2 className="h-4 w-4" /> Share link</button>
      </div>
    </div>
  )
}

export function ProgressMeter({ verified, required }: { verified: number; required: number }) {
  const pct = Math.min(100, Math.round((verified / Math.max(required, 1)) * 100))
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-bold text-navy">{Math.min(verified, required)} of {required} verified referrals</span>
        <span className="text-muted">{pct}%</span>
      </div>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-sky" role="progressbar" aria-valuemin={0} aria-valuemax={required} aria-valuenow={Math.min(verified, required)}>
        <div className="h-full rounded-full bg-blue transition-[width]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

const ID_CHIP: Record<string, string> = {
  verified: 'bg-[#12a150]/12 text-[#0b7a3b]',
  pending: 'bg-gold/20 text-[#7a4d00]',
  rejected: 'bg-red/10 text-red-dark',
  none: 'bg-paper text-muted ring-1 ring-line',
}

export function ReferralsTab({ supporter }: { supporter: Supporter }) {
  const people = useApiData('referrals', fetchMyReferrals)
  const r = supporter.referrals
  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="grid content-start gap-5 lg:col-span-5">
        <ReferralCodeBox code={supporter.referral_code} />
        <div className="rounded-2xl bg-paper p-5 ring-1 ring-line">
          <ProgressMeter verified={r.verified} required={r.required} />
          <p className="mt-3 text-sm text-muted">
            People count once they register with your code <strong>and</strong> their identity is verified. At {r.required}, the Interventions page opens for you.
          </p>
        </div>
        {supporter.referred_by_name && <p className="text-sm text-muted">You were referred by <strong className="text-navy">{supporter.referred_by_name}</strong>.</p>}
      </div>
      <div className="min-w-0 lg:col-span-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 className="display text-2xl text-navy">People you referred</h2>
          <span className="text-sm text-muted">{r.total} registered · {r.verified} verified</span>
        </div>
        {people.loading ? (
          <p className="mt-4 text-muted">Loading…</p>
        ) : people.error ? (
          <p className="mt-4 text-red-dark">{errorText(people.error)} <button type="button" onClick={people.retry} className="font-bold underline">Retry</button></p>
        ) : !people.data?.length ? (
          <div className="mt-4 rounded-2xl bg-paper p-8 text-center ring-1 ring-line">
            <Users className="mx-auto h-8 w-8 text-blue/50" />
            <p className="mt-2 font-semibold text-navy">Nobody has used your code yet</p>
            <p className="mt-1 text-sm text-muted">Share it on WhatsApp. When people register with it, they appear here.</p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
            {people.data.map((p, i) => (
              <li key={i} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-bold text-navy">{p.full_name}</p>
                  <p className="text-xs text-muted">{p.lga} · joined {formatDate(p.created_at)}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${ID_CHIP[p.identity_status]}`}>
                  {p.identity_status === 'none' ? 'Not verified yet' : p.identity_label}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

/* ─── Interventions ────────────────────────────────────────────────────── */

const ICONS: Record<string, LucideIcon> = {
  store: Store, sprout: Sprout, wrench: Wrench, 'graduation-cap': GraduationCap, stethoscope: Stethoscope,
  'heart-handshake': HeartHandshake, 'hand-heart': HandHeart,
}

const STEPS: { key: InterventionStatus; label: string }[] = [
  { key: 'submitted', label: 'Submitted' },
  { key: 'review', label: 'Under review' },
  { key: 'approved', label: 'Approved' },
  { key: 'delivered', label: 'Received' },
]

export function ApplicationStatus({ application }: { application: InterventionApplication }) {
  const rejected = application.status === 'rejected'
  const at = STEPS.findIndex((s) => s.key === application.status)
  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-xs font-bold tracking-[0.16em] text-muted uppercase">Your application</p>
      <h2 className="display mt-1 text-3xl text-navy">{application.intervention_name}</h2>
      <p className="mt-1 text-sm text-muted">Applied {formatDate(application.created_at)} · last update {formatDate(application.updated_at)}</p>
      {rejected ? (
        <p className="mt-6 flex items-start gap-2 rounded-2xl bg-red/10 p-4 text-red-dark"><XCircle className="h-5 w-5 shrink-0" /> This application was not successful.</p>
      ) : (
        <ol className="mt-8 grid grid-cols-4 gap-2">
          {STEPS.map((s, i) => (
            <li key={s.key} className="text-center">
              <span className={`mx-auto grid h-10 w-10 place-items-center rounded-full text-sm font-bold ${i <= at ? 'bg-blue text-white' : 'bg-paper text-muted ring-1 ring-line'}`}>
                {i < at || (i === at && s.key === 'delivered') ? <Check className="h-5 w-5" /> : i + 1}
              </span>
              <span className={`mt-2 block text-xs font-bold sm:text-sm ${i === at ? 'text-navy' : 'text-muted'}`}>{s.label}</span>
            </li>
          ))}
        </ol>
      )}
      {application.staff_note && (
        <p className="mt-6 rounded-2xl bg-sky p-4 text-sm text-navy"><strong>Note from the secretariat:</strong> {application.staff_note}</p>
      )}
      <p className="mt-6 text-sm text-muted">Anyone who scans your membership card sees this status too.</p>
    </div>
  )
}

export function InterventionsTab({ supporter }: { supporter: Supporter }) {
  const { setSupporter } = useAuth()
  const r = supporter.referrals
  const list = useApiData(supporter.intervention ? null : 'interventions', fetchInterventions)
  const [chosen, setChosen] = useState<InterventionType | null>(null)

  if (supporter.intervention) return <ApplicationStatus application={supporter.intervention} />

  if (!r.unlocked) {
    return (
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-navy text-white"><Lock className="h-7 w-7" /></span>
          <h2 className="display mt-4 text-3xl text-navy">Interventions unlock at {r.required} verified referrals</h2>
          <p className="mt-2 text-muted">
            Invite people with your referral code. Once {r.required} of them have registered and had their identity verified, you can apply for one intervention.
          </p>
          <div className="mt-6 rounded-2xl bg-paper p-5 ring-1 ring-line"><ProgressMeter verified={r.verified} required={r.required} /></div>
          <div className="mt-5"><ReferralCodeBox code={supporter.referral_code} compact /></div>
        </div>
        <div className="min-w-0 lg:col-span-7">
          <h3 className="text-sm font-bold tracking-[0.14em] text-muted uppercase">Available interventions</h3>
          <InterventionGrid list={list} locked />
        </div>
      </div>
    )
  }

  if (supporter.identity.status !== 'verified') {
    return (
      <div className="mx-auto max-w-xl text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#12a150]/12 text-[#0b7a3b]"><Check className="h-8 w-8" /></span>
        <h2 className="display mt-4 text-3xl text-navy">Unlocked! One last step</h2>
        <p className="mt-2 text-muted">
          {r.verified} people you referred are verified. Before you apply, your own identity must be verified too
          {supporter.identity.status === 'pending' ? '. Yours is pending: the secretariat will check it soon.' : '. Add your NIN under Verify identity.'}
        </p>
      </div>
    )
  }

  if (chosen) {
    return (
      <ApplicationForm
        intervention={chosen}
        onBack={() => setChosen(null)}
        onDone={(application) => setSupporter({ ...supporter, intervention: application })}
      />
    )
  }

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[#12a150]/12 px-3 py-1 text-xs font-bold text-[#0b7a3b]"><Check className="h-3.5 w-3.5" /> Unlocked</p>
          <h2 className="display mt-2 text-3xl text-navy">Choose an intervention</h2>
          <p className="mt-1 text-muted">You can apply for <strong>one</strong>, so choose the one that helps you most.</p>
        </div>
      </div>
      <InterventionGrid list={list} onChoose={setChosen} />
    </div>
  )
}

function InterventionGrid({ list, locked = false, onChoose }: {
  list: ReturnType<typeof useApiData<InterventionType[]>>
  locked?: boolean
  onChoose?: (i: InterventionType) => void
}) {
  if (list.loading) return <p className="mt-4 text-muted">Loading…</p>
  if (list.error) return <p className="mt-4 text-red-dark">{errorText(list.error)} <button type="button" onClick={list.retry} className="font-bold underline">Retry</button></p>
  if (!list.data?.length) return <p className="mt-4 rounded-2xl bg-paper p-6 text-center text-muted ring-1 ring-line">No interventions are open right now.</p>
  return (
    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
      {list.data.map((i) => {
        const Ico = ICONS[i.icon] ?? HandHeart
        return (
          <li key={i.id}>
            <button
              type="button"
              disabled={locked}
              onClick={() => onChoose?.(i)}
              className={`flex h-full w-full items-start gap-3 rounded-2xl bg-white p-4 text-left ring-1 ring-line transition ${locked ? 'cursor-default opacity-70' : 'hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] hover:ring-blue'}`}
            >
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${locked ? 'bg-paper text-muted' : 'bg-sky text-blue'}`}><Ico className="h-5 w-5" /></span>
              <span className="min-w-0">
                <span className="block font-bold text-navy">{i.name}</span>
                <span className="mt-0.5 block text-sm text-muted">{i.summary}</span>
                {!locked && <span className="mt-2 inline-block text-sm font-bold text-blue">Apply →</span>}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function ApplicationForm({ intervention, onBack, onDone }: {
  intervention: InterventionType
  onBack: () => void
  onDone: (a: InterventionApplication) => void
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    for (const f of intervention.fields) if (f.required && !answers[f.key]?.trim()) errs[f.key] = 'This question is required.'
    if (!confirm) errs._confirm = 'Please tick to confirm.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      const application = await applyForIntervention(intervention.id, answers)
      toast.success('Application received. We will update you here.')
      onDone(application)
    } catch (err) {
      const fe = (err as { fieldErrors?: Record<string, string> }).fieldErrors ?? {}
      setErrors(Object.fromEntries(Object.entries(fe).map(([k, v]) => [k.replace(/^answers\./, ''), v])))
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto grid max-w-2xl gap-5">
      <button type="button" onClick={onBack} className="justify-self-start text-sm font-bold text-blue">← All interventions</button>
      <div>
        <h2 className="display text-3xl text-navy">{intervention.name}</h2>
        <p className="mt-1 text-muted">{intervention.summary}</p>
      </div>
      {intervention.fields.map((f) => {
        const id = `iv-${f.key}`
        const common = {
          id, className: 'input', value: answers[f.key] ?? '', 'aria-invalid': !!errors[f.key] || undefined,
          onChange: (e: { target: { value: string } }) => setAnswers((a) => ({ ...a, [f.key]: e.target.value })),
        }
        return (
          <div key={f.key}>
            <label className="label" htmlFor={id}>{f.label} {!f.required && <span className="opt">(optional)</span>}</label>
            {f.type === 'textarea' ? <textarea {...common} maxLength={1000} />
              : f.type === 'select' ? (
                <select {...common}>
                  <option value="">Choose…</option>
                  {(f.options ?? []).map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : (
                <input {...common} type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'phone' ? 'tel' : 'text'} inputMode={f.type === 'number' ? 'decimal' : f.type === 'phone' ? 'tel' : undefined} />
              )}
            <FieldError>{errors[f.key]}</FieldError>
          </div>
        )
      })}
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[var(--color-blue)]" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} />
        <span>I understand I can apply for <strong>one</strong> intervention only, and the information I gave is true.</span>
      </label>
      <FieldError>{errors._confirm}</FieldError>
      <p className="flex items-start gap-2 rounded-2xl bg-sky p-4 text-sm text-navy"><CircleAlert className="h-5 w-5 shrink-0 text-blue" /> You cannot change your choice after you submit.</p>
      <button type="submit" disabled={busy} className="btn btn-red">{busy ? 'Sending…' : 'Submit application'}</button>
    </form>
  )
}
