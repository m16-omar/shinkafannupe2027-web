import { useState, type FormEvent } from 'react'
import { products, site } from '../data/content'
import SectionHeading from './SectionHeading'

type FormState = 'idle' | 'sent'

export default function Contact() {
  const [state, setState] = useState<FormState>('idle')

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    // TODO: send to shinkafannupe2027-api once the endpoint exists.
    const data = Object.fromEntries(new FormData(e.currentTarget))
    console.info('Order enquiry', data)
    setState('sent')
    e.currentTarget.reset()
  }

  const inputClass =
    'w-full rounded-xl border border-paddy-200 bg-white px-4 py-3 text-paddy-900 outline-none transition focus:border-paddy-500 focus:ring-2 focus:ring-paddy-200'

  return (
    <section id="contact" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 md:grid-cols-5">
        <div className="md:col-span-2">
          <SectionHeading
            eyebrow="Get in touch"
            title="Order or become a distributor"
            description="Tell us what you need and our team will get back to you within one business day."
          />
          <ul className="mt-8 space-y-4 text-paddy-800">
            <li>
              <span className="block text-sm text-paddy-800/60">Phone</span>
              <a href={`tel:${site.contact.phone.replace(/\s/g, '')}`} className="font-semibold hover:text-harvest-500">
                {site.contact.phone}
              </a>
            </li>
            <li>
              <span className="block text-sm text-paddy-800/60">Email</span>
              <a href={`mailto:${site.contact.email}`} className="font-semibold hover:text-harvest-500">
                {site.contact.email}
              </a>
            </li>
            <li>
              <span className="block text-sm text-paddy-800/60">Address</span>
              <span className="font-semibold">{site.contact.address}</span>
            </li>
          </ul>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-paddy-100 sm:p-8 md:col-span-3"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Full name</span>
              <input name="name" required className={inputClass} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Phone</span>
              <input name="phone" type="tel" required className={inputClass} />
            </label>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Email</span>
            <input name="email" type="email" className={inputClass} />
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Product</span>
              <select name="product" className={inputClass}>
                {products.map((p) => (
                  <option key={p.name}>{p.name}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">I am a…</span>
              <select name="type" className={inputClass}>
                <option>Household</option>
                <option>Retailer</option>
                <option>Distributor</option>
              </select>
            </label>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Message</span>
            <textarea name="message" rows={4} className={inputClass} />
          </label>
          <button
            type="submit"
            className="w-full rounded-full bg-paddy-700 px-6 py-3.5 font-semibold text-husk transition-colors hover:bg-paddy-800"
          >
            Send enquiry
          </button>
          {state === 'sent' && (
            <p role="status" className="rounded-xl bg-paddy-50 px-4 py-3 text-center text-paddy-700">
              Thank you! We'll be in touch shortly.
            </p>
          )}
        </form>
      </div>
    </section>
  )
}
