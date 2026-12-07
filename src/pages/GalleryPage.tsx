import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ImagePlus, Images, X } from 'lucide-react'
import { fetchGallery } from '../services/api'
import { useApiData } from '../lib/useApiData'
import { useTitle } from '../lib/useTitle'
import { formatDate } from '../lib/date'
import { PageHero } from '../components/ui'
import { EmptyState, ErrorState, LoadingGrid } from '../components/states'

export default function GalleryPage() {
  useTitle('Gallery')
  const { data, error, loading, retry } = useApiData('gallery', fetchGallery)
  const [category, setCategory] = useState('')
  const [open, setOpen] = useState<number | null>(null)

  const photos = (data ?? []).filter((p) => !category || p.category === category)
  const categories = [...new Set((data ?? []).map((p) => p.category))]
  const current = open !== null ? photos[open] : null

  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen((i) => (i === null ? i : (i + 1) % photos.length))
      if (e.key === 'ArrowLeft') setOpen((i) => (i === null ? i : (i - 1 + photos.length) % photos.length))
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, photos.length])

  return (
    <div>
      <PageHero chip="Gallery" title="The movement in pictures" intro="Rallies, town halls and grassroots meetings across Niger State — including pictures shared by supporters." />

      <section className="container-x py-12 sm:py-16">
        {categories.length > 1 && (
          <div className="mb-8 flex flex-wrap gap-2">
            {['', ...categories].map((c) => (
              <button
                key={c || 'all'}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-colors ${category === c ? 'bg-navy text-white ring-navy' : 'bg-white text-muted ring-line hover:text-navy'}`}
              >
                {c || 'All'}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <LoadingGrid />
        ) : error ? (
          <ErrorState error={error} onRetry={retry} title="Could not load the gallery" />
        ) : photos.length === 0 ? (
          <EmptyState
            icon={<Images className="h-8 w-8" />}
            title="Pictures coming soon"
            action={<Link to="/dashboard" className="btn btn-blue"><ImagePlus className="h-4 w-4" /> Share your pictures</Link>}
          >
            Been to a Shinkafan Nupe event? Supporters can share their pictures from their dashboard for the gallery.
          </EmptyState>
        ) : (
          <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>li]:mb-5">
            {photos.map((p, i) => (
              <li key={p.id} className="break-inside-avoid">
                <button type="button" onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-[1.5rem] text-left shadow-[var(--shadow-soft)]">
                  <img src={p.image} alt={p.title} loading="lazy" className="w-full transition-transform duration-500 group-hover:scale-[1.04]" />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-3/90 to-transparent p-5 pt-14 text-white">
                    <span className="block text-xs font-bold tracking-[0.14em] text-white/70 uppercase">{p.category} · {p.lga}</span>
                    <span className="mt-1 block font-bold">{p.title}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {current && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-navy-3/95 backdrop-blur" role="dialog" aria-modal="true" aria-label={current.title}>
          <div className="flex items-center justify-between p-4 text-white">
            <p className="text-sm text-white/70">{(open ?? 0) + 1} / {photos.length}</p>
            <button type="button" onClick={() => setOpen(null)} className="grid h-11 w-11 place-items-center rounded-full bg-white/10" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4">
            <img src={current.image} alt={current.title} className="max-h-full max-w-full rounded-2xl object-contain" />
            {photos.length > 1 && (
              <>
                <button type="button" onClick={() => setOpen(((open ?? 0) - 1 + photos.length) % photos.length)} className="absolute left-3 grid h-12 w-12 place-items-center rounded-full bg-white/15 text-white" aria-label="Previous">
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button type="button" onClick={() => setOpen(((open ?? 0) + 1) % photos.length)} className="absolute right-3 grid h-12 w-12 place-items-center rounded-full bg-white/15 text-white" aria-label="Next">
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
          <div className="p-5 text-center text-white">
            <p className="font-bold">{current.title}</p>
            <p className="mt-1 text-sm text-white/65">{current.caption || `${current.lga} · ${formatDate(current.date)}`}</p>
          </div>
        </div>
      )}
    </div>
  )
}
