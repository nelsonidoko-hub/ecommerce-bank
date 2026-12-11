import { Link } from 'react-router-dom'
import { HeartIcon, PhoneIcon, MapPinIcon, SparklesIcon } from '@heroicons/react/24/outline'
import { useSettings } from '../../../hooks/useSettings'
import { Photo, SmartLink, HeroMedia, NavBar, filled, lines, money, requestLink, useHeroSlide, useHashScroll, useQuote, sectionData, renderWith } from '../serviceKit'

// GENTLE: soft and friendly. Pastel tints of the brand colour, big rounded
// shapes, warm photos, reviews near the top and a reassuring tone. For
// clinics, salons, spas, tutors, nannies and care services.

const wrap = 'mx-auto max-w-6xl px-5 sm:px-8'
const h2 = 'font-poppins text-3xl font-semibold tracking-tight text-gray-900 sm:text-[2.75rem] sm:leading-[1.15]'
const pill = 'inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-medium text-blue-700 shadow-sm'

function Hero({ settings, slide, sections }) {
  const review = (sectionData(sections, 'testimonials')?.items || []).find((i) => i.quote)
  const heading = slide.heading || settings.storeName || 'Welcome'
  return (
    <section className="overflow-hidden bg-blue-50">
      <div className={`${wrap} grid items-center gap-14 py-16 sm:py-24 lg:grid-cols-2`}>
        <div className="text-center lg:text-left">
          <p className={pill}>
            <HeartIcon className="h-4 w-4" /> {[settings.storeName, settings.address?.city].filter(Boolean).join(' · ')}
          </p>
          <h1 className="mt-6 font-poppins text-4xl font-semibold leading-[1.1] tracking-tight text-gray-900 sm:text-6xl">{heading}</h1>
          {slide.text && <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-gray-600 lg:mx-0">{slide.text}</p>}
          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            {slide.buttonLabel && slide.buttonLink && (
              <SmartLink to={slide.buttonLink} className="rounded-full bg-blue-600 px-8 py-4 font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-700">
                {slide.buttonLabel}
              </SmartLink>
            )}
            {settings.contactPhone && (
              <a href={`tel:${settings.contactPhone.replace(/\s/g, '')}`} className="flex items-center gap-2 rounded-full px-6 py-4 font-semibold text-gray-800 hover:bg-white">
                <PhoneIcon className="h-5 w-5 text-blue-600" /> {settings.contactPhone}
              </a>
            )}
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <div className="aspect-square overflow-hidden rounded-[42%_58%_55%_45%/48%_42%_58%_52%] bg-blue-100 shadow-2xl shadow-blue-900/10">
            {slide.mediaUrl ? <HeroMedia slide={slide} /> : <Photo label={settings.storeName} className="h-full w-full" tile="bg-blue-100" />}
          </div>
          {review && (
            <figure className="absolute -bottom-6 -left-2 max-w-[17rem] rounded-3xl bg-white p-5 shadow-xl sm:-left-10">
              <p className="text-sm text-amber-500" aria-label="5 stars">
                ★★★★★
              </p>
              <blockquote className="mt-2 text-sm leading-relaxed text-gray-700">“{review.quote}”</blockquote>
              {review.name && <figcaption className="mt-2 text-xs font-semibold text-gray-900">{review.name}</figcaption>}
            </figure>
          )}
        </div>
      </div>
    </section>
  )
}

function Highlights({ data }) {
  const items = filled(data.items, 'name')
  if (!items.length) return null
  return (
    <section className={`${wrap} -mt-8 relative z-10 pb-6`}>
      <div className="grid grid-cols-2 gap-3 rounded-[2rem] bg-white p-4 shadow-lg shadow-blue-900/5 lg:grid-cols-4">
        {items.map((it, i) => (
          <div key={i} className="flex items-center gap-3 rounded-2xl p-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <SparklesIcon className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-gray-900">{it.name}</span>
              {it.text && <span className="block text-xs text-gray-500">{it.text}</span>}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}

function Services({ data }) {
  const items = filled(data.items, 'name', 'image')
  if (!items.length && !data.title) return null
  return (
    <section id="services" className="scroll-mt-24">
      <div className={`${wrap} py-20 sm:py-28`}>
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-medium text-blue-600">How we can help</p>
          {data.title && <h2 className={`mt-3 ${h2}`}>{data.title}</h2>}
          {data.text && <p className="mt-5 text-lg text-gray-600">{data.text}</p>}
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it, i) => (
            <article key={i} className={`rounded-[2rem] p-8 text-center ${['bg-blue-50', 'bg-amber-50', 'bg-emerald-50', 'bg-rose-50'][i % 4]}`}>
              <Photo src={it.image} label={it.name} className="mx-auto h-28 w-28 rounded-full ring-8 ring-white" tile="bg-white" />
              <h3 className="mt-6 text-xl font-semibold text-gray-900">{it.name}</h3>
              {it.text && <p className="mt-3 leading-relaxed text-gray-600">{it.text}</p>}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Packages({ data, products, settings }) {
  const list = (products || []).slice(0, data.count || 3)
  if (!list.length) return null
  return (
    <section id="packages" className="scroll-mt-24 bg-blue-50">
      <div className={`${wrap} py-20 sm:py-28`}>
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-medium text-blue-600">Simple, honest prices</p>
          {data.title && <h2 className={`mt-3 ${h2}`}>{data.title}</h2>}
          {data.subtitle && <p className="mt-5 text-lg text-gray-600">{data.subtitle}</p>}
        </div>
        <div className={`mx-auto mt-14 grid gap-6 sm:grid-cols-2 ${list.length >= 3 ? 'lg:grid-cols-3' : 'lg:max-w-4xl'}`}>
          {list.map((p) => {
            const onSale = p.onSale && p.oldPrice > p.price
            const request = requestLink(settings.whatsappNumber, p)
            return (
              <article key={p._id} className="flex flex-col rounded-[2rem] bg-white p-8 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-xl font-semibold text-gray-900">
                    <Link to={`/product/${p._id}`}>{p.name}</Link>
                  </h3>
                  {p.bestSeller && <span className="shrink-0 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">Loved by clients</span>}
                </div>
                <p className="mt-5">
                  <span className="font-poppins text-4xl font-semibold text-gray-900">{money(p.price)}</span>
                  {onSale && <span className="ml-2 text-sm text-gray-400 line-through">{money(p.oldPrice)}</span>}
                </p>
                <ul className="mt-6 space-y-3 text-gray-700">
                  {lines(p.description).map((l, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" aria-hidden="true" />
                      {l}
                    </li>
                  ))}
                </ul>
                <SmartLink to={request || `/product/${p._id}`} className="mt-auto block rounded-full bg-blue-600 px-6 py-4 text-center font-semibold text-white hover:bg-blue-700 [margin-top:2.5rem]">
                  {request ? 'Book this' : 'View and book'}
                </SmartLink>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Steps({ data }) {
  const items = filled(data.items, 'name')
  if (!items.length) return null
  return (
    <section>
      <div className={`${wrap} py-20 sm:py-28`}>
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-medium text-blue-600">Easy from start to finish</p>
          {data.title && <h2 className={`mt-3 ${h2}`}>{data.title}</h2>}
        </div>
        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => (
            <li key={i} className="text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-blue-300 bg-blue-50 font-poppins text-2xl font-semibold text-blue-600">{i + 1}</span>
              <h3 className="mt-5 text-lg font-semibold text-gray-900">{it.name}</h3>
              {it.text && <p className="mt-2 text-gray-600">{it.text}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Gallery({ data }) {
  const items = filled(data.items, 'image', 'caption')
  if (!items.length) return null
  return (
    <section id="work" className="scroll-mt-24">
      <div className={`${wrap} pb-20 sm:pb-28`}>
        {data.title && <h2 className={`text-center ${h2}`}>{data.title}</h2>}
        <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-3">
          {items.slice(0, 6).map((it, i) => (
            <figure key={i} className={i === 0 ? 'row-span-2' : ''}>
              <Photo src={it.image} label={it.caption} className={`w-full rounded-[2rem] ${i === 0 ? 'h-full min-h-[16rem]' : 'aspect-[4/3]'}`} />
              {it.caption && <figcaption className="mt-2 px-2 text-sm text-gray-600">{it.caption}</figcaption>}
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

function Reviews({ data }) {
  const items = (data.items || []).filter((i) => i.quote)
  if (!items.length) return null
  return (
    <section className="bg-amber-50/60">
      <div className={`${wrap} py-20 sm:py-24`}>
        {data.title && <h2 className={`text-center ${h2}`}>{data.title}</h2>}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {items.slice(0, 3).map((it, i) => (
            <figure key={i} className="rounded-[2rem] bg-white p-7 shadow-sm">
              <p className="text-amber-500" aria-label="5 stars">
                ★★★★★
              </p>
              <blockquote className="mt-3 leading-relaxed text-gray-700">“{it.quote}”</blockquote>
              {it.name && (
                <figcaption className="mt-5 flex items-center gap-3 text-sm font-semibold text-gray-900">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700">{it.name.trim()[0]}</span>
                  {it.name}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

const input = 'mt-2 w-full rounded-2xl border-0 bg-white px-5 py-3.5 text-gray-900 shadow-sm ring-1 ring-gray-200 outline-none focus:ring-2 focus:ring-blue-600'
function Quote({ data, settings }) {
  const q = useQuote(data, settings)
  if (!q.hasWhatsApp && !q.phone) return null
  return (
    <section id="quote" className="scroll-mt-20">
      <div className={`${wrap} py-20 sm:py-28`}>
        <div className="grid gap-10 rounded-[2.5rem] bg-blue-50 p-8 sm:p-14 lg:grid-cols-2">
          <div>
            <p className={pill}>
              <HeartIcon className="h-4 w-4" /> We're here to help
            </p>
            {data.heading && <h2 className={`mt-6 ${h2}`}>{data.heading}</h2>}
            {data.text && <p className="mt-5 text-lg text-gray-600">{data.text}</p>}
            <div className="mt-8 space-y-4">
              {q.phone && (
                <a href={`tel:${q.phone.replace(/\s/g, '')}`} className="flex items-center gap-3 font-semibold text-gray-900">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-blue-600 shadow-sm">
                    <PhoneIcon className="h-5 w-5" />
                  </span>
                  {q.phone}
                </a>
              )}
              {q.place && (
                <p className="flex items-center gap-3 text-gray-700">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-blue-600 shadow-sm">
                    <MapPinIcon className="h-5 w-5" />
                  </span>
                  {q.place}
                </p>
              )}
            </div>
          </div>
          {q.hasWhatsApp && (
            <form onSubmit={q.send} className="space-y-4">
              <label className="block text-sm font-medium text-gray-700">
                Your name
                <input className={input} value={q.form.name} onChange={q.set('name')} maxLength={80} required autoComplete="name" />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Phone number
                <input className={input} value={q.form.phone} onChange={q.set('phone')} maxLength={30} required type="tel" autoComplete="tel" />
              </label>
              {q.options.length > 0 && (
                <label className="block text-sm font-medium text-gray-700">
                  What would you like?
                  <select className={input} value={q.form.need} onChange={q.set('need')}>
                    {q.options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </label>
              )}
              <label className="block text-sm font-medium text-gray-700">
                Anything we should know?
                <textarea className={input} rows={3} value={q.form.note} onChange={q.set('note')} maxLength={600} />
              </label>
              <button type="submit" className="w-full rounded-full bg-blue-600 px-6 py-4 font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-700">
                {data.buttonLabel || 'Book on WhatsApp'}
              </button>
              <p className="text-center text-xs text-gray-500">We'll get back to you the same day.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

const VIEWS = { highlights: Highlights, services: Services, products: Packages, steps: Steps, gallery: Gallery, testimonials: Reviews, quote: Quote }

function GentleHome({ settings, sections, renderSection, productsFor, onHeroReady }) {
  useHashScroll()
  const slide = useHeroSlide(onHeroReady)
  return (
    <div className="sf-gentle bg-white">
      {sections.map((s) =>
        s.type === 'hero' ? (
          <div key={s.id} className="sf-block" data-type="hero">
            <Hero settings={settings} slide={slide} sections={sections} />
          </div>
        ) : (
          renderWith(VIEWS, { sections: [s], renderSection, productsFor, settings, slide })
        )
      )}
    </div>
  )
}

export function GentleNav() {
  const { settings } = useSettings()
  return (
    <NavBar
      settings={settings}
      tone={{
        bar: 'bg-white/90 backdrop-blur',
        wordmark: 'font-poppins text-xl font-semibold text-gray-900',
        links: 'text-[15px] font-medium text-gray-600',
        link: 'rounded-full px-1 hover:text-blue-600',
        icon: 'text-gray-800',
        cta: 'rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700',
        ctaLabel: 'Book now',
        menu: 'bg-white',
        menuLink: 'border-b border-gray-100 font-medium text-gray-900',
      }}
    />
  )
}

export default GentleHome
