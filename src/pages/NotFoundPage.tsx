import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useTitle } from '../lib/useTitle'

export default function NotFoundPage() {
  useTitle('Page not found')
  return (
    <section className="bg-hero relative overflow-hidden text-white">
      <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="container-x relative flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
        <p className="display text-[7rem] leading-none text-white/15 sm:text-[10rem]">404</p>
        <h1 className="display -mt-6 text-4xl sm:text-5xl">This page took a different road.</h1>
        <p className="mt-4 max-w-md text-white/75">The page you're looking for doesn't exist or has moved.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/" className="btn btn-red"><ArrowLeft className="h-4 w-4" /> Back to home</Link>
          <Link to="/join" className="btn btn-glass">Join the movement</Link>
        </div>
      </div>
    </section>
  )
}
