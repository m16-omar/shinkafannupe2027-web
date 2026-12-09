import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { BellRing, CheckCircle2, CreditCard, HandHeart, MessageCircle, Send } from 'lucide-react'
import { LGAS, OUTSIDE_NIGER, VOLUNTEER_AREAS } from '../data/content'
import { ApiError, sendUpdateSignup, sendVolunteer } from '../services/api'
import { normalisePhone, PHONE_ERROR } from '../lib/phone'
import { track } from '../lib/analytics'
import { useTitle } from '../lib/useTitle'
import { SITE, whatsappShare } from '../config'
import { Chip, FieldError, Honeypot, PageHero } from '../components/ui'
import { errorText } from '../components/states'

export default function GetInvolvedPage() {
  useTitle('Get involved')
  const { hash, pathname } = useLocation()

  // /notify (the launch page's old address) and #updates jump straight to the sign-up form.
  useEffect(() => {
    if (hash === '#updates' || pathname === '/notify') {
      requestAnimationFrame(() => document.getElementById('updates')?.scrollIntoView({ behavior: 'smooth' }))
    }
  }, [hash, pathname])

  const share = `I support ${SITE.candidate} (${SITE.nickname}) for Governor of Niger State. Become a member: ${SITE.url}/join`

  return (
    <div>
      <PageHero chip="Get involved" title={<>Every ward.<br />Every voice.</>} intro="There's a place for everyone in this campaign. Pick how you'd like to help — it only takes a minute." />

      <section className="container-x -mt-10 grid gap-5 sm:-mt-12 md:grid-cols-3">
        {[
          { icon: <CreditCard className="h-6 w-6" />, title: 'Become a member', body: 'Register, get your membership card and your own referral code.', to: '/join', cta: 'Register as a member' },
          { icon: <HandHeart className="h-6 w-6" />, title: 'Volunteer', body: 'Mobilise your ward, be a polling agent or lend your skills.', to: '#volunteer', cta: 'Sign up below' },
          { icon: <MessageCircle className="h-6 w-6" />, title: 'Spread the word', body: 'Share the campaign with family and friends on WhatsApp.', href: whatsappShare(share), cta: 'Share on WhatsApp' },
        ].map((c) => (
          <div key={c.title} className="card card-hover relative flex flex-col p-7">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-blue text-white">{c.icon}</span>
            <h2 className="display mt-5 text-2xl text-navy">{c.title}</h2>
            <p className="mt-2 flex-1 text-muted">{c.body}</p>
            {c.href ? (
              <a href={c.href} target="_blank" rel="noreferrer" className="link-arrow mt-5">{c.cta}</a>
            ) : c.to?.startsWith('#') ? (
              <a href={c.to} className="link-arrow mt-5">{c.cta}</a>
            ) : (
              <Link to={c.to ?? '/'} className="link-arrow mt-5">{c.cta}</Link>
            )}
          </div>
        ))}
      </section>

      <section id="volunteer" className="container-x scroll-mt-24 py-16 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <Chip>Volunteer</Chip>
            <h2 className="display mt-4 text-4xl text-navy sm:text-5xl">Lend a hand in your community</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              Tell us where you are and how you'd like to help. A coordinator in your local government will call you.
            </p>
            <ul className="mt-8 space-y-3">
              {['Organise supporters in your ward', 'Protect the vote as a polling unit agent', 'Create content and share updates online', 'Help at rallies, town halls and events'].map((t) => (
                <li key={t} className="flex items-start gap-3 font-semibold text-ink"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue" /> {t}</li>
              ))}
            </ul>
          </div>
          <div className="min-w-0 lg:col-span-7"><VolunteerForm /></div>
        </div>
      </section>

      <section id="updates" className="scroll-mt-24 bg-white">
        <div className="container-x grid gap-10 py-16 sm:py-24 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <Chip>Stay updated</Chip>
            <h2 className="display mt-4 text-4xl text-navy sm:text-5xl">Be the first to know</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              Get campaign news, tour dates near you and event alerts by WhatsApp, SMS or email.
            </p>
          </div>
          <div className="min-w-0 lg:col-span-7"><UpdatesForm /></div>
        </div>
      </section>
    </div>
  )
}

