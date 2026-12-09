import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BadgeCheck, Check, Clock, Globe, HandHeart, Search, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react'
import { ApiError, verifyCard, type InterventionStatus, type PublicCard } from '../services/api'
import { useApiData } from '../lib/useApiData'
import { useTitle } from '../lib/useTitle'
import { formatDate } from '../lib/date'
import { PLACEHOLDER_PHOTO } from '../lib/cardImage'
import { PageHero, TriRule } from '../components/ui'
import { errorText } from '../components/states'
import { SITE } from '../config'

export default function VerifyPage() {
  const { id = '' } = useParams()
  useTitle(id ? `Membership card ${id.toUpperCase()}` : 'Verify a membership card')
  const result = useApiData(id ? `verify:${id}` : null, () => verifyCard(id))

  if (!id) return <Lookup />

  const notFound = result.error instanceof ApiError && result.error.status === 404
  return (
    <div className="bg-hero relative min-h-[80vh] overflow-hidden">
      <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="container-x relative max-w-xl py-10 sm:py-14" aria-live="polite">
        {result.loading && (
          <div className="grid min-h-[50vh] place-items-center" aria-busy="true">
            <span className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-white" />
          </div>
        )}
        {result.data && <DataPage card={result.data.data} />}
        {result.error ? (
          <div className="card reveal p-8 text-center" role="alert">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-red/10 text-red"><ShieldAlert className="h-8 w-8" /></span>
            <p className="display mt-4 text-2xl text-navy">{notFound ? 'No card with this number' : 'Could not check right now'}</p>
            <p className="mt-2 text-muted">{notFound ? 'This card was not issued by the Shinkafan Nupe 2027 campaign, or the number is wrong.' : errorText(result.error)}</p>
            {!notFound && <button type="button" onClick={result.retry} className="btn btn-navy mt-6">Try again</button>}
            <Link to="/verify" className="link-arrow mt-4 justify-center">Check another number</Link>
          </div>
        ) : null}
      </div>
    </div>
  )
}

const STEPS: { key: InterventionStatus; label: string }[] = [
  { key: 'submitted', label: 'Submitted' },
  { key: 'review', label: 'Under review' },
  { key: 'approved', label: 'Approved' },
  { key: 'delivered', label: 'Received' },
]

