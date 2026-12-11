import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChatBubbleLeftRightIcon, CheckIcon } from '@heroicons/react/24/outline'
import { whatsappDigits } from './Sections'
import { pictureIcon } from '../../utils/pictureIcons'
import { formatMoney } from '../../utils/money'

// Homepage sections for service businesses (installers, cleaners, repairers).
// The Services template (storefront/packs/services) puts them together, and
// any template can add them in the builder. Like the other sections they only
// read their own `data`, checked on the server, and render it as text.

const naira = (n) => formatMoney(n)
const filled = (items, ...keys) => (Array.isArray(items) ? items.filter((it) => it && keys.some((k) => it[k])) : [])
const wrap = 'mx-auto max-w-7xl px-5 sm:px-8 lg:px-10'
const eyebrowClass = 'text-sm font-bold text-blue-600'
const titleClass = 'font-poppins text-3xl font-extrabold leading-[1.08] tracking-tight text-gray-900 sm:text-5xl'

// A soft tile with a drawing, for a service or photo that has no picture yet
function EmptyPhoto({ label, className = '' }) {
  return (
    <div className={`flex items-center justify-center bg-blue-50 ${className}`} aria-hidden="true">
      <span className="text-5xl opacity-80">{pictureIcon(label)}</span>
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
      <div className={`${wrap} grid grid-cols-2 ${HIGHLIGHT_COLS[Math.min(items.length, 4)]}`}>
        {items.map((it, i) => (
          <div key={i} className="border-white/10 py-6 pr-4 lg:border-l lg:px-6 lg:py-8 lg:first:border-l-0 lg:first:pl-0">
            <p className="font-bold">{it.name}</p>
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
    <section id="services" className={`${wrap} scroll-mt-24 py-20 sm:py-32`}>
      <div className="grid items-end gap-6 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className={eyebrowClass}>What we do</p>
          {data.title && <h2 className={`mt-3 ${titleClass}`}>{data.title}</h2>}
        </div>
        {data.text && <p className="text-lg leading-relaxed text-gray-500">{data.text}</p>}
      </div>
      <div className={`mt-14 grid gap-x-7 gap-y-12 sm:mt-18 sm:grid-cols-2 ${cols}`}>
        {items.map((it, i) => (
          <div key={i}>
            {it.image ? (
              <img src={it.image} alt={it.name || ''} loading="lazy" className="aspect-square w-full rounded-xl object-cover" />
            ) : (
              <EmptyPhoto label={it.name} className="aspect-square w-full rounded-xl" />
            )}
            <p className="mt-5 text-xs font-bold text-gray-400">{String(i + 1).padStart(2, '0')}</p>
            {it.name && <h3 className="mt-1.5 font-poppins text-xl font-bold tracking-tight text-gray-900">{it.name}</h3>}
            {it.text && <p className="mt-2 leading-relaxed text-gray-500">{it.text}</p>}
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
    <section className={`${wrap} py-20 sm:py-28`}>
      <p className={eyebrowClass}>How it works</p>
      {data.title && <h2 className={`mt-3 max-w-3xl ${titleClass}`}>{data.title}</h2>}
      <ol className={`mt-14 grid gap-6 sm:grid-cols-2 ${items.length % 3 === 0 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
        {items.map((it, i) => (
          <li key={i} className="rounded-xl border border-gray-200 p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 font-extrabold text-blue-600">{i + 1}</span>
            <h3 className="mt-5 text-lg font-bold text-gray-900">{it.name}</h3>
            {it.text && <p className="mt-2 leading-relaxed text-gray-500">{it.text}</p>}
          </li>
        ))}
      </ol>
    </section>
  )
}

// A row of photos of the work. Small photos stay sharp: six across on a computer.
export function GallerySection({ data }) {
  const items = filled(data.items, 'image', 'caption')
  if (!items.length) return null
  const cols = items.length >= 6 ? 'lg:grid-cols-6' : items.length === 4 || items.length === 8 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
  return (
    <section id="work" className={`${wrap} scroll-mt-24 pb-20 pt-4 sm:pb-32`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        {data.title && <h2 className="font-poppins text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">{data.title}</h2>}
        <a href="#quote" className="text-sm font-bold text-blue-600 hover:underline">
          Ask about any of these →
        </a>
      </div>
      <div className={`mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 ${cols}`}>
        {items.map((it, i) => (
          <figure key={i} className="group relative overflow-hidden rounded-lg">
            {it.image ? (
              <img src={it.image} alt={it.caption || ''} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            ) : (
              <EmptyPhoto label={it.caption} className="aspect-[4/3] w-full" />
            )}
            {it.caption && (
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-2 pt-8 text-xs font-semibold text-white">{it.caption}</figcaption>
            )}
          </figure>
        ))}
      </div>
    </section>
  )
}

// Lines of a package's description: one per line, or the whole text
const descriptionLines = (text) =>
  String(text || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)

function PackageCard({ product: p, featured, number }) {
  const onSale = p.onSale && p.oldPrice > p.price
  const lines = descriptionLines(p.description)
  const request = number.length >= 8 ? `https://wa.me/${number}?text=${encodeURIComponent(`Hello, I'm interested in the ${p.name} (${naira(p.price)}).`)}` : ''
  const dark = featured
  return (
    <article className={`flex flex-col rounded-2xl p-8 sm:p-10 ${dark ? 'bg-gray-900 text-white' : 'border border-gray-200 bg-white text-gray-900'}`}>
      {featured && (
        <span className="mb-4 self-start rounded-full bg-blue-600 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white">Most popular</span>
      )}
      <h3 className=" font-poppins text-2xl font-extrabold tracking-tight">
        <Link to={`/product/${p._id}`}>{p.name}</Link>
      </h3>
      {onSale && <p className={`mt-7 text-base line-through ${dark ? 'text-white/45' : 'text-gray-400'}`}>{naira(p.oldPrice)}</p>}
      <p className={`${onSale ? 'mt-0.5' : 'mt-7'} text-4xl font-extrabold tracking-tight sm:text-[2.75rem]`}>{naira(p.price)}</p>
      {lines.length > 1 ? (
        <ul className={`mt-7 space-y-3.5 border-t pt-7 ${dark ? 'border-white/10 text-white/85' : 'border-gray-200 text-gray-700'}`}>
          {lines.map((line, i) => (
            <li key={i} className="flex gap-3">
              <CheckIcon className={`mt-0.5 h-5 w-5 shrink-0 ${dark ? 'text-blue-100' : 'text-blue-600'}`} />
              {line}
            </li>
          ))}
        </ul>
      ) : (
        lines[0] && <p className={`mt-7 border-t pt-7 leading-relaxed ${dark ? 'border-white/10 text-white/80' : 'border-gray-200 text-gray-600'}`}>{lines[0]}</p>
      )}
      <div className="mt-auto pt-9">
        {request ? (
          <a
            href={request}
            target="_blank"
            rel="noopener noreferrer"
            className={`block rounded-lg px-4 py-4 text-center font-bold ${dark ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border-2 border-gray-900 text-gray-900 hover:bg-gray-50'}`}
          >
            Request this package
          </a>
        ) : null}
        <Link to={`/product/${p._id}`} className={`mt-3 block text-center text-sm font-semibold ${dark ? 'text-white/70 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>
          {request ? 'View details' : 'View and order →'}
        </Link>
      </div>
    </article>
  )
}

// Packages: products shown as big priced cards with a request button. The
// best seller is the dark "Most popular" card. With two packages, the first
// one's photo fills the left column (like a brochure).
export function PackagesSection({ data, products, whatsappNumber }) {
  const list = (products || []).slice(0, data.count || 3)
  if (!list.length) return null
  const number = whatsappDigits(whatsappNumber)
  const featuredId = (list.find((p) => p.bestSeller) || (list.length > 1 ? list[list.length - 1] : {}))._id
  const photo = list.length === 2 ? list[0].image : ''
  const cols = photo || list.length >= 3 ? 'lg:grid-cols-3' : list.length === 2 ? 'lg:grid-cols-2 lg:max-w-4xl' : 'lg:max-w-xl'
  return (
    <section id="packages" className="scroll-mt-24 bg-gray-50">
      <div className={`${wrap} py-20 sm:py-32`}>
        <div className="mx-auto max-w-2xl text-center">
          <p className={eyebrowClass}>Packages</p>
          {data.title && <h2 className={`mt-3 ${titleClass}`}>{data.title}</h2>}
          {data.subtitle && <p className="mt-4 text-lg leading-relaxed text-gray-500">{data.subtitle}</p>}
        </div>
        <div className={`mx-auto mt-14 grid gap-6 sm:grid-cols-2 ${cols}`}>
          {photo && (
            <div className="overflow-hidden rounded-2xl bg-white max-sm:aspect-[4/3] sm:col-span-2 lg:col-span-1">
              <img src={photo} alt="" loading="lazy" className="h-full w-full object-cover" />
            </div>
          )}
          {list.map((p) => (
            <PackageCard key={p._id} product={p} featured={p._id === featuredId} number={number} />
          ))}
        </div>
      </div>
    </section>
  )
}

const inputClass = 'w-full rounded-lg border border-gray-300 bg-white px-4 py-3.5 text-gray-900 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600'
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
    <section id="quote" className="scroll-mt-20 bg-gray-900 text-white">
      <div className={`${wrap} grid gap-14 py-20 sm:py-32 lg:grid-cols-[1fr_1.1fr] lg:gap-20`}>
        <div>
          <p className="text-sm font-bold text-blue-100">Get a quote</p>
          {data.heading && <h2 className="mt-3 font-poppins text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">{data.heading}</h2>}
          {data.text && <p className="mt-5 text-lg leading-relaxed text-white/75">{data.text}</p>}
          <div className="mt-12 space-y-6">
            {contactPhone && (
              <div>
                <p className="text-sm font-semibold text-white/50">Call us</p>
                <a href={`tel:${contactPhone.replace(/\s/g, '')}`} className="mt-1 block text-2xl font-bold hover:text-blue-100">
                  {contactPhone}
                </a>
              </div>
            )}
            {place && (
              <div>
                <p className="text-sm font-semibold text-white/50">Visit us</p>
                <p className="mt-1 max-w-md text-lg leading-relaxed">{place}</p>
              </div>
            )}
            {hasWhatsApp && (
              <a href={`https://wa.me/${number}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 rounded-lg bg-green-600 px-6 py-3.5 font-bold text-white hover:bg-green-700">
                <ChatBubbleLeftRightIcon className="h-5 w-5" /> Chat on WhatsApp
              </a>
            )}
          </div>
        </div>
        {hasWhatsApp && (
          <form onSubmit={send} className="space-y-5 rounded-2xl bg-white p-7 text-gray-900 sm:p-11">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Full name
                <input className={`${inputClass} mt-2`} value={form.name} onChange={set('name')} maxLength={80} required autoComplete="name" />
              </label>
              <label className="block text-sm font-semibold">
                Phone number
                <input className={`${inputClass} mt-2`} value={form.phone} onChange={set('phone')} maxLength={30} required type="tel" autoComplete="tel" />
              </label>
            </div>
            <label className="block text-sm font-semibold">
              Where is the property?
              <input className={`${inputClass} mt-2`} value={form.place} onChange={set('place')} maxLength={120} placeholder="Area or address" />
            </label>
            {options.length > 0 && (
              <label className="block text-sm font-semibold">
                What do you need?
                <select className={`${inputClass} mt-2`} value={form.need} onChange={set('need')}>
                  {options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
            )}
            <label className="block text-sm font-semibold">
              Anything else?
              <textarea className={`${inputClass} mt-2`} rows={3} value={form.note} onChange={set('note')} maxLength={600} />
            </label>
            <button type="submit" className="w-full rounded-lg bg-blue-600 px-4 py-4 font-bold text-white hover:bg-blue-700">
              {data.buttonLabel || 'Send on WhatsApp'}
            </button>
            <p className="text-center text-xs text-gray-500">Opens WhatsApp with your details filled in.</p>
          </form>
        )}
      </div>
    </section>
  )
}
