import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import { login } from '../services/api'
import { track } from '../lib/analytics'
import { useAuth } from '../lib/auth'
import { useTitle } from '../lib/useTitle'
import { safeNext } from '../lib/next'
import { SITE } from '../config'
import { FieldError } from '../components/ui'
import { errorText } from '../components/states'

export default function LoginPage() {
  useTitle('Log in')
  const navigate = useNavigate()
  const { supporter } = useAuth()
  const [params] = useSearchParams()
  const next = safeNext(params)
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (supporter) navigate(next, { replace: true })
  }, [supporter, navigate, next])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!phone.trim() || !password) return setError('Enter your phone number and password.')
    setBusy(true)
    setError('')
    try {
      await login(phone.trim(), password)
      track('login')
      navigate(next, { replace: true })
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="bg-hero relative overflow-hidden">
      <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="container-x relative grid min-h-[calc(100vh-72px)] items-center gap-10 py-14 lg:grid-cols-2">
        <div className="hidden text-white lg:block">
          <p className="chip chip-dark"><span className="chip-dot" /> Supporter login</p>
          <h1 className="display mt-6 text-6xl">Welcome back to the movement.</h1>
          <p className="mt-5 max-w-md text-lg text-white/75">Download your card, update your ward, share pictures from events and RSVP for tour stops near you.</p>
        </div>

        <form onSubmit={submit} noValidate className="card reveal mx-auto w-full max-w-md p-7 sm:p-9">
          <img src="/assets/adp-logo.png" alt="" className="h-14 w-14 rounded-full" />
          <h2 className="display mt-5 text-3xl text-navy">Log in</h2>
          <p className="mt-1 text-muted">Use the phone number you registered with.</p>

          <div className="mt-7 grid gap-5">
            <div>
              <label className="label" htmlFor="l-phone">Phone number</label>
              <input id="l-phone" className="input" type="tel" inputMode="tel" autoComplete="tel" placeholder="0803 000 0000" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="l-pw">Password</label>
              <div className="relative">
                <input id="l-pw" className="input pr-12" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShow((v) => !v)} className="absolute top-1/2 right-3 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-paper" aria-label={show ? 'Hide password' : 'Show password'}>
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <FieldError>{error}</FieldError>
            <button type="submit" disabled={busy} className="btn btn-red w-full">{busy ? 'Logging in…' : <><LogIn className="h-4 w-4" /> Log in</>}</button>
          </div>

          <div className="mt-7 space-y-2 border-t border-line pt-6 text-sm text-muted">
            <p>New here? <Link to={next !== '/dashboard' ? `/join?next=${encodeURIComponent(next)}` : '/join'} className="font-bold text-blue">Register as a member</Link></p>
            <p>Forgot your password? Call or WhatsApp <a href={`tel:${SITE.phoneIntl}`} className="font-bold text-blue">{SITE.phoneDisplay}</a> and the team will reset it.</p>
          </div>
        </form>
      </div>
    </section>
  )
}
