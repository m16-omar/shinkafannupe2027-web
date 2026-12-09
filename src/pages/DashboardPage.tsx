import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowRight, BadgeCheck, Camera, CheckCircle2, Clock, Download, HandHeart, IdCard, ImagePlus, KeyRound, Lock, LogOut, MessageCircle, Save, Trash2, UserRound, Users, XCircle } from 'lucide-react'
import {
  changePassword, deleteUpload, fetchMyPhoto, fetchMyUploads, mediaUrl, updateMe, uploadPicture, type Supporter, type SupporterUpload,
} from '../services/api'
import { useAuth } from '../lib/auth'
import { useApiData } from '../lib/useApiData'
import { useTitle } from '../lib/useTitle'
import { downloadCard, preparePhoto } from '../lib/cardImage'
import { formatDate } from '../lib/date'
import { SITE } from '../config'
import { CARD_H, CARD_W, SupporterCard, cardDataFrom } from '../components/SupporterCard'
import { FitToWidth } from '../components/FitToWidth'
import { FieldError } from '../components/ui'
import { errorText } from '../components/states'
import { IdentityTab, InterventionsTab, ReferralCodeBox, ReferralsTab } from './dashboard/MemberTabs'

type Tab = 'card' | 'identity' | 'referrals' | 'interventions' | 'details' | 'pictures' | 'password'
const TABS: Tab[] = ['card', 'identity', 'referrals', 'interventions', 'details', 'pictures', 'password']

