import { useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, ArrowRight, Camera, Check, Download, Eye, EyeOff, Gift, LayoutDashboard, MessageCircle, ShieldCheck, Upload } from 'lucide-react'
import { ApiError, registerSupporter, type Supporter, type SupporterType } from '../services/api'
import { normalisePhone, PHONE_ERROR } from '../lib/phone'
import { downloadCard, preparePhoto } from '../lib/cardImage'
import { track } from '../lib/analytics'
import { useAuth } from '../lib/auth'
import { useTitle } from '../lib/useTitle'
import { safeNext } from '../lib/next'
import { SITE, whatsappShare } from '../config'
import { CARD_H, CARD_W, SupporterCard, TYPE_OPTIONS, badgeFor, cardDataFrom, type CardData } from '../components/SupporterCard'
import { FitToWidth } from '../components/FitToWidth'
import { VoterLocationFields, type VoterLocation } from '../components/VoterLocationFields'
import { FieldError, PageHero } from '../components/ui'
import { errorText } from '../components/states'

const STEPS = ['Your details', 'Where you vote', 'Your photo', 'Secure account']
const LAST = STEPS.length - 1
const STEP_FIELDS: Record<string, number> = {
  supporter_type: 0, organization_name: 0, group_size: 0, full_name: 0, phone: 0, email: 0, gender: 0, referral_code: 0,
  lga: 1, ward: 1, polling_unit: 1, photo: 2, password: 3,
}
const EMPTY_LOCATION: VoterLocation = { lgaId: '', lga: '', senatorialDistrict: '', wardId: '', ward: '', pollingUnitId: '', pollingUnit: '' }
const cleanCode = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12)