function LgaSelect({ value, onChange, invalid }: { value: string; onChange: (v: string) => void; invalid?: boolean }) {
  return (
    <select className="input" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid || undefined} required>
      <option value="">Select your LGA</option>
      {LGAS.map((l) => <option key={l} value={l}>{l}</option>)}
      <option value={OUTSIDE_NIGER}>{OUTSIDE_NIGER}</option>
    </select>
  )
}

function Done({ title, children, onReset }: { title: string; children: string; onReset: () => void }) {
  return (
    <div className="card reveal p-8 text-center sm:p-12" role="status">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-blue text-white"><CheckCircle2 className="h-8 w-8" /></span>
      <h3 className="display mt-5 text-3xl text-navy">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-muted">{children}</p>
      <button type="button" onClick={onReset} className="btn btn-ghost mt-6">Submit another</button>
    </div>
  )
}

function VolunteerForm() {
  const [f, setF] = useState({ full_name: '', phone: '', email: '', lga: '', ward: '', message: '', website: '' })
  const [areas, setAreas] = useState<string[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState('')
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (f.full_name.trim().length < 3) errs.full_name = 'Enter your full name.'
    if (!normalisePhone(f.phone)) errs.phone = PHONE_ERROR
    if (!f.lga) errs.lga = 'Choose your LGA.'
    if (!areas.length) errs.areas = 'Choose at least one way to help.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      const res = await sendVolunteer({ ...f, phone: normalisePhone(f.phone)!, areas })
      track('volunteer')
      setDone(res.message)
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors)
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  if (done) return <Done title="Thank you!" onReset={() => { setDone(''); setF({ full_name: '', phone: '', email: '', lga: '', ward: '', message: '', website: '' }); setAreas([]) }}>{done}</Done>

  return (
    <form onSubmit={submit} noValidate className="card relative grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
      <Honeypot value={f.website} onChange={set('website')} />
      <div className="sm:col-span-2">
        <label className="label" htmlFor="v-name">Full name</label>
        <input id="v-name" className="input" autoComplete="name" value={f.full_name} onChange={(e) => set('full_name')(e.target.value)} aria-invalid={!!errors.full_name || undefined} />
        <FieldError>{errors.full_name}</FieldError>
      </div>
      <div>
        <label className="label" htmlFor="v-phone">Phone / WhatsApp</label>
        <input id="v-phone" className="input" type="tel" inputMode="tel" autoComplete="tel" placeholder="0803 000 0000" value={f.phone} onChange={(e) => set('phone')(e.target.value)} aria-invalid={!!errors.phone || undefined} />
        <FieldError>{errors.phone}</FieldError>
      </div>
      <div>
        <label className="label" htmlFor="v-email">Email <span className="opt">(optional)</span></label>
        <input id="v-email" className="input" type="email" autoComplete="email" value={f.email} onChange={(e) => set('email')(e.target.value)} />
        <FieldError>{errors.email}</FieldError>
      </div>
      <div>
        <label className="label">Local government</label>
        <LgaSelect value={f.lga} onChange={set('lga')} invalid={!!errors.lga} />
        <FieldError>{errors.lga}</FieldError>
      </div>
      <div>
        <label className="label" htmlFor="v-ward">Ward <span className="opt">(optional)</span></label>
        <input id="v-ward" className="input" value={f.ward} onChange={(e) => set('ward')(e.target.value)} />
      </div>
      <fieldset className="sm:col-span-2">
        <legend className="label">How would you like to help?</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {VOLUNTEER_AREAS.map(([value, label]) => (
            <label key={value} className="pill">
              <input type="checkbox" checked={areas.includes(value)} onChange={(e) => setAreas((a) => (e.target.checked ? [...a, value] : a.filter((x) => x !== value)))} />
              {label}
            </label>
          ))}
        </div>
        <FieldError>{errors.areas}</FieldError>
      </fieldset>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="v-msg">Anything else? <span className="opt">(optional)</span></label>
        <textarea id="v-msg" className="input" rows={3} value={f.message} onChange={(e) => set('message')(e.target.value)} />
      </div>
      <button type="submit" disabled={busy} className="btn btn-red sm:col-span-2">
        {busy ? 'Sending…' : <>I want to volunteer <Send className="h-4 w-4" /></>}
      </button>
    </form>
  )
}

