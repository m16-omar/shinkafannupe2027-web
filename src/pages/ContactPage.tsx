import { useState, type FormEvent, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { CheckCircle2, Mail, MessageCircle, Phone, Send } from 'lucide-react'
import { CONTACT_TOPICS } from '../data/content'
import { ApiError, sendContact } from '../services/api'
import { normalisePhone, PHONE_ERROR } from '../lib/phone'
import { useTitle } from '../lib/useTitle'
import { SITE } from '../config'
import { FieldError, Honeypot, PageHero } from '../components/ui'
import { errorText } from '../components/states'

export default function ContactPage() {
  useTitle('Contact')
  const [params] = useSearchParams()
  const initialTopic = CONTACT_TOPICS.some(([v]) => v === params.get('topic')) ? params.get('topic')! : 'general'
  const [f, setF] = useState({ name: '', phone: '', email: '', topic: initialTopic, message: '', website: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState('')
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (f.name.trim().length < 2) errs.name = 'Enter your name.'
    if (!f.phone.trim() && !f.email.trim()) errs.phone = 'Give a phone number or email so we can reply.'
    if (f.phone.trim() && !normalisePhone(f.phone)) errs.phone = PHONE_ERROR
    if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) errs.email = 'Enter a valid email address.'
    if (f.message.trim().length < 10) errs.message = 'Please write a little more so we can help.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      const res = await sendContact({ ...f, phone: f.phone.trim() ? normalisePhone(f.phone)! : '' })
      setDone(res.message)
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors)
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  const channels = [
    { icon: <Phone className="h-5 w-5" />, label: 'Call the campaign', value: SITE.phoneDisplay, href: `tel:${SITE.phoneIntl}` },
    { icon: <MessageCircle className="h-5 w-5" />, label: 'WhatsApp', value: 'Chat with the team', href: `https://wa.me/${SITE.whatsapp}` },
    { icon: <Mail className="h-5 w-5" />, label: 'Email', value: SITE.email, href: `mailto:${SITE.email}` },
  ] as { icon: ReactNode; label: string; value: string; href?: string }[]

  return (
    <div>
      <PageHero chip="Contact" title="Talk to the campaign" intro="Questions, media requests, partnerships or an invitation to your community — we'd love to hear from you." />

      <section className="container-x py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-12">
          <ul className="grid content-start gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {channels.map((c) => {
              const inner = (
                <>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sky text-blue">{c.icon}</span>
                  <span className="min-w-0">
                    <span className="block text-sm text-muted">{c.label}</span>
                    <span className="block truncate font-bold text-navy">{c.value}</span>
                  </span>
                </>
              )
              return (
                <li key={c.label}>
                  {c.href ? (
                    <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="card card-hover flex items-center gap-4 p-5">{inner}</a>
                  ) : (
                    <div className="card flex items-center gap-4 p-5">{inner}</div>
                  )}
                </li>
              )
            })}
          </ul>

          <div className="min-w-0 lg:col-span-7">
            {done ? (
              <div className="card reveal p-8 text-center sm:p-12" role="status">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-blue text-white"><CheckCircle2 className="h-8 w-8" /></span>
                <h2 className="display mt-5 text-3xl text-navy">Message sent</h2>
                <p className="mx-auto mt-2 max-w-md text-muted">{done}</p>
                <button type="button" onClick={() => { setDone(''); setF((s) => ({ ...s, message: '' })) }} className="btn btn-ghost mt-6">Send another message</button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="card relative grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
                <Honeypot value={f.website} onChange={set('website')} />
                <h2 className="display text-2xl text-navy sm:col-span-2">Send a message</h2>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="c-name">Your name</label>
                  <input id="c-name" className="input" autoComplete="name" value={f.name} onChange={(e) => set('name')(e.target.value)} aria-invalid={!!errors.name || undefined} />
                  <FieldError>{errors.name}</FieldError>
                </div>
                <div>
                  <label className="label" htmlFor="c-phone">Phone</label>
                  <input id="c-phone" className="input" type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={(e) => set('phone')(e.target.value)} aria-invalid={!!errors.phone || undefined} />
                  <FieldError>{errors.phone}</FieldError>
                </div>
                <div>
                  <label className="label" htmlFor="c-email">Email</label>
                  <input id="c-email" className="input" type="email" autoComplete="email" value={f.email} onChange={(e) => set('email')(e.target.value)} aria-invalid={!!errors.email || undefined} />
                  <FieldError>{errors.email}</FieldError>
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="c-topic">Topic</label>
                  <select id="c-topic" className="input" value={f.topic} onChange={(e) => set('topic')(e.target.value)}>
                    {CONTACT_TOPICS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="c-msg">Message</label>
                  <textarea id="c-msg" className="input" rows={5} value={f.message} onChange={(e) => set('message')(e.target.value)} aria-invalid={!!errors.message || undefined} />
                  <FieldError>{errors.message}</FieldError>
                </div>
                <button type="submit" disabled={busy} className="btn btn-red sm:col-span-2">
                  {busy ? 'Sending…' : <>Send message <Send className="h-4 w-4" /></>}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
