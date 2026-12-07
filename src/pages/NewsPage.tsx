import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Clock } from 'lucide-react'
import { NEWS } from '../data/content'
import { fetchNews } from '../services/api'
import { useContent } from '../lib/useContent'
import { useTitle } from '../lib/useTitle'
import { formatDate } from '../lib/date'
import { PageHero } from '../components/ui'
import { EmptyState } from '../components/states'
import { NewsCover } from './HomePage'

export default function NewsPage() {
  useTitle('News')
  const news = useContent('news', fetchNews, NEWS)
  const [category, setCategory] = useState('')
  const categories = [...new Set(news.map((n) => n.category))]
  const list = category ? news.filter((n) => n.category === category) : news
  const [lead, ...rest] = list

  return (
    <div>
      <PageHero chip="Newsroom" title="News & updates" intro="Press releases, campaign trail stories and announcements from the Shinkafan Nupe 2027 media office." />

      <section className="container-x py-12 sm:py-16">
        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {['', ...categories].map((c) => (
              <button
                key={c || 'all'}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-colors ${category === c ? 'bg-navy text-white ring-navy' : 'bg-white text-muted ring-line hover:text-navy'}`}
              >
                {c || 'All news'}
              </button>
            ))}
          </div>
        )}

        {!lead ? (
          <div className="mt-10"><EmptyState title="No stories yet">Check back soon for updates from the campaign.</EmptyState></div>
        ) : (
          <>
            <Link to={`/news/${lead.slug}`} className="card card-hover group mt-10 grid overflow-hidden lg:grid-cols-2">
              <NewsCover image={lead.image} title={lead.title} className="aspect-[16/10] lg:aspect-auto lg:h-full" />
              <div className="flex flex-col justify-center p-7 sm:p-10">
                <p className="text-xs font-bold tracking-[0.14em] text-blue uppercase">{lead.category} · {formatDate(lead.date)}</p>
                <h2 className="display mt-4 text-3xl text-navy group-hover:text-blue sm:text-4xl">{lead.title}</h2>
                <p className="mt-4 leading-relaxed text-muted">{lead.excerpt}</p>
                <span className="mt-6 flex items-center gap-4 text-sm">
                  <span className="link-arrow">Read story <ArrowUpRight className="h-4 w-4" /></span>
                  <span className="flex items-center gap-1 text-muted"><Clock className="h-4 w-4" /> {lead.readTime}</span>
                </span>
              </div>
            </Link>

            {rest.length > 0 && (
              <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((n, i) => (
                  <li key={n.slug}>
                    <Link to={`/news/${n.slug}`} className="card card-hover group flex h-full flex-col overflow-hidden">
                      <NewsCover image={n.image} title={n.title} index={i + 1} />
                      <div className="flex flex-1 flex-col p-6">
                        <p className="text-xs font-bold tracking-[0.14em] text-blue uppercase">{n.category} · {formatDate(n.date)}</p>
                        <h3 className="mt-3 text-lg leading-snug font-bold text-navy group-hover:text-blue">{n.title}</h3>
                        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{n.excerpt}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>
    </div>
  )
}
