import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, ArrowRight, Camera, Check, Download, Eye, EyeOff, LayoutDashboard, MessageCircle, ShieldCheck, Upload } from 'lucide-react'
import { LGAS, zoneOf } from '../data/content'
import { ApiError, registerSupporter, type Supporter, type SupporterType } from '../services/api'
import { normalisePhone, PHONE_ERROR } from '../lib/phone'
import { downloadCard, preparePhoto } from '../lib/cardImage'
import { track } from '../lib/analytics'
import { useAuth } from '../lib/auth'
import { useTitle } from '../lib/useTitle'
import { SITE, whatsappShare } from '../config'
import { CARD_H, CARD_W, SupporterCard, TYPE_OPTIONS, badgeFor, cardDataFrom, type CardData } from '../components/SupporterCard'
import { FitToWidth } from '../components/FitToWidth'
import { FieldError, PageHero } from '../components/ui'
import { errorText } from '../components/states'

const STEPS = ['Your details', 'Your photo', 'Secure account']
const STEP_FIELDS: Record<string, number> = {
  supporter_type: 0, organization_name: 0, group_size: 0, full_name: 0, phone: 0, email: 0, gender: 0, lga: 0, ward: 0,
  photo: 1, password: 2,
}

export default function JoinPage() {
  useTitle('Join the movement')
  const { supporter, setSupporter } = useAuth()
  const [step, setStep] = useState(0)
  const [type, setType] = useState<SupporterType>('individual')
  const [f, setF] = useState({ full_name: '', phone: '', email: '', gender: '', lga: '', ward: '', organization_name: '', group_size: '', password: '' })
  const [photo, setPhoto] = useState<{ url: string; blob: Blob } | null>(null)
  const [consent, setConsent] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [created, setCreated] = useState<Supporter | null>(null)
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }))

  const preview: CardData = {
    membershipId: '',
    fullName: (type === 'organization' && f.organization_name) || f.full_name || 'Your Name Here',
    contactName: type === 'organization' && f.organization_name ? f.full_name : undefined,
    lga: f.lga || 'Your LGA',
    zone: zoneOf(f.lga)?.name,
    ward: f.ward,
    position: 'Member',
    photoUrl: photo?.url,
    badge: badgeFor(type),
  }

  if (created) return <Success supporter={created} photoUrl={photo?.url ?? null} />

  if (supporter && !busy) {
    return (
      <div>
        <PageHero chip="Supporter card" title="You're already a member" intro={`Welcome back, ${supporter.full_name.split(' ')[0]}. Your card is waiting on your dashboard.`}>
          <Link to="/dashboard" className="btn btn-red mt-8"><LayoutDashboard className="h-4 w-4" /> Go to my dashboard</Link>
        </PageHero>
      </div>
    )
  }

  const validate = (upTo: number) => {
    const errs: Record<string, string> = {}
    if (upTo >= 0) {
      const name = f.full_name.trim().split(/\s+/)
      if (name.length < 2 || f.full_name.trim().length < 3) errs.full_name = 'Enter at least your first name and surname.'
      if (!normalisePhone(f.phone)) errs.phone = PHONE_ERROR
      if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) errs.email = 'Enter a valid email address.'
      if (!f.lga) errs.lga = 'Choose your local government.'
      if (type === 'organization' && !f.organization_name.trim()) errs.organization_name = 'Enter the name of your group.'
    }
    if (upTo >= 2) {
      if (f.password.length < 8) errs.password = 'Use at least 8 characters.'
      else if (/^\d+$/.test(f.password)) errs.password = "Your password can't be only numbers."
      if (!consent) errs.consent = 'Please tick to confirm.'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const next = () => {
    if (validate(step)) {
      setStep((s) => s + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (step < 2) return next()
    if (!validate(2)) return
    setBusy(true)
    try {
      const s = await registerSupporter({
        supporter_type: type,
        organization_name: type !== 'individual' ? f.organization_name.trim() : undefined,
        group_size: type !== 'individual' ? f.group_size : undefined,
        full_name: f.full_name.trim(),
        phone: normalisePhone(f.phone)!,
        email: f.email.trim(),
        gender: f.gender || 'Other',
        lga: f.lga,
        ward: f.ward.trim(),
        password: f.password,
        photo: photo?.blob ? new File([photo.blob], 'photo.jpg', { type: 'image/jpeg' }) : null,
      })
      track('registration')
      setSupporter(s)
      setCreated(s)
      window.scrollTo({ top: 0 })
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fieldErrors).length) {
        setErrors(err.fieldErrors)
        const first = Math.min(...Object.keys(err.fieldErrors).map((k) => STEP_FIELDS[k] ?? 2))
        setStep(first)
      }
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <PageHero chip="Supporter card" title={<>Join the movement</>} intro="Register in under two minutes and download your official Shinkafan Nupe 2027 supporter card. It's free." />

      <section className="container-x py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <form onSubmit={submit} noValidate className="lg:col-span-7">
            <ol className="mb-6 grid grid-cols-3 gap-2" aria-label="Steps">
              {STEPS.map((s, i) => (
                <li key={s}>
                  <button
                    type="button"
                    disabled={i > step}
                    onClick={() => i < step && setStep(i)}
                    className="w-full text-left disabled:cursor-default"
                    aria-current={i === step ? 'step' : undefined}
                  >
                    <span className={`block h-1.5 rounded-full transition-colors ${i <= step ? 'bg-blue' : 'bg-line'}`} />
                    <span className={`mt-2 flex items-center gap-1.5 text-xs font-bold sm:text-sm ${i === step ? 'text-navy' : 'text-muted'}`}>
                      {i < step ? <Check className="h-3.5 w-3.5 text-blue" /> : <span className="tabular-nums">{i + 1}.</span>} {s}
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            <div className="card p-6 sm:p-8">
              {step === 0 && (
                <div className="reveal grid gap-5 sm:grid-cols-2">
                  <fieldset className="sm:col-span-2">
                    <legend className="label">I'm registering as</legend>
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      {TYPE_OPTIONS.map((t) => (
                        <label key={t.value} className="pill flex-col items-start gap-1">
                          <span className="flex items-center gap-2">
                            <input type="radio" name="type" checked={type === t.value} onChange={() => setType(t.value)} />
                            {t.label}
                          </span>
                          <span className="pl-7 text-xs font-medium text-muted">{t.hint}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  {type !== 'individual' && (
                    <>
                      <div>
                        <label className="label" htmlFor="j-org">{type === 'organization' ? 'Group / organisation name' : 'Network name'} {type === 'mobilizer' && <span className="opt">(optional)</span>}</label>
                        <input id="j-org" className="input" value={f.organization_name} onChange={(e) => set('organization_name')(e.target.value)} aria-invalid={!!errors.organization_name || undefined} />
                        <FieldError>{errors.organization_name}</FieldError>
                      </div>
                      <div>
                        <label className="label" htmlFor="j-size">Members (approx.) <span className="opt">(optional)</span></label>
                        <input id="j-size" className="input" type="number" min={1} inputMode="numeric" value={f.group_size} onChange={(e) => set('group_size')(e.target.value)} />
                      </div>
                    </>
                  )}

                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="j-name">{type === 'organization' ? 'Your full name (contact person)' : 'Full name'}</label>
                    <input id="j-name" className="input" autoComplete="name" placeholder="e.g. Aisha Musa Bello" value={f.full_name} onChange={(e) => set('full_name')(e.target.value)} aria-invalid={!!errors.full_name || undefined} />
                    <FieldError>{errors.full_name}</FieldError>
                  </div>
                  <div>
                    <label className="label" htmlFor="j-phone">Phone / WhatsApp</label>
                    <input id="j-phone" className="input" type="tel" inputMode="tel" autoComplete="tel" placeholder="0803 000 0000" value={f.phone} onChange={(e) => set('phone')(e.target.value)} aria-invalid={!!errors.phone || undefined} />
                    <FieldError>{errors.phone}</FieldError>
                  </div>
                  <div>
                    <label className="label" htmlFor="j-email">Email <span className="opt">(optional)</span></label>
                    <input id="j-email" className="input" type="email" autoComplete="email" value={f.email} onChange={(e) => set('email')(e.target.value)} aria-invalid={!!errors.email || undefined} />
                    <FieldError>{errors.email}</FieldError>
                  </div>
                  <div>
                    <label className="label" htmlFor="j-lga">Local government</label>
                    <select id="j-lga" className="input" value={f.lga} onChange={(e) => set('lga')(e.target.value)} aria-invalid={!!errors.lga || undefined}>
                      <option value="">Select your LGA</option>
                      {LGAS.map((l) => <option key={l} value={l}>{l}</option>)}
                    </select>
                    <FieldError>{errors.lga}</FieldError>
                  </div>
                  <div>
                    <label className="label" htmlFor="j-ward">Ward <span className="opt">(optional)</span></label>
                    <input id="j-ward" className="input" value={f.ward} onChange={(e) => set('ward')(e.target.value)} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="j-gender">Gender <span className="opt">(optional)</span></label>
                    <select id="j-gender" className="input" value={f.gender} onChange={(e) => set('gender')(e.target.value)}>
                      <option value="">Prefer not to say</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                </div>
              )}

              {step === 1 && <PhotoStep photo={photo} onPhoto={setPhoto} error={errors.photo} />}

              {step === 2 && (
                <div className="reveal grid gap-5">
                  <div>
                    <h2 className="display text-2xl text-navy">Secure your account</h2>
                    <p className="mt-1 text-muted">Log in later with your phone number and this password to download your card again.</p>
                  </div>
                  <div>
                    <label className="label" htmlFor="j-pw">Password</label>
                    <div className="relative">
                      <input id="j-pw" className="input pr-12" type={showPw ? 'text' : 'password'} autoComplete="new-password" value={f.password} onChange={(e) => set('password')(e.target.value)} aria-invalid={!!errors.password || undefined} />
                      <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute top-1/2 right-3 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-paper" aria-label={showPw ? 'Hide password' : 'Show password'}>
                        {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <FieldError>{errors.password}</FieldError>
                    <p className="mt-2 text-xs text-muted">At least 8 characters. Avoid common words and your phone number.</p>
                  </div>
                  <label className="flex items-start gap-3 text-sm">
                    <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[var(--color-blue)]" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                    <span>I support {SITE.candidate} ({SITE.nickname}) and agree that the campaign may contact me about the 2027 election.</span>
                  </label>
                  <FieldError>{errors.consent}</FieldError>
                  <p className="flex items-start gap-2 rounded-2xl bg-sky p-4 text-sm text-navy">
                    <ShieldCheck className="h-5 w-5 shrink-0 text-blue" />
                    Your phone number and photo are never shown publicly. Anyone checking your card only sees your name and LGA.
                  </p>
                </div>
              )}

              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:justify-between">
                {step > 0 ? (
                  <button type="button" onClick={() => setStep((s) => s - 1)} className="btn btn-ghost"><ArrowLeft className="h-4 w-4" /> Back</button>
                ) : (
                  <Link to="/login" className="btn btn-ghost">I already have a card</Link>
                )}
                <button type="submit" disabled={busy} className="btn btn-red">
                  {step < 2 ? <>Continue <ArrowRight className="h-4 w-4" /></> : busy ? 'Creating your card…' : <>Create my card <Check className="h-4 w-4" /></>}
                </button>
              </div>
            </div>
          </form>

          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <p className="mb-3 text-sm font-bold tracking-[0.14em] text-muted uppercase">Live preview</p>
              <div className="rounded-[22px] shadow-[var(--shadow-lift)]">
                <FitToWidth width={CARD_W} height={CARD_H}><SupporterCard data={preview} /></FitToWidth>
              </div>
              <p className="mt-4 text-sm text-muted">Your membership number is created when you finish. Every card can be checked on our <Link to="/verify" className="font-bold text-blue">Verify</Link> page.</p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}

function PhotoStep({ photo, onPhoto, error }: { photo: { url: string; blob: Blob } | null; onPhoto: (p: { url: string; blob: Blob } | null) => void; error?: string }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  const choose = async (file?: File) => {
    if (!file) return
    setBusy(true)
    try {
      onPhoto(await preparePhoto(file))
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="reveal">
      <h2 className="display text-2xl text-navy">Add your passport photo</h2>
      <p className="mt-1 text-muted">A clear, front-facing photo makes your card look its best. You can skip this and add it later from your dashboard.</p>
      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
        <div className="grid h-44 w-36 shrink-0 place-items-center overflow-hidden rounded-2xl bg-sky ring-4 ring-white shadow-[var(--shadow-soft)]">
          {photo ? <img src={photo.url} alt="Your photo" className="h-full w-full object-cover object-top" /> : <Camera className="h-10 w-10 text-blue/50" />}
        </div>
        <div className="grid w-full gap-3">
          <button type="button" disabled={busy} onClick={() => cameraRef.current?.click()} className="btn btn-blue w-full"><Camera className="h-4 w-4" /> Take a photo</button>
          <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="btn btn-ghost w-full"><Upload className="h-4 w-4" /> Choose from gallery</button>
          {photo && <button type="button" onClick={() => onPhoto(null)} className="text-sm font-semibold text-red">Remove photo</button>}
        </div>
      </div>
      <input ref={cameraRef} type="file" accept="image/*" capture="user" hidden onChange={(e) => choose(e.target.files?.[0])} />
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => choose(e.target.files?.[0])} />
      <FieldError>{error}</FieldError>
    </div>
  )
}

function Success({ supporter, photoUrl }: { supporter: Supporter; photoUrl: string | null }) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)
  const filename = `shinkafan-nupe-card-${supporter.membership_id}.png`

  const save = async (share: boolean) => {
    if (!cardRef.current) return
    setBusy(true)
    try {
      await downloadCard(cardRef.current, filename, share)
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <PageHero chip="Welcome to the movement" title={<>Your card is ready, {supporter.full_name.split(' ')[0]}!</>} intro={`Membership number ${supporter.membership_id}. Download it, put it on your WhatsApp status and invite others to join.`} />
      <section className="container-x py-12 sm:py-16">
        <div className="mx-auto max-w-[620px]">
          <div className="reveal rounded-[22px] shadow-[var(--shadow-lift)]">
            <FitToWidth width={CARD_W} height={CARD_H}><SupporterCard ref={cardRef} data={cardDataFrom(supporter, photoUrl)} /></FitToWidth>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <button type="button" disabled={busy} onClick={() => save(false)} className="btn btn-red"><Download className="h-4 w-4" /> Download card</button>
            <button type="button" disabled={busy} onClick={() => save(true)} className="btn btn-blue"><MessageCircle className="h-4 w-4" /> Share card</button>
            <a href={whatsappShare(`I just joined the Shinkafan Nupe 2027 movement! Get your supporter card: ${SITE.url}/join`)} target="_blank" rel="noreferrer" className="btn btn-ghost">Invite friends on WhatsApp</a>
            <Link to="/dashboard" className="btn btn-navy"><LayoutDashboard className="h-4 w-4" /> Go to my dashboard</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