export default function JoinPage() {
  useTitle('Become a member')
  const { supporter, setSupporter } = useAuth()
  const [params] = useSearchParams()
  const [step, setStep] = useState(0)
  const [type, setType] = useState<SupporterType>('individual')
  const [f, setF] = useState({
    full_name: '', phone: '', email: '', gender: '', organization_name: '', group_size: '', password: '', confirm: '',
    referral_code: cleanCode(params.get('ref') ?? ''),
  })
  const [loc, setLoc] = useState<VoterLocation>(EMPTY_LOCATION)
  const invitedBy = Boolean(params.get('ref'))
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
    lga: loc.lga || 'Your LGA',
    ward: loc.ward,
    pollingUnit: loc.pollingUnit,
    position: 'Member',
    photoUrl: photo?.url,
    badge: badgeFor(type),
  }

  if (created) return <Success supporter={created} photoUrl={photo?.url ?? null} />

  if (supporter && !busy) {
    return (
      <div>
        <PageHero chip="Membership" title="You're already a member" intro={`Welcome back, ${supporter.full_name.split(' ')[0]}. Your card is waiting on your dashboard.`}>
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
      if (!f.gender) errs.gender = 'Choose your gender.'
      if (type === 'organization' && !f.organization_name.trim()) errs.organization_name = 'Enter the name of your group.'
      if (f.referral_code && f.referral_code.length !== 6) errs.referral_code = 'Referral codes have 6 letters and numbers, e.g. 7K3QX9.'
    }
    if (upTo >= 1) {
      if (!loc.lga) errs.lga = 'Choose your local government.'
      else if (!loc.ward) errs.ward = 'Choose your ward.'
      else if (!loc.pollingUnit) errs.pollingUnit = 'Choose your polling unit.'
    }
    if (upTo >= LAST) {
      if (f.password.length < 8) errs.password = 'Use at least 8 characters.'
      else if (/^\d+$/.test(f.password)) errs.password = "Your password can't be only numbers."
      if (f.confirm !== f.password) errs.confirm = 'The two passwords do not match.'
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
    if (step < LAST) return next()
    if (!validate(LAST)) return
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
        lga: loc.lga,
        ward: loc.ward,
        polling_unit: loc.pollingUnit,
        password: f.password,
        referral_code: f.referral_code || undefined,
        photo: photo?.blob ? new File([photo.blob], 'photo.jpg', { type: 'image/jpeg' }) : null,
      })
      track('registration')
      setSupporter(s)
      setCreated(s)
      window.scrollTo({ top: 0 })
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fieldErrors).length) {
        setErrors({ ...err.fieldErrors, pollingUnit: err.fieldErrors.polling_unit })
        const first = Math.min(...Object.keys(err.fieldErrors).map((k) => STEP_FIELDS[k] ?? LAST))
        setStep(first)
      }
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <PageHero chip="Membership" title={<>Register as a member</>} intro="Become a member of the Shinkafan Nupe 2027 movement in two minutes. You get an official membership card, your own referral code and a dashboard. It's free." />

      <section className="container-x py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <form onSubmit={submit} noValidate className="min-w-0 lg:col-span-7">
            <ol className="mb-6 grid grid-cols-4 gap-2" aria-label="Steps">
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
                      {i < step ? <Check className="h-3.5 w-3.5 shrink-0 text-blue" /> : <span className="tabular-nums">{i + 1}.</span>} <span className={i === step ? '' : 'hidden sm:inline'}>{s}</span>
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
                  <fieldset className="sm:col-span-2">
                    <legend className="label">Gender</legend>
                    <div className="grid grid-cols-2 gap-2.5">
                      {['Male', 'Female'].map((g) => (
                        <label key={g} className="pill">
                          <input type="radio" name="gender" checked={f.gender === g} onChange={() => set('gender')(g)} /> {g}
                        </label>
                      ))}
                    </div>
                    <FieldError>{errors.gender}</FieldError>
                  </fieldset>
                  <div className="sm:col-span-2 rounded-2xl border-2 border-dashed border-blue/30 bg-sky/60 p-4">
                    <label className="label flex items-center gap-2" htmlFor="j-ref"><Gift className="h-4 w-4 text-red" /> Who referred you? <span className="opt">(referral code, optional)</span></label>
                    <input id="j-ref" className="input font-mono tracking-[0.2em] uppercase" placeholder="e.g. 7K3QX9" maxLength={12} autoCapitalize="characters" value={f.referral_code} onChange={(e) => set('referral_code')(cleanCode(e.target.value))} aria-invalid={!!errors.referral_code || undefined} />
                    <FieldError>{errors.referral_code}</FieldError>
                    <p className="mt-2 text-xs text-muted">{invitedBy ? 'Filled in from the link you were sent.' : 'The 6-character code on the card of the member who invited you.'}</p>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="reveal grid gap-5">
                  <div>
                    <h2 className="display text-2xl text-navy">Where you vote</h2>
                    <p className="mt-1 text-muted">Choose from the official INEC list for Niger State. This places you in the right ward team.</p>
                  </div>
                  <VoterLocationFields
                    value={loc}
                    onChange={(v) => setLoc(v)}
                    renderError={(k) => <FieldError>{errors[k]}</FieldError>}
                    invalid={(k) => (errors[k] ? { 'aria-invalid': true } : {})}
                  />
                </div>
              )}

              {step === 2 && <PhotoStep photo={photo} onPhoto={setPhoto} error={errors.photo} />}

              {step === LAST && (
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
                  <div>
                    <label className="label" htmlFor="j-pw2">Confirm password</label>
                    <input id="j-pw2" className="input" type={showPw ? 'text' : 'password'} autoComplete="new-password" value={f.confirm} onChange={(e) => set('confirm')(e.target.value)} aria-invalid={!!errors.confirm || undefined} />
                    <FieldError>{errors.confirm}</FieldError>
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
                  <Link to="/login" className="btn btn-ghost">I'm already a member</Link>
                )}
                <button type="submit" disabled={busy} className="btn btn-red">
                  {step < LAST ? <>Continue <ArrowRight className="h-4 w-4" /></> : busy ? 'Registering you…' : <>Become a member <Check className="h-4 w-4" /></>}
                </button>
              </div>
            </div>
          </form>

          <aside className="min-w-0 lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <p className="mb-3 text-sm font-bold tracking-[0.14em] text-muted uppercase">Live preview</p>
              <div className="rounded-[22px] shadow-[var(--shadow-lift)]">
                <FitToWidth width={CARD_W} height={CARD_H}><SupporterCard data={preview} /></FitToWidth>
              </div>
              <p className="mt-4 text-sm text-muted">Your membership number, referral code and QR code are created when you finish. Anyone can scan the QR code to check the card is genuine.</p>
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
  const next = safeNext(useSearchParams()[0])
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
      <PageHero chip="Welcome to the movement" title={<>You're a member, {supporter.full_name.split(' ')[0]}!</>} intro={`Membership number ${supporter.membership_id}. Your referral code is ${supporter.referral_code}: share it so people you bring in are counted for you.`} />
      <section className="container-x py-12 sm:py-16">
        <div className="mx-auto max-w-[620px]">
          <div className="reveal rounded-[22px] shadow-[var(--shadow-lift)]">
            <FitToWidth width={CARD_W} height={CARD_H}><SupporterCard ref={cardRef} data={cardDataFrom(supporter, photoUrl)} /></FitToWidth>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <button type="button" disabled={busy} onClick={() => save(false)} className="btn btn-red"><Download className="h-4 w-4" /> Download card</button>
            <button type="button" disabled={busy} onClick={() => save(true)} className="btn btn-blue"><MessageCircle className="h-4 w-4" /> Share card</button>
            <a href={whatsappShare(`I just became a member of the Shinkafan Nupe 2027 movement! Register with my referral code ${supporter.referral_code}: ${SITE.url}/join?ref=${supporter.referral_code}`)} target="_blank" rel="noreferrer" className="btn btn-ghost">Invite friends on WhatsApp</a>
            {next !== '/dashboard' ? (
              <Link to={next} className="btn btn-navy"><ArrowRight className="h-4 w-4" /> Continue where you left off</Link>
            ) : (
              <Link to="/dashboard" className="btn btn-navy"><LayoutDashboard className="h-4 w-4" /> Go to my dashboard</Link>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
