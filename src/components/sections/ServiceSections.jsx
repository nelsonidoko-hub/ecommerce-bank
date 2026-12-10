import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChatBubbleLeftRightIcon, PhoneIcon } from '@heroicons/react/24/outline'
import { whatsappDigits } from './Sections'
import { pictureIcon } from '../../utils/pictureIcons'

// Homepage sections for service businesses (installers, cleaners, repairers).
// The Services template (storefront/packs/services) puts them together, and
// any template can add them in the builder. Like the other sections they only
// read their own `data`, checked on the server, and render it as text.

const naira = (n) => `₦${Number(n || 0).toLocaleString('en-NG')}`
const filled = (items, ...keys) => (Array.isArray(items) ? items.filter((it) => it && keys.some((k) => it[k])) : [])

// A soft tile with a drawing, for a service or photo that has no picture yet
function EmptyPhoto({ label, className = '' }) {
  return (
    <div className={`flex items-center justify-center bg-blue-50 ${className}`} aria-hidden="true">
      <span className="text-5xl opacity-80">{pictureIcon(label)}</span>
    </div>
  )
}

function Heading({ eyebrow, title, text, center = false, dark = false }) {
  if (!title && !text) return null
  return (
    <div className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {eyebrow && <p className={`text-sm font-semibold ${dark ? 'text-blue-100' : 'text-blue-600'}`}>{eyebrow}</p>}
      {title && <h2 className={`mt-2 font-poppins text-3xl font-bold tracking-tight sm:text-4xl ${dark ? 'text-white' : 'text-gray-900'}`}>{title}</h2>}
      {text && <p className={`mt-4 text-lg leading-relaxed ${dark ? 'text-white/75' : 'text-gray-600'}`}>{text}</p>}
    </div>
  )
}

