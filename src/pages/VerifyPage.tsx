import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BadgeCheck, Search, ShieldAlert } from 'lucide-react'
import { ApiError, verifyCard } from '../services/api'
import { useApiData } from '../lib/useApiData'
import { useTitle } from '../lib/useTitle'
import { formatDate } from '../lib/date'
import { PageHero } from '../components/ui'
import { errorText } from '../components/states'

export default function VerifyPage() {
  useTitle('Verify a supporter card')
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [value, setValue] = useState(id)
  const result = useApiData(id ? `verify:${id}` : null, () => verifyCard(id))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const clean = value.trim().toUpperCase().replace(/\s+/g, '')
    if (clean) navigate(`/verify/${clean}`)
  }

  const notFound = result.error instanceof ApiError && result.error.status === 404

  return (
    <div>
      <PageHero chip="Verify" title="Check a supporter card" intro="Enter the membership number printed on a card (for example SN27-BI-7K3QX9) to confirm it was issued by the campaign." />
      <section className="container-x max-w-3xl py-12 sm:py-16">
        <form onSubmit={submit} className="card flex flex-col gap-3 p-4 sm:flex-row sm:p-5">
          <label htmlFor="v-id" className="sr-only">Membership number</label>
          <input id="v-id" className="input font-mono uppercase" placeholder="SN27-XX-XXXXXX" value={value} onChange={(e) => setValue(e.target.value)} autoCapitalize="characters" />
          <button type="submit" className="btn btn-navy shrink-0"><Search className="h-4 w-4" /> Verify</button>
        </form>

        <div className="mt-8" aria-live="polite">
          {result.loading && <p className="text-center text-muted">Checking…</p>}
          {result.data && (
            <div className="card reveal flex flex-col items-center gap-4 p-8 text-center sm:flex-row sm:text-left">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-blue text-white"><BadgeCheck className="h-8 w-8" /></span>
              <div>
                <p className="text-sm font-bold tracking-[0.14em] text-blue uppercase">{result.data.verified ? 'Genuine card' : 'Card on record'}</p>
                <p className="display mt-1 text-3xl text-navy">{result.data.data.full_name}</p>
                <p className="mt-1 text-muted">{result.data.data.lga} · {result.data.data.senatorial_district_label} · member since {formatDate(result.data.data.created_at)}</p>
                <p className="mt-2 font-mono text-sm font-bold text-navy">{result.data.data.membership_id}</p>
              </div>
            </div>
          )}
          {result.error ? (
            <div className="card reveal flex flex-col items-center gap-4 p-8 text-center sm:flex-row sm:text-left" role="alert">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-red/10 text-red"><ShieldAlert className="h-8 w-8" /></span>
              <div>
                <p className="display text-2xl text-navy">{notFound ? 'No card with this number' : 'Could not check right now'}</p>
                <p className="mt-1 text-muted">{notFound ? 'Check the number and try again. Cards not issued through this website will not appear.' : errorText(result.error)}</p>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  )
}