export default function DashboardPage() {
  useTitle('My dashboard')
  const { supporter, logout } = useAuth()
  const [params, setParams] = useSearchParams()
  const asked = params.get('tab') as Tab | null
  const tab: Tab = asked && TABS.includes(asked) ? asked : 'card'
  const setTab = (t: Tab) => setParams(t === 'card' ? {} : { tab: t }, { replace: true })

  if (supporter === null) return <Navigate to="/login" replace />
  if (supporter === undefined) {
    return (
      <div className="grid min-h-[60vh] place-items-center" aria-busy="true">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-sky border-t-blue" />
      </div>
    )
  }

  const tabs: [Tab, string, string, ReactNode][] = [
    ['card', 'My card', 'Card', <IdCard key="i" className="h-5 w-5" />],
    ['identity', 'Verify identity', 'Identity', <BadgeCheck key="i" className="h-5 w-5" />],
    ['referrals', 'Referrals', 'Referrals', <Users key="i" className="h-5 w-5" />],
    ['interventions', 'Interventions', 'Support', <HandHeart key="i" className="h-5 w-5" />],
    ['details', 'My details', 'Details', <UserRound key="i" className="h-5 w-5" />],
    ['pictures', 'Share pictures', 'Pictures', <ImagePlus key="i" className="h-5 w-5" />],
    ['password', 'Password', 'Password', <KeyRound key="i" className="h-5 w-5" />],
  ]
  const id = supporter.identity
  const r = supporter.referrals

  return (
    <div>
      <header className="bg-hero relative overflow-hidden text-white">
        <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="container-x relative flex flex-col gap-6 pt-12 pb-24 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="chip chip-dark"><span className="chip-dot" /> {supporter.supporter_type_label}</p>
            <h1 className="display mt-4 text-4xl sm:text-5xl">Hello, {supporter.full_name.split(' ')[0]}</h1>
            <p className="mt-2 text-white/75">Membership number <span className="font-mono font-bold text-white">{supporter.membership_id}</span> · {supporter.lga}</p>
          </div>
          <button type="button" onClick={logout} className="btn btn-glass btn-sm self-start sm:self-auto"><LogOut className="h-4 w-4" /> Log out</button>
        </div>
      </header>

      <div className="container-x relative -mt-14 pb-16">
        <div className="mb-4 grid grid-cols-3 gap-2 sm:gap-3">
          <StatusTile
            onClick={() => setTab('identity')}
            icon={id.status === 'verified' ? <BadgeCheck className="h-5 w-5" /> : id.status === 'pending' ? <Clock className="h-5 w-5" /> : <IdCard className="h-5 w-5" />}
            tone={id.status === 'verified' ? 'good' : id.status === 'pending' ? 'wait' : 'act'}
            label="Identity"
            value={id.status === 'none' ? 'Not verified yet' : id.label}
            hint={id.status === 'none' || id.status === 'rejected' ? 'Add your NIN →' : id.status === 'pending' ? 'The secretariat is checking' : 'Shown on your card'}
          />
          <StatusTile
            onClick={() => setTab('referrals')}
            icon={<Users className="h-5 w-5" />}
            tone="info"
            label="Referrals"
            value={`${r.verified} of ${r.required} verified`}
            hint={`${r.total} registered with your code`}
          />
          <StatusTile
            onClick={() => setTab('interventions')}
            icon={supporter.intervention ? <HandHeart className="h-5 w-5" /> : r.unlocked ? <ArrowRight className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
            tone={supporter.intervention ? 'good' : r.unlocked ? 'act' : 'muted'}
            label="Interventions"
            value={supporter.intervention ? supporter.intervention.status_label : r.unlocked ? 'Unlocked' : 'Locked'}
            hint={supporter.intervention ? supporter.intervention.intervention_name : r.unlocked ? (id.status === 'verified' ? 'Choose one and apply →' : 'Verify your identity to apply') : `Opens at ${r.required} verified referrals`}
          />
        </div>
        <div className="card overflow-hidden">
          <div className="grid grid-cols-4 gap-1 border-b border-line p-2 sm:flex sm:flex-wrap" role="tablist" aria-label="Dashboard sections">
            {tabs.map(([key, label, short, icon]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-[11px] font-bold transition-colors sm:min-h-0 sm:flex-row sm:gap-2 sm:rounded-full sm:px-4 sm:py-2.5 sm:text-sm ${tab === key ? 'bg-navy text-white' : 'text-muted hover:bg-paper hover:text-navy'}`}
              >
                <span className="sm:hidden">{icon}</span>
                <span className="sm:hidden">{short}</span>
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
          <div className="p-5 sm:p-8">
            {tab === 'card' && <CardTab supporter={supporter} />}
            {tab === 'identity' && <IdentityTab supporter={supporter} />}
            {tab === 'referrals' && <ReferralsTab supporter={supporter} />}
            {tab === 'interventions' && <InterventionsTab supporter={supporter} />}
            {tab === 'details' && <DetailsTab supporter={supporter} />}
            {tab === 'pictures' && <PicturesTab />}
            {tab === 'password' && <PasswordTab />}
          </div>
        </div>
      </div>
    </div>
  )
}

function CardTab({ supporter }: { supporter: Supporter }) {
  const cardRef = useRef<HTMLDivElement>(null)
  const photo = useApiData(supporter.has_photo ? `photo:${supporter.membership_id}` : null, fetchMyPhoto)
  const [busy, setBusy] = useState(false)
  const photoLoading = supporter.has_photo && photo.loading

  const save = async (share: boolean) => {
    if (!cardRef.current) return
    setBusy(true)
    try {
      await downloadCard(cardRef.current, `shinkafan-nupe-card-${supporter.membership_id}.png`, share)
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-7">
        <div className="relative rounded-[22px] shadow-[var(--shadow-lift)]">
          <FitToWidth width={CARD_W} height={CARD_H}><SupporterCard ref={cardRef} data={cardDataFrom(supporter, photo.data)} /></FitToWidth>
          {photoLoading && <div className="absolute inset-0 grid place-items-center rounded-[22px] bg-white/60 text-sm font-semibold text-navy">Loading your photo…</div>}
        </div>
        {photo.error ? <p className="mt-3 text-sm text-red-dark">{errorText(photo.error)} <button type="button" onClick={photo.retry} className="font-bold underline">Retry</button></p> : null}
      </div>
      <div className="min-w-0 lg:col-span-5">
        <h2 className="display text-2xl text-navy">Your membership card</h2>
        <p className="mt-2 text-muted">Download it for your WhatsApp status, or share it straight from your phone. The QR code opens your card page so anyone can check it.</p>
        {!supporter.has_photo && (
          <p className="mt-4 flex items-start gap-2 rounded-2xl bg-gold/15 p-4 text-sm text-[#7a4d00]">
            <Camera className="h-5 w-5 shrink-0" /> <span>Your card has no photo yet. Add one under <strong>My details</strong>.</span>
          </p>
        )}
        <div className="mt-6 grid gap-3">
          <button type="button" disabled={busy || photoLoading} onClick={() => save(false)} className="btn btn-red"><Download className="h-4 w-4" /> Download card</button>
          <button type="button" disabled={busy || photoLoading} onClick={() => save(true)} className="btn btn-blue"><MessageCircle className="h-4 w-4" /> Share card</button>
          <Link to={`/verify/${supporter.membership_id}`} className="link-arrow justify-center pt-2 text-sm">See what people see when they scan it</Link>
        </div>
        <div className="mt-6"><ReferralCodeBox code={supporter.referral_code} compact /></div>
      </div>
    </div>
  )
}

function DetailsTab({ supporter }: { supporter: Supporter }) {
  const { setSupporter } = useAuth()
  const [f, setF] = useState({ email: supporter.email ?? '', ward: supporter.ward, polling_unit: supporter.polling_unit })
  const [photo, setPhoto] = useState<{ url: string; blob: Blob } | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setErrors({})
    try {
      const updated = await updateMe({ ...f, ...(photo ? { photo: new File([photo.blob], 'photo.jpg', { type: 'image/jpeg' }) } : {}) })
      setSupporter(updated)
      setPhoto(null)
      toast.success('Your details have been saved.')
    } catch (err) {
      setErrors((err as { fieldErrors?: Record<string, string> }).fieldErrors ?? {})
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  const locked: [string, string][] = [
    ['Full name', supporter.full_name], ['Phone', supporter.phone], ['LGA', supporter.lga], ['Zone', supporter.zone_name || '—'],
    ['Registered as', supporter.supporter_type_label], ['Position', supporter.position || 'Member'],
  ]

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-2">
      <div>
        <h2 className="display text-2xl text-navy">Registered details</h2>
        <p className="mt-1 text-sm text-muted">To correct these, contact the campaign on {SITE.phoneDisplay}.</p>
        <dl className="mt-5 divide-y divide-line rounded-2xl bg-paper px-5 ring-1 ring-line">
          {locked.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-3 text-sm"><dt className="text-muted">{k}</dt><dd className="text-right font-bold text-navy">{v}</dd></div>
          ))}
        </dl>
      </div>
      <div className="grid content-start gap-5">
        <h2 className="display text-2xl text-navy">You can update</h2>
        {!supporter.has_photo && (
          <div className="flex items-center gap-4 rounded-2xl bg-sky p-4">
            <div className="grid h-20 w-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-white">
              {photo ? <img src={photo.url} alt="" className="h-full w-full object-cover" /> : <Camera className="h-6 w-6 text-blue/50" />}
            </div>
            <div className="text-sm">
              <p className="font-bold text-navy">Card photo</p>
              <p className="text-muted">Can be added once. Choose a clear, front-facing photo.</p>
              <button type="button" onClick={() => fileRef.current?.click()} className="mt-2 font-bold text-blue">{photo ? 'Choose a different photo' : 'Choose photo'}</button>
            </div>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => {
              const file = e.target.files?.[0]
              if (file) preparePhoto(file).then(setPhoto).catch((err) => toast.error(err.message))
            }} />
          </div>
        )}
        <FieldError>{errors.photo}</FieldError>
        <div>
          <label className="label" htmlFor="d-email">Email</label>
          <input id="d-email" className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} aria-invalid={!!errors.email || undefined} />
          <FieldError>{errors.email}</FieldError>
        </div>
        <div>
          <label className="label" htmlFor="d-ward">Ward</label>
          <input id="d-ward" className="input" value={f.ward} onChange={(e) => setF({ ...f, ward: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="d-pu">Polling unit</label>
          <input id="d-pu" className="input" value={f.polling_unit} onChange={(e) => setF({ ...f, polling_unit: e.target.value })} />
        </div>
        <button type="submit" disabled={busy} className="btn btn-navy">{busy ? 'Saving…' : <><Save className="h-4 w-4" /> Save changes</>}</button>
      </div>
    </form>
  )
}

const STATUS_ICON = { pending: <Clock className="h-3.5 w-3.5" />, approved: <CheckCircle2 className="h-3.5 w-3.5" />, rejected: <XCircle className="h-3.5 w-3.5" /> }

function PicturesTab() {
  const uploads = useApiData('uploads', fetchMyUploads)
  const [caption, setCaption] = useState('')
  const [file, setFile] = useState<{ url: string; blob: Blob } | null>(null)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const send = async (e: FormEvent) => {
    e.preventDefault()
    if (!file) return toast.error('Choose a picture first.')
    setBusy(true)
    try {
      const item = await uploadPicture(new File([file.blob], 'picture.jpg', { type: 'image/jpeg' }), caption.trim())
      uploads.set([item, ...(uploads.data ?? [])])
      setFile(null)
      setCaption('')
      toast.success('Thank you! The team will review your picture.')
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  const remove = async (item: SupporterUpload) => {
    try {
      await deleteUpload(item.id)
      uploads.set((uploads.data ?? []).filter((u) => u.id !== item.id))
    } catch (err) {
      toast.error(errorText(err))
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <form onSubmit={send} className="grid content-start gap-4 lg:col-span-5">
        <h2 className="display text-2xl text-navy">Share a picture</h2>
        <p className="text-sm text-muted">Pictures from rallies, meetings and events. The best ones go into the public gallery after review.</p>
        <button type="button" onClick={() => fileRef.current?.click()} className="grid aspect-[4/3] place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-sky-2 bg-paper text-muted hover:border-blue">
          {file ? <img src={file.url} alt="" className="h-full w-full object-cover" /> : <span className="flex flex-col items-center gap-2 font-semibold"><ImagePlus className="h-8 w-8 text-blue" /> Choose a picture</span>}
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) preparePhoto(f, 1600).then(setFile).catch((err) => toast.error(err.message))
        }} />
        <div>
          <label className="label" htmlFor="p-cap">Caption <span className="opt">(optional)</span></label>
          <input id="p-cap" className="input" maxLength={300} placeholder="e.g. Ward meeting in Bida" value={caption} onChange={(e) => setCaption(e.target.value)} />
        </div>
        <button type="submit" disabled={busy || !file} className="btn btn-blue">{busy ? 'Uploading…' : 'Send to the team'}</button>
      </form>

      <div className="min-w-0 lg:col-span-7">
        <h3 className="text-sm font-bold tracking-[0.14em] text-muted uppercase">Your pictures</h3>
        {uploads.loading ? (
          <p className="mt-4 text-muted">Loading…</p>
        ) : uploads.error ? (
          <p className="mt-4 text-red-dark">{errorText(uploads.error)}</p>
        ) : !uploads.data?.length ? (
          <p className="mt-4 rounded-2xl bg-paper p-6 text-center text-muted ring-1 ring-line">You haven't shared any pictures yet.</p>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {uploads.data.map((u) => (
              <li key={u.id} className="overflow-hidden rounded-2xl bg-paper ring-1 ring-line">
                <img src={mediaUrl(u.image)} alt={u.caption} className="aspect-square w-full object-cover" loading="lazy" />
                <div className="flex items-center justify-between gap-2 p-2.5">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.7rem] font-bold ${u.status === 'approved' ? 'bg-blue/10 text-blue-dark' : u.status === 'rejected' ? 'bg-red/10 text-red-dark' : 'bg-gold/20 text-[#7a4d00]'}`}>
                    {STATUS_ICON[u.status]} {u.published_to_gallery ? 'In gallery' : u.status_label}
                  </span>
                  <button type="button" onClick={() => remove(u)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-white hover:text-red" aria-label="Delete picture">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="px-2.5 pb-2.5 text-xs text-muted">{formatDate(u.created_at)}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function PasswordTab() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (next.length < 8) return setErrors({ new_password: 'Use at least 8 characters.' })
    setBusy(true)
    setErrors({})
    try {
      await changePassword(current, next)
      setCurrent('')
      setNext('')
      toast.success('Password changed. Other devices have been signed out.')
    } catch (err) {
      setErrors((err as { fieldErrors?: Record<string, string> }).fieldErrors ?? {})
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid max-w-md gap-5">
      <h2 className="display text-2xl text-navy">Change password</h2>
      <div>
        <label className="label" htmlFor="pw-cur">Current password</label>
        <input id="pw-cur" className="input" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} aria-invalid={!!errors.current_password || undefined} />
        <FieldError>{errors.current_password}</FieldError>
      </div>
      <div>
        <label className="label" htmlFor="pw-new">New password</label>
        <input id="pw-new" className="input" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} aria-invalid={!!errors.new_password || undefined} />
        <FieldError>{errors.new_password}</FieldError>
      </div>
      <button type="submit" disabled={busy} className="btn btn-navy">{busy ? 'Saving…' : <><KeyRound className="h-4 w-4" /> Change password</>}</button>
    </form>
  )
}

const TONES = {
  good: 'bg-[#12a150] text-white',
  wait: 'bg-gold/25 text-[#7a4d00]',
  act: 'bg-red text-white',
  info: 'bg-blue text-white',
  muted: 'bg-paper text-muted ring-1 ring-line',
}

function StatusTile({ icon, tone, label, value, hint, onClick }: {
  icon: ReactNode; tone: keyof typeof TONES; label: string; value: string; hint: string; onClick: () => void
}) {
  return (
    <button type="button" onClick={onClick} className="card card-hover flex flex-col items-start gap-2 p-3 text-left sm:flex-row sm:items-center sm:gap-3 sm:p-4">
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl sm:h-11 sm:w-11 ${TONES[tone]}`}>{icon}</span>
      <span className="min-w-0 w-full">
        <span className="block truncate text-[10px] font-bold tracking-[0.04em] text-muted uppercase sm:text-xs sm:tracking-[0.1em]">{label}</span>
        <span className="block text-[13px] leading-tight font-bold text-navy sm:truncate sm:text-base">{value}</span>
        <span className="hidden truncate text-xs text-muted sm:block">{hint}</span>
      </span>
    </button>
  )
}