function DataPage({ card }: { card: PublicCard }) {
  const verified = card.identity_verified
  const pending = card.identity_status === 'pending'
  const iv = card.intervention
  const at = iv ? STEPS.findIndex((s) => s.key === iv.status) : -1

  return (
    <article className="reveal overflow-hidden rounded-[28px] bg-white shadow-[var(--shadow-lift)]">
      {/* Campaign header with the principal */}
      <header className="relative overflow-hidden px-6 pt-6 text-white" style={{ background: 'linear-gradient(150deg, #072240 0%, #0b2f5a 50%, #1a78d6 100%)' }}>
        <div className="flex items-center gap-3">
          <img src="/assets/adp-logo.png" alt="ADP" className="h-12 w-12 rounded-full bg-white p-[3px]" />
          <div className="leading-tight">
            <p className="font-display text-xl font-bold">{SITE.name}</p>
            <p className="text-[11px] font-bold tracking-[0.16em] text-white/70 uppercase">Official membership record</p>
          </div>
        </div>
        <div className="mt-2 flex items-end justify-between gap-3">
          <div className="pb-6">
            <p className="text-xs font-bold tracking-[0.14em] text-white/60 uppercase">{SITE.office}</p>
            <p className="display mt-1 text-2xl leading-tight">{SITE.candidate}</p>
            <p className="mt-1 text-sm text-white/75 italic">{SITE.slogan}</p>
          </div>
          <img src="/assets/candidate-cutout.webp" alt={SITE.candidate} className="-mb-px h-40 w-auto shrink-0 object-contain object-bottom sm:h-48" />
        </div>
      </header>
      <TriRule className="rounded-none" />

      {/* Card holder */}
      <section className="px-6 pt-6">
        <div className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold ${verified ? 'bg-[#12a150]/10 text-[#0b7a3b]' : pending ? 'bg-gold/20 text-[#7a4d00]' : 'bg-sky text-navy'}`}>
          {verified ? <BadgeCheck className="h-5 w-5" /> : pending ? <Clock className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5 text-blue" />}
          {verified ? 'Genuine card · Identity verified' : pending ? 'Genuine card · Identity pending verification' : 'Genuine card issued by the campaign'}
        </div>
        <div className="mt-5 flex items-center gap-5">
          <div className="h-32 w-26 shrink-0 overflow-hidden rounded-2xl bg-sky ring-4 ring-white shadow-[var(--shadow-soft)]" style={{ width: '6.5rem' }}>
            <img src={card.photo_url || PLACEHOLDER_PHOTO} alt={card.full_name} className="h-full w-full object-cover object-top" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-[0.14em] text-muted uppercase">Card holder</p>
            <h1 className="display mt-1 text-3xl leading-tight text-navy">{card.full_name}</h1>
            <p className="mt-1 font-semibold text-blue-dark">{card.position || 'Member'}</p>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-line ring-1 ring-line">
          {[
            ['Membership no.', <span className="font-mono">{card.membership_id}</span>],
            ['LGA', card.lga],
            ['Zone', card.senatorial_district_label || 'Niger State'],
            ['Member since', formatDate(card.created_at)],
          ].map(([k, v], i) => (
            <div key={i} className={`bg-white p-3.5 ${i === 0 || i === 3 ? 'col-span-2' : ''}`}>
              <dt className="text-[11px] font-bold tracking-[0.12em] text-muted uppercase">{k}</dt>
              <dd className={`mt-0.5 font-bold break-words text-navy ${i === 0 ? 'text-lg tracking-wide' : ''}`}>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Intervention */}
      <section className="px-6 pt-6">
        <h2 className="flex items-center gap-2 text-sm font-bold tracking-[0.12em] text-muted uppercase"><HandHeart className="h-4 w-4 text-red" /> Intervention</h2>
        {!iv ? (
          <p className="mt-2 rounded-2xl bg-paper p-4 text-sm text-muted ring-1 ring-line">No intervention application yet.</p>
        ) : (
          <div className="mt-2 rounded-2xl bg-paper p-4 ring-1 ring-line">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-bold text-navy">{iv.name}</p>
              <p className="shrink-0 text-xs text-muted">Updated {formatDate(iv.updated_at)}</p>
            </div>
            {iv.status === 'rejected' ? (
              <p className="mt-3 flex items-center gap-2 text-sm font-bold text-red-dark"><XCircle className="h-4 w-4" /> Not successful</p>
            ) : (
              <ol className="mt-4 grid grid-cols-4 gap-1">
                {STEPS.map((s, i) => (
                  <li key={s.key} className="text-center">
                    <span className={`mx-auto grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${i <= at ? 'bg-blue text-white' : 'bg-white text-muted ring-1 ring-line'}`}>
                      {i < at || (i === at && s.key === 'delivered') ? <Check className="h-4 w-4" /> : i + 1}
                    </span>
                    <span className={`mt-1.5 block text-[11px] font-bold ${i === at ? 'text-navy' : 'text-muted'}`}>{s.label}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}
      </section>

      <footer className="mt-6 flex flex-col items-stretch gap-3 border-t border-line bg-paper px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <a href={SITE.url} className="inline-flex items-center justify-center gap-2 text-sm font-bold text-blue"><Globe className="h-4 w-4" /> {SITE.domain}</a>
        <Link to="/join" className="btn btn-red btn-sm">Become a member</Link>
      </footer>
    </article>
  )
}

function Lookup() {
  const navigate = useNavigate()
  const [value, setValue] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const clean = value.trim().toUpperCase().replace(/\s+/g, '')
    if (clean) navigate(`/verify/${clean}`)
  }
  return (
    <div>
      <PageHero chip="Verify" title="Check a membership card" intro="Scan the QR code on a card, or enter the membership number printed on it (for example SN27-BI-7K3QX9), to confirm it was issued by the campaign." />
      <section className="container-x max-w-3xl py-12 sm:py-16">
        <form onSubmit={submit} className="card flex flex-col gap-3 p-4 sm:flex-row sm:p-5">
          <label htmlFor="v-id" className="sr-only">Membership number</label>
          <input id="v-id" className="input font-mono uppercase" placeholder="SN27-XX-XXXXXX" value={value} onChange={(e) => setValue(e.target.value)} autoCapitalize="characters" />
          <button type="submit" className="btn btn-navy shrink-0"><Search className="h-4 w-4" /> Verify</button>
        </form>
      </section>
    </div>
  )
}