const CHANNELS = ['WhatsApp', 'SMS', 'Email']

function UpdatesForm() {
  const [f, setF] = useState({ full_name: '', phone: '', email: '', lga: '', website: '' })
  const [channels, setChannels] = useState<string[]>(['WhatsApp'])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState('')
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (f.full_name.trim().length < 3) errs.full_name = 'Enter your full name.'
    if (!normalisePhone(f.phone)) errs.phone = PHONE_ERROR
    if (!f.lga) errs.lga = 'Choose your LGA.'
    if (channels.includes('Email') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) errs.email = 'Add your email to get updates by email.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      const res = await sendUpdateSignup({ ...f, phone: normalisePhone(f.phone)!, channels: (channels.length ? channels : ['WhatsApp']).join(', '), source: window.location.href })
      track('update_signup')
      setDone(res.message)
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors)
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  if (done) return <Done title="You're on the list!" onReset={() => { setDone(''); setF({ full_name: '', phone: '', email: '', lga: '', website: '' }) }}>{done}</Done>

  return (
    <form onSubmit={submit} noValidate className="card relative grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
      <Honeypot value={f.website} onChange={set('website')} />
      <div className="sm:col-span-2">
        <label className="label" htmlFor="u-name">Full name</label>
        <input id="u-name" className="input" autoComplete="name" value={f.full_name} onChange={(e) => set('full_name')(e.target.value)} aria-invalid={!!errors.full_name || undefined} />
        <FieldError>{errors.full_name}</FieldError>
      </div>
      <div>
        <label className="label" htmlFor="u-phone">Phone / WhatsApp</label>
        <input id="u-phone" className="input" type="tel" inputMode="tel" autoComplete="tel" placeholder="0803 000 0000" value={f.phone} onChange={(e) => set('phone')(e.target.value)} aria-invalid={!!errors.phone || undefined} />
        <FieldError>{errors.phone}</FieldError>
      </div>
      <div>
        <label className="label">Local government</label>
        <LgaSelect value={f.lga} onChange={set('lga')} invalid={!!errors.lga} />
        <FieldError>{errors.lga}</FieldError>
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="u-email">Email <span className="opt">(optional)</span></label>
        <input id="u-email" className="input" type="email" autoComplete="email" placeholder="you@example.com" value={f.email} onChange={(e) => set('email')(e.target.value)} aria-invalid={!!errors.email || undefined} />
        <FieldError>{errors.email}</FieldError>
      </div>
      <fieldset className="sm:col-span-2">
        <legend className="label">Notify me by</legend>
        <div className="grid grid-cols-3 gap-2.5">
          {CHANNELS.map((c) => (
            <label key={c} className="pill justify-center">
              <input type="checkbox" checked={channels.includes(c)} onChange={(e) => setChannels((a) => (e.target.checked ? [...a, c] : a.filter((x) => x !== c)))} />
              {c}
            </label>
          ))}
        </div>
      </fieldset>
      <button type="submit" disabled={busy} className="btn btn-blue sm:col-span-2">
        {busy ? 'Sending…' : <><BellRing className="h-4 w-4" /> Notify me</>}
      </button>
      <p className="text-xs text-muted sm:col-span-2">By signing up you agree to receive updates from the {SITE.name} campaign. You can opt out at any time.</p>
    </form>
  )
}
