import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Clock, MessageCircle } from 'lucide-react'
import { NEWS } from '../data/content'
import { ApiError, fetchArticle } from '../services/api'
import { useApiData } from '../lib/useApiData'
import { useTitle } from '../lib/useTitle'
import { formatDate } from '../lib/date'
import { SITE, whatsappShare } from '../config'
import { ErrorState } from '../components/states'
import NotFoundPage from './NotFoundPage'

export default function NewsDetailPage() {
  const { slug = '' } = useParams()
  // The API copy first; the built-in copy if the server can't be reached.
  const load = useCallback(async () => {
    try {
      return await fetchArticle(slug)
    } catch (err) {
      const local = NEWS.find((n) => n.slug === slug)
      if (local && !(err instanceof ApiError && err.status === 404)) return local
      throw err
    }
  }, [slug])
  const { data: article, error, loading, retry } = useApiData(`article:${slug}`, load)
  useTitle(article?.title ?? 'News')

  if (error instanceof ApiError && error.status === 404) return <NotFoundPage />

  return (
    <article>
      <header className="bg-hero relative overflow-hidden text-white">
        <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="container-x relative max-w-4xl pt-10 pb-14 sm:pt-14 sm:pb-20">
          <Link to="/news" className="inline-flex items-center gap-2 text-sm font-semibold text-white/75 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> All news
          </Link>
          {loading ? (
            <div className="mt-8 space-y-4" aria-busy="true">
              <div className="h-4 w-40 animate-pulse rounded-full bg-white/15" />
              <div className="h-12 w-full animate-pulse rounded-2xl bg-white/15" />
              <div className="h-12 w-2/3 animate-pulse rounded-2xl bg-white/15" />
            </div>
          ) : article ? (
            <>
              <p className="mt-8 text-xs font-bold tracking-[0.16em] text-[#7cc0ff] uppercase">{article.category}</p>
              <h1 className="display reveal mt-4 text-[2.3rem] sm:text-6xl">{article.title}</h1>
              <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/70">
                <span>{article.author}</span>
                <span>{formatDate(article.date, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {article.readTime}</span>
              </p>
            </>
          ) : null}
        </div>
      </header>

      <div className="container-x max-w-4xl py-12 sm:py-16">
        {error ? (
          <ErrorState error={error} onRetry={retry} title="Could not load this story" />
        ) : article ? (
          <>
            {article.image && <img src={article.image} alt="" className="-mt-24 mb-10 w-full rounded-[2rem] shadow-[var(--shadow-lift)] sm:-mt-28" />}
            <p className="display text-2xl leading-snug text-navy">{article.excerpt}</p>
            <div className="prose-sn mt-8">
              {article.content.split(/\n\s*\n/).map((para, i) => <p key={i}>{para}</p>)}
            </div>
            <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-[1.75rem] bg-white p-6 ring-1 ring-line sm:flex-row sm:items-center">
              <p className="font-bold text-navy">Share this story</p>
              <a href={whatsappShare(`${article.title} — ${SITE.url}/news/${article.slug}`)} target="_blank" rel="noreferrer" className="btn btn-blue btn-sm">
                <MessageCircle className="h-4 w-4" /> Share on WhatsApp
              </a>
            </div>
          </>
        ) : null}
      </div>
    </article>
  )
}
