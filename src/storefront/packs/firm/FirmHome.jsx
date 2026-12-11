import { Link } from 'react-router-dom'
import { CheckCircleIcon, PhoneIcon, MapPinIcon, ChatBubbleLeftRightIcon, ArrowRightIcon, CheckIcon } from '@heroicons/react/24/outline'
import { useSettings } from '../../../hooks/useSettings'
import { Photo, SmartLink, HeroMedia, NavBar, filled, lines, money, requestLink, useHeroSlide, useHashScroll, useQuote, sectionData, renderWith } from '../serviceKit'

// FIRM: clean corporate. White and cool grey, the brand blue, a split banner
// with a floating fact card, stats, a pricing table, a timeline and case
// studies. For consultants, logistics, IT, accountants and law firms.

const wrap = 'mx-auto max-w-7xl px-5 sm:px-8'
const h2 = 'font-poppins text-3xl font-bold tracking-tight text-gray-900 sm:text-[2.6rem] sm:leading-[1.15]'
const label = 'text-sm font-semibold uppercase tracking-wider text-blue-600'

function Hero({ settings, slide, sections }) {
  const promises = filled(sectionData(sections, 'highlights')?.items, 'name').slice(0, 3)
  const heading = slide.heading || settings.storeName || 'Welcome'
  return (
    <section className="bg-gradient-to-b from-gray-50 to-white">
      <div className={`${wrap} grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16`}>
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" aria-hidden="true" />
            {[settings.storeName, settings.address?.city].filter(Boolean).join(' · ')}
          </p>
          <h1 className="mt-6 font-poppins text-4xl font-bold leading-[1.08] tracking-tight text-gray-900 sm:text-6xl">{heading}</h1>
          {slide.text && <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-600">{slide.text}</p>}
          {promises.length > 0 && (
            <ul className="mt-8 space-y-3">
              {promises.map((p, i) => (
                <li key={i} className="flex items-center gap-3 text-gray-800">
                  <CheckCircleIcon className="h-6 w-6 shrink-0 text-blue-600" />
                  <span className="font-medium">{p.name}</span>
                  {p.text && <span className="text-gray-500">· {p.text}</span>}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            {slide.buttonLabel && slide.buttonLink && (
              <SmartLink to={slide.buttonLink} className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-7 py-4 font-semibold text-white shadow-sm hover:bg-blue-700">
                {slide.buttonLabel} <ArrowRightIcon className="h-4 w-4" />
              </SmartLink>
            )}
            <a href="#services" className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-7 py-4 font-semibold text-gray-900 hover:bg-gray-50">
              Our services
            </a>
          </div>
        </div>
        <div className="relative">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-gray-200 shadow-xl sm:aspect-[5/4]">
            {slide.mediaUrl ? <HeroMedia slide={slide} /> : <Photo label={settings.storeName} className="h-full w-full" />}
          </div>
          {settings.contactPhone && (
            <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-xl bg-white p-4 pr-6 shadow-lg ring-1 ring-gray-100 sm:-left-8">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-600 text-white">
                <PhoneIcon className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-xs text-gray-500">Speak to us</span>
                <a href={`tel:${settings.contactPhone.replace(/\s/g, '')}`} className="font-semibold text-gray-900">
                  {settings.contactPhone}
                </a>
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

// A row of facts in white cards
function Highlights({ data }) {
  const items = filled(data.items, 'name')
  if (!items.length) return null
  return (
    <section className={`${wrap} py-10`}>
      <div className="grid gap-px overflow-hidden rounded-2xl border border-gray-200 bg-gray-200 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((it, i) => (
          <div key={i} className="bg-white p-6">
            <p className="font-poppins text-xl font-bold text-blue-600">{it.name}</p>
            {it.text && <p className="mt-1 text-sm text-gray-500">{it.text}</p>}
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
    <section id="services" className="scroll-mt-24 bg-white">
      <div className={`${wrap} py-20 sm:py-28`}>
        <div className="mx-auto max-w-3xl text-center">
          <p className={label}>Services</p>
          {data.title && <h2 className={`mt-3 ${h2}`}>{data.title}</h2>}
          {data.text && <p className="mt-5 text-lg text-gray-600">{data.text}</p>}
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it, i) => (
            <article key={i} className="group flex flex-col rounded-2xl border border-gray-200 bg-white p-7 transition-shadow hover:shadow-lg">
              <Photo src={it.image} label={it.name} className="h-14 w-14 rounded-xl" tile="bg-blue-50 [&>span]:text-2xl" />
              <h3 className="mt-6 text-xl font-semibold text-gray-900">{it.name}</h3>
              {it.text && <p className="mt-3 flex-1 leading-relaxed text-gray-600">{it.text}</p>}
              <a href="#quote" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600">
                Talk to us <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

// A pricing table; the best seller sits raised in the middle
function Packages({ data, products, settings }) {
  const list = (products || []).slice(0, data.count || 3)
  if (!list.length) return null
  return (
    <section id="packages" className="scroll-mt-24 bg-gray-50">
      <div className={`${wrap} py-20 sm:py-28`}>
        <div className="mx-auto max-w-3xl text-center">
          <p className={label}>Plans and pricing</p>
          {data.title && <h2 className={`mt-3 ${h2}`}>{data.title}</h2>}
          {data.subtitle && <p className="mt-5 text-lg text-gray-600">{data.subtitle}</p>}
        </div>
        <div className={`mx-auto mt-14 grid items-stretch gap-6 sm:grid-cols-2 ${list.length >= 3 ? 'lg:grid-cols-3' : 'lg:max-w-4xl'}`}>
          {list.map((p) => {
            const best = p.bestSeller
            const onSale = p.onSale && p.oldPrice > p.price
            const request = requestLink(settings.whatsappNumber, p)
            return (
              <article key={p._id} className={`relative flex flex-col rounded-2xl p-8 ${best ? 'bg-white shadow-xl ring-2 ring-blue-600 lg:-my-4 lg:py-12' : 'bg-white ring-1 ring-gray-200'}`}>
                {best && <span className="absolute -top-3 left-8 rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">Most chosen</span>}
                <h3 className="text-lg font-semibold text-gray-900">
                  <Link to={`/product/${p._id}`}>{p.name}</Link>
                </h3>
                <p className="mt-6 flex items-baseline gap-2">
                  <span className="font-poppins text-4xl font-bold tracking-tight text-gray-900">{money(p.price)}</span>
                  {onSale && <span className="text-sm text-gray-400 line-through">{money(p.oldPrice)}</span>}
                </p>
                <ul className="mt-8 space-y-3 text-sm text-gray-700">
                  {lines(p.description).map((l, i) => (
                    <li key={i} className="flex gap-3">
                      <CheckIcon className="h-5 w-5 shrink-0 text-blue-600" />
                      {l}
                    </li>
                  ))}
                </ul>
                <SmartLink
                  to={request || `/product/${p._id}`}
                  className={`mt-auto block rounded-md px-4 py-3 text-center font-semibold ${best ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border border-gray-300 text-gray-900 hover:bg-gray-50'} mt-10`}
                >
                  {request ? 'Request this plan' : 'View and order'}
                </SmartLink>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// A timeline: numbered dots joined by a line
function Steps({ data }) {
  const items = filled(data.items, 'name')
  if (!items.length) return null
  return (
    <section className="bg-white">
      <div className={`${wrap} py-20 sm:py-28`}>
        <div className="mx-auto max-w-3xl text-center">
          <p className={label}>How we work</p>
          {data.title && <h2 className={`mt-3 ${h2}`}>{data.title}</h2>}
        </div>
        <ol className="relative mt-16 grid gap-10 lg:grid-cols-4">
          <span className="absolute left-0 right-0 top-6 hidden h-0.5 bg-blue-100 lg:block" aria-hidden="true" />
          {items.map((it, i) => (
            <li key={i} className="relative flex gap-5 lg:block lg:text-center">
              <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-600 font-bold text-white ring-8 ring-white lg:mx-auto">{i + 1}</span>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 lg:mt-6">{it.name}</h3>
                {it.text && <p className="mt-2 text-gray-600">{it.text}</p>}
              </div>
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
    <section id="work" className="scroll-mt-24 bg-gray-50">
      <div className={`${wrap} py-20 sm:py-28`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={label}>Case studies</p>
            {data.title && <h2 className={`mt-3 ${h2}`}>{data.title}</h2>}
          </div>
          <a href="#quote" className="inline-flex items-center gap-1.5 font-semibold text-blue-600">
            Discuss your project <ArrowRightIcon className="h-4 w-4" />
          </a>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, 6).map((it, i) => (
            <figure key={i} className="overflow-hidden rounded-2xl bg-white ring-1 ring-gray-200">
              <Photo src={it.image} label={it.caption} className="aspect-[16/10] w-full" />
              {it.caption && <figcaption className="p-5 font-semibold text-gray-900">{it.caption}</figcaption>}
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
    <section className="bg-white">
      <div className={`${wrap} py-20 sm:py-28`}>
        {data.title && <h2 className={`text-center ${h2}`}>{data.title}</h2>}
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {items.slice(0, 3).map((it, i) => (
            <figure key={i} className="rounded-2xl border border-gray-200 p-8">
              <p className="text-amber-500" aria-label="5 stars">
                ★★★★★
              </p>
              <blockquote className="mt-4 leading-relaxed text-gray-700">“{it.quote}”</blockquote>
              {it.name && <figcaption className="mt-6 font-semibold text-gray-900">{it.name}</figcaption>}
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

const input = 'mt-2 w-full rounded-md border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20'
function Quote({ data, settings }) {
  const q = useQuote(data, settings)
  if (!q.hasWhatsApp && !q.phone) return null
  return (
    <section id="quote" className="scroll-mt-20 bg-gray-900">
      <div className={`${wrap} grid gap-12 py-20 sm:py-28 lg:grid-cols-5`}>
        <div className="lg:col-span-2">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-300">Contact</p>
          {data.heading && <h2 className="mt-3 font-poppins text-3xl font-bold tracking-tight text-white sm:text-[2.6rem] sm:leading-[1.15]">{data.heading}</h2>}
          {data.text && <p className="mt-5 text-lg text-gray-300">{data.text}</p>}
          <ul className="mt-10 space-y-5 text-gray-200">
            {q.phone && (
              <li className="flex items-center gap-4">
                <PhoneIcon className="h-6 w-6 text-blue-300" />
                <a href={`tel:${q.phone.replace(/\s/g, '')}`} className="font-semibold hover:text-white">
                  {q.phone}
                </a>
              </li>
            )}
            {q.place && (
              <li className="flex items-center gap-4">
                <MapPinIcon className="h-6 w-6 shrink-0 text-blue-300" />
                {q.place}
              </li>
            )}
            {q.hasWhatsApp && (
              <li className="flex items-center gap-4">
                <ChatBubbleLeftRightIcon className="h-6 w-6 text-blue-300" />
                <a href={`https://wa.me/${q.number}`} target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-white">
                  Chat on WhatsApp
                </a>
              </li>
            )}
          </ul>
        </div>
        {q.hasWhatsApp && (
          <form onSubmit={q.send} className="space-y-5 rounded-2xl bg-white p-8 lg:col-span-3">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-medium text-gray-700">
                Full name
                <input className={input} value={q.form.name} onChange={q.set('name')} maxLength={80} required autoComplete="name" />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Phone
                <input className={input} value={q.form.phone} onChange={q.set('phone')} maxLength={30} required type="tel" autoComplete="tel" />
              </label>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-medium text-gray-700">
                Company or location
                <input className={input} value={q.form.place} onChange={q.set('place')} maxLength={120} />
              </label>
              {q.options.length > 0 && (
                <label className="block text-sm font-medium text-gray-700">
                  Service
                  <select className={input} value={q.form.need} onChange={q.set('need')}>
                    {q.options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            <label className="block text-sm font-medium text-gray-700">
              How can we help?
              <textarea className={input} rows={4} value={q.form.note} onChange={q.set('note')} maxLength={600} />
            </label>
            <button type="submit" className="w-full rounded-md bg-blue-600 px-6 py-4 font-semibold text-white hover:bg-blue-700">
              {data.buttonLabel || 'Request a proposal'}
            </button>
            <p className="text-center text-xs text-gray-500">We reply within one business day.</p>
          </form>
        )}
      </div>
    </section>
  )
}

const VIEWS = { highlights: Highlights, services: Services, products: Packages, steps: Steps, gallery: Gallery, testimonials: Reviews, quote: Quote }

function FirmHome({ settings, sections, renderSection, productsFor, onHeroReady }) {
  useHashScroll()
  const slide = useHeroSlide(onHeroReady)
  return (
    <div className="sf-firm bg-white">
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

export function FirmNav() {
  const { settings } = useSettings()
  return (
    <NavBar
      settings={settings}
      tone={{
        bar: 'bg-white/95 border-b border-gray-200 backdrop-blur',
        wordmark: 'font-poppins text-xl font-bold tracking-tight text-gray-900',
        links: 'text-[15px] font-medium text-gray-600',
        link: 'hover:text-blue-600',
        icon: 'text-gray-800',
        cta: 'rounded-md bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700',
        ctaLabel: 'Request a proposal',
        menu: 'bg-white border-t border-gray-100',
        menuLink: 'border-b border-gray-100 font-medium text-gray-900',
      }}
    />
  )
}

export default FirmHome