// A dark strip of short promises, right under the banner
const HIGHLIGHT_COLS = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' }
export function HighlightsSection({ data }) {
  const items = filled(data.items, 'name')
  if (!items.length) return null
  return (
    <section className="bg-gray-900 text-white">
      <div className={`mx-auto grid max-w-7xl grid-cols-2 px-4 sm:px-6 ${HIGHLIGHT_COLS[Math.min(items.length, 4)]} lg:px-8`}>
        {items.map((it, i) => (
          <div key={i} className="border-white/10 py-6 pr-4 lg:border-l lg:px-6 lg:first:border-l-0 lg:first:pl-0">
            <p className="font-semibold">{it.name}</p>
            {it.text && <p className="mt-1 text-sm text-white/60">{it.text}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}

export function ServicesSection({ data }) {
  const items = filled(data.items, 'name', 'image')
  if (!items.length && !data.title) return null
  const cols = items.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
  return (
    <section id="services" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <Heading eyebrow="What we do" title={data.title} text={data.text} />
      <div className={`mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 ${cols}`}>
        {items.map((it, i) => (
          <div key={i}>
            {it.image ? (
              <img src={it.image} alt={it.name || ''} loading="lazy" className="aspect-square w-full rounded-lg object-cover" />
            ) : (
              <EmptyPhoto label={it.name} className="aspect-square w-full rounded-lg" />
            )}
            <p className="mt-5 text-xs font-bold text-gray-400">{String(i + 1).padStart(2, '0')}</p>
            {it.name && <h3 className="mt-1 font-poppins text-xl font-semibold text-gray-900">{it.name}</h3>}
            {it.text && <p className="mt-2 leading-relaxed text-gray-600">{it.text}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}

export function StepsSection({ data }) {
  const items = filled(data.items, 'name')
  if (!items.length) return null
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <Heading eyebrow="How it works" title={data.title} />
      <ol className={`mt-12 grid gap-6 sm:grid-cols-2 ${items.length % 3 === 0 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
        {items.map((it, i) => (
          <li key={i} className="rounded-lg border border-gray-200 p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-50 font-bold text-blue-600">{i + 1}</span>
            <h3 className="mt-5 text-lg font-semibold text-gray-900">{it.name}</h3>
            {it.text && <p className="mt-2 leading-relaxed text-gray-600">{it.text}</p>}
          </li>
        ))}
      </ol>
    </section>
  )
}

export function GallerySection({ data }) {
  const items = filled(data.items, 'image', 'caption')
  if (!items.length) return null
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <Heading title={data.title} />
      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {items.map((it, i) => (
          <figure key={i} className="group relative overflow-hidden rounded-lg">
            {it.image ? (
              <img src={it.image} alt={it.caption || ''} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            ) : (
              <EmptyPhoto label={it.caption} className="aspect-[4/3] w-full" />
            )}
            {it.caption && (
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-3 pt-10 text-sm font-medium text-white">{it.caption}</figcaption>
            )}
          </figure>
        ))}
      </div>
    </section>
  )
}

// Packages: products shown as big priced cards with a request button.
// Used by the Services homepage for its product rows.
export function PackagesSection({ data, products, whatsappNumber }) {
  const list = (products || []).slice(0, data.count || 3)
  if (!list.length) return null
  const number = whatsappDigits(whatsappNumber)
  const cols = list.length === 1 ? 'lg:grid-cols-1 lg:max-w-xl' : list.length === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'
  return (
    <section id="packages" className="bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <Heading title={data.title} text={data.subtitle} center />
        <div className={`mx-auto mt-12 grid gap-6 sm:grid-cols-2 ${cols}`}>
          {list.map((p) => {
            const onSale = p.onSale && p.oldPrice > p.price
            const request = number.length >= 8 ? `https://wa.me/${number}?text=${encodeURIComponent(`Hello, I'm interested in the ${p.name} (${naira(p.price)}).`)}` : ''
            return (
              <article key={p._id} className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white">
                <Link to={`/product/${p._id}`} className="block">
                  <img src={p.image} alt={p.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-poppins text-xl font-bold text-gray-900">
                      <Link to={`/product/${p._id}`}>{p.name}</Link>
                    </h3>
                    {p.bestSeller && <span className="shrink-0 rounded-full bg-blue-600 px-2.5 py-1 text-xs font-bold text-white">Popular</span>}
                  </div>
                  {onSale && <p className="mt-4 text-sm text-gray-400 line-through">{naira(p.oldPrice)}</p>}
                  <p className={`${onSale ? 'mt-0.5' : 'mt-4'} text-3xl font-bold tracking-tight text-gray-900`}>{naira(p.price)}</p>
                  {p.description && <p className="mt-4 border-t border-gray-100 pt-4 leading-relaxed text-gray-600">{p.description}</p>}
                  <div className="mt-auto flex flex-col gap-2 pt-6">
                    {request ? (
                      <a href={request} target="_blank" rel="noopener noreferrer" className="rounded-md bg-blue-600 px-4 py-3 text-center font-semibold text-white hover:bg-blue-700">
                        Request this package
                      </a>
                    ) : null}
                    <Link
                      to={`/product/${p._id}`}
                      className={
                        request
                          ? 'rounded-md border border-gray-300 px-4 py-3 text-center font-semibold text-gray-900 hover:bg-gray-50'
                          : 'rounded-md bg-blue-600 px-4 py-3 text-center font-semibold text-white hover:bg-blue-700'
                      }
                    >
                      {request ? 'View details' : 'View and order'}
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

const inputClass = 'w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600'
export const quoteOptions = (raw) =>
  String(raw || '')
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 20)

// The quote form. Nothing is sent to our server: it opens WhatsApp with the
// visitor's details typed in, so the merchant gets the request on their phone.
export function QuoteSection({ data, whatsappNumber, contactPhone, address, isPreview }) {
  const number = whatsappDigits(whatsappNumber)
  const options = quoteOptions(data.options)
  const [form, setForm] = useState({ name: '', phone: '', place: '', need: options[0] || '', note: '' })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const hasWhatsApp = number.length >= 8
  const a = address && typeof address === 'object' ? address : {}
  const place = [a.line1, [a.city, a.state].filter(Boolean).join(', ')].filter(Boolean).join(', ')

  if (!hasWhatsApp && !contactPhone) {
    return isPreview ? (
      <p className="mx-6 my-16 rounded-md border border-dashed border-gray-300 p-4 text-center text-sm text-gray-500">
        Add your WhatsApp number (or a phone number) in Settings to show the quote form.
      </p>
    ) : null
  }

  function send(e) {
    e.preventDefault()
    const lines = [
      'Hello, I would like a quote.',
      form.name && `Name: ${form.name}`,
      form.phone && `Phone: ${form.phone}`,
      form.place && `Location: ${form.place}`,
      form.need && `I need: ${form.need}`,
      form.note && `Details: ${form.note}`,
    ].filter(Boolean)
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <section id="quote" className="bg-gray-900 text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:gap-20 lg:px-8">
        <div>
          <Heading eyebrow="Get a quote" title={data.heading} text={data.text} dark />
          <div className="mt-10 space-y-5">
            {contactPhone && (
              <a href={`tel:${contactPhone.replace(/\s/g, '')}`} className="flex items-center gap-3 text-xl font-semibold hover:text-blue-100">
                <PhoneIcon className="h-6 w-6 text-blue-100" />
                {contactPhone}
              </a>
            )}
            {place && <p className="max-w-md leading-relaxed text-white/70">{place}</p>}
            {hasWhatsApp && (
              <a href={`https://wa.me/${number}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700">
                <ChatBubbleLeftRightIcon className="h-5 w-5" /> Chat on WhatsApp
              </a>
            )}
          </div>
        </div>
        {hasWhatsApp && (
          <form onSubmit={send} className="space-y-4 rounded-lg bg-white p-6 text-gray-900 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                Full name
                <input className={`${inputClass} mt-1.5`} value={form.name} onChange={set('name')} maxLength={80} required autoComplete="name" />
              </label>
              <label className="block text-sm font-medium">
                Phone number
                <input className={`${inputClass} mt-1.5`} value={form.phone} onChange={set('phone')} maxLength={30} required type="tel" autoComplete="tel" />
              </label>
            </div>
            <label className="block text-sm font-medium">
              Where is it?
              <input className={`${inputClass} mt-1.5`} value={form.place} onChange={set('place')} maxLength={120} placeholder="Area or address" />
            </label>
            {options.length > 0 && (
              <label className="block text-sm font-medium">
                What do you need?
                <select className={`${inputClass} mt-1.5`} value={form.need} onChange={set('need')}>
                  {options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
            )}
            <label className="block text-sm font-medium">
              Anything else?
              <textarea className={`${inputClass} mt-1.5`} rows={3} value={form.note} onChange={set('note')} maxLength={600} />
            </label>
            <button type="submit" className="w-full rounded-md bg-blue-600 px-4 py-3.5 font-semibold text-white hover:bg-blue-700">
              {data.buttonLabel || 'Send on WhatsApp'}
            </button>
            <p className="text-center text-xs text-gray-500">Opens WhatsApp with your details filled in.</p>
          </form>
        )}
      </div>
    </section>
  )
}
