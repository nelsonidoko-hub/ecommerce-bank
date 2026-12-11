import { Link } from 'react-router-dom'
import { ArrowUpRightIcon, PhoneIcon, MapPinIcon } from '@heroicons/react/24/outline'
import { useSettings } from '../../../hooks/useSettings'
import { Photo, SmartLink, HeroMedia, NavBar, filled, lines, money, requestLink, useHeroSlide, useHashScroll, useQuote, renderWith } from '../serviceKit'

// BRIGHT: bold and loud. White, black and the brand red with a sunshine
// yellow, a huge condensed uppercase headline, thick black borders with hard
// offset shadows and a scrolling strip of promises. For cleaners, movers,
// repairs, car wash, fitness and events.

const YELLOW = 'bg-[#FDE047]'
const wrap = 'mx-auto max-w-7xl px-5 sm:px-8'
const box = 'border-[3px] border-gray-900 shadow-[6px_6px_0_0_#111827]'
const h2 = 'font-poppins text-4xl uppercase leading-[0.95] text-gray-900 sm:text-6xl'
const btn = `inline-flex items-center justify-center gap-2 border-[3px] border-gray-900 px-7 py-4 font-bold uppercase tracking-wide shadow-[4px_4px_0_0_#111827] transition-transform hover:-translate-y-0.5`

function Hero({ settings, slide, hasWork }) {
  const heading = slide.heading || settings.storeName || 'Welcome'
  return (
    <section className="bg-white">
      <div className={`${wrap} grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.15fr_1fr]`}>
        <div>
          <p className={`inline-block -rotate-1 ${YELLOW} border-2 border-gray-900 px-3 py-1 text-sm font-bold uppercase tracking-wide text-gray-900`}>
            {[settings.storeName, settings.address?.city].filter(Boolean).join(' · ')}
          </p>
          <h1 className="mt-6 font-poppins text-6xl uppercase leading-[0.9] text-gray-900 sm:text-8xl lg:text-[7.5rem]">{heading}</h1>
          {slide.text && <p className="mt-6 max-w-lg text-lg font-medium text-gray-700">{slide.text}</p>}
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            {slide.buttonLabel && slide.buttonLink && (
              <SmartLink to={slide.buttonLink} className={`${btn} bg-blue-600 text-white`}>
                {slide.buttonLabel} <ArrowUpRightIcon className="h-5 w-5" />
              </SmartLink>
            )}
            {hasWork && (
              <a href="#work" className={`${btn} bg-white text-gray-900`}>
                See our work
              </a>
            )}
          </div>
        </div>
        <div className="relative">
          <div className={`aspect-[4/5] overflow-hidden ${box} shadow-[12px_12px_0_0_#111827] sm:aspect-square`}>
            {slide.mediaUrl ? <HeroMedia slide={slide} /> : <Photo label={settings.storeName} className="h-full w-full" tile={YELLOW} />}
          </div>
          {settings.contactPhone && (
            <a
              href={`tel:${settings.contactPhone.replace(/\s/g, '')}`}
              className={`absolute -bottom-5 -left-3 rotate-[-3deg] ${YELLOW} border-[3px] border-gray-900 px-5 py-3 font-bold text-gray-900 shadow-[4px_4px_0_0_#111827]`}
            >
              Call {settings.contactPhone}
            </a>
          )}
        </div>
      </div>
    </section>
  )
}

// A black band of promises that scrolls sideways (still for people who turn motion off)
function Highlights({ data }) {
  const items = filled(data.items, 'name')
  if (!items.length) return null
  const row = [...items, ...items, ...items]
  return (
    <section className="overflow-hidden border-y-[3px] border-gray-900 bg-gray-900 py-4" aria-label="Our promises">
      <div className="sf-marquee flex w-max gap-10 whitespace-nowrap">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex gap-10" aria-hidden={copy === 1}>
            {row.map((it, i) => (
              <span key={i} className="flex items-center gap-10 font-poppins text-2xl uppercase text-white">
                {it.name}
                <span className="text-[#FDE047]" aria-hidden="true">
                  ✦
                </span>
              </span>
            ))}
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
        <div className="grid items-end gap-6 lg:grid-cols-2">
          {data.title && <h2 className={h2}>{data.title}</h2>}
          {data.text && <p className="text-lg font-medium text-gray-700">{data.text}</p>}
        </div>
        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => (
            <article key={i} className={`flex flex-col bg-white ${box}`}>
              <Photo src={it.image} label={it.name} className="aspect-[4/3] w-full border-b-[3px] border-gray-900" tile={i % 2 ? 'bg-blue-50' : YELLOW} />
              <div className="flex flex-1 flex-col p-6">
                <span className="font-poppins text-4xl text-blue-600">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 font-poppins text-2xl uppercase leading-none text-gray-900">{it.name}</h3>
                {it.text && <p className="mt-3 font-medium text-gray-700">{it.text}</p>}
              </div>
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
    <section id="packages" className={`scroll-mt-24 border-y-[3px] border-gray-900 ${YELLOW}`}>
      <div className={`${wrap} py-20 sm:py-28`}>
        {data.title && <h2 className={h2}>{data.title}</h2>}
        {data.subtitle && <p className="mt-4 max-w-xl text-lg font-semibold text-gray-900">{data.subtitle}</p>}
        <div className={`mt-14 grid gap-8 sm:grid-cols-2 ${list.length >= 3 ? 'lg:grid-cols-3' : 'lg:max-w-4xl'}`}>
          {list.map((p) => {
            const onSale = p.onSale && p.oldPrice > p.price
            const request = requestLink(settings.whatsappNumber, p)
            return (
              <article key={p._id} className={`relative flex flex-col bg-white p-8 ${box}`}>
                {p.bestSeller && (
                  <span className="absolute -right-3 -top-4 rotate-3 border-[3px] border-gray-900 bg-blue-600 px-3 py-1 text-sm font-bold uppercase text-white">Best value</span>
                )}
                <h3 className="font-poppins text-3xl uppercase leading-none text-gray-900">
                  <Link to={`/product/${p._id}`}>{p.name}</Link>
                </h3>
                <p className="mt-6 font-poppins text-5xl text-gray-900">{money(p.price)}</p>
                {onSale && <p className="mt-1 font-bold text-gray-500 line-through">{money(p.oldPrice)}</p>}
                <ul className="mt-6 space-y-2 border-t-[3px] border-dashed border-gray-900 pt-6 font-medium text-gray-800">
                  {lines(p.description).map((l, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="font-bold text-blue-600" aria-hidden="true">
                        ✓
                      </span>
                      {l}
                    </li>
                  ))}
                </ul>
                <SmartLink to={request || `/product/${p._id}`} className={`${btn} mt-auto w-full bg-gray-900 text-white [margin-top:2.5rem]`}>
                  {request ? 'Book it' : 'Order now'}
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
    <section className="bg-white">
      <div className={`${wrap} py-20 sm:py-28`}>
        {data.title && <h2 className={h2}>{data.title}</h2>}
        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => (
            <li key={i}>
              <span className="font-poppins text-8xl leading-none text-gray-900 [-webkit-text-stroke:2px_#111827] [color:transparent]">{i + 1}</span>
              <h3 className="mt-3 font-poppins text-2xl uppercase text-gray-900">{it.name}</h3>
              {it.text && <p className="mt-2 font-medium text-gray-700">{it.text}</p>}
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
    <section id="work" className="scroll-mt-24 bg-white">
      <div className={`${wrap} pb-20 sm:pb-28`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          {data.title && <h2 className={h2}>{data.title}</h2>}
          <a href="#quote" className={`${btn} bg-white py-3 text-sm text-gray-900`}>
            Get yours <ArrowUpRightIcon className="h-4 w-4" />
          </a>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-6 lg:grid-cols-3">
          {items.slice(0, 6).map((it, i) => (
            <figure key={i} className={`relative overflow-hidden ${box} ${i % 2 ? 'rotate-1' : '-rotate-1'}`}>
              <Photo src={it.image} label={it.caption} className="aspect-square w-full" tile={i % 3 === 0 ? YELLOW : 'bg-blue-50'} />
              {it.caption && <figcaption className="absolute bottom-0 left-0 border-r-[3px] border-t-[3px] border-gray-900 bg-white px-3 py-1 text-sm font-bold uppercase">{it.caption}</figcaption>}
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
    <section className="border-y-[3px] border-gray-900 bg-blue-600">
      <div className={`${wrap} py-20`}>
        {data.title && <h2 className="font-poppins text-4xl uppercase text-white sm:text-6xl">{data.title}</h2>}
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {items.slice(0, 3).map((it, i) => (
            <figure key={i} className={`bg-white p-7 ${box}`}>
              <blockquote className="text-lg font-semibold text-gray-900">“{it.quote}”</blockquote>
              {it.name && <figcaption className="mt-5 font-poppins text-xl uppercase text-blue-600">{it.name}</figcaption>}
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

const input = 'mt-2 w-full border-[3px] border-gray-900 bg-white px-4 py-3 font-medium text-gray-900 outline-none focus:bg-[#FEF9C3]'
function Quote({ data, settings }) {
  const q = useQuote(data, settings)
  if (!q.hasWhatsApp && !q.phone) return null
  return (
    <section id="quote" className={`scroll-mt-20 border-t-[3px] border-gray-900 ${YELLOW}`}>
      <div className={`${wrap} grid gap-12 py-20 sm:py-28 lg:grid-cols-2`}>
        <div>
          {data.heading && <h2 className={h2}>{data.heading}</h2>}
          {data.text && <p className="mt-6 max-w-md text-lg font-semibold text-gray-900">{data.text}</p>}
          <div className="mt-10 space-y-4">
            {q.phone && (
              <a href={`tel:${q.phone.replace(/\s/g, '')}`} className={`${btn} bg-white text-gray-900`}>
                <PhoneIcon className="h-5 w-5" /> {q.phone}
              </a>
            )}
            {q.place && (
              <p className="flex items-center gap-2 font-semibold text-gray-900">
                <MapPinIcon className="h-5 w-5" /> {q.place}
              </p>
            )}
          </div>
        </div>
        {q.hasWhatsApp && (
          <form onSubmit={q.send} className={`space-y-5 bg-white p-7 sm:p-9 ${box}`}>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-bold uppercase text-gray-900">
                Name
                <input className={input} value={q.form.name} onChange={q.set('name')} maxLength={80} required autoComplete="name" />
              </label>
              <label className="block text-sm font-bold uppercase text-gray-900">
                Phone
                <input className={input} value={q.form.phone} onChange={q.set('phone')} maxLength={30} required type="tel" autoComplete="tel" />
              </label>
            </div>
            <label className="block text-sm font-bold uppercase text-gray-900">
              Where?
              <input className={input} value={q.form.place} onChange={q.set('place')} maxLength={120} placeholder="Area or address" />
            </label>
            {q.options.length > 0 && (
              <label className="block text-sm font-bold uppercase text-gray-900">
                What do you need?
                <select className={input} value={q.form.need} onChange={q.set('need')}>
                  {q.options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
            )}
            <button type="submit" className={`${btn} w-full bg-blue-600 text-white`}>
              {data.buttonLabel || 'Send on WhatsApp'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}

const VIEWS = { highlights: Highlights, services: Services, products: Packages, steps: Steps, gallery: Gallery, testimonials: Reviews, quote: Quote }

function BrightHome({ settings, sections, renderSection, productsFor, onHeroReady }) {
  useHashScroll()
  const slide = useHeroSlide(onHeroReady)
  const hasWork = sections.some((s) => s.type === 'gallery')
  return (
    <div className="sf-bright bg-white">
      {sections.map((s) =>
        s.type === 'hero' ? (
          <div key={s.id} className="sf-block" data-type="hero">
            <Hero settings={settings} slide={slide} hasWork={hasWork} />
          </div>
        ) : (
          renderWith(VIEWS, { sections: [s], renderSection, productsFor, settings, slide, hasWork })
        )
      )}
    </div>
  )
}

export function BrightNav() {
  const { settings } = useSettings()
  return (
    <NavBar
      settings={settings}
      tone={{
        bar: 'bg-white border-b-[3px] border-gray-900',
        wordmark: 'font-poppins text-2xl uppercase text-gray-900',
        links: 'text-sm font-bold uppercase tracking-wide text-gray-900',
        link: 'underline-offset-4 hover:underline',
        icon: 'text-gray-900',
        cta: 'border-[3px] border-gray-900 bg-[#FDE047] px-5 py-2.5 text-sm font-bold uppercase text-gray-900 shadow-[3px_3px_0_0_#111827]',
        ctaLabel: 'Get a quote',
        menu: 'bg-white border-t-[3px] border-gray-900',
        menuLink: 'border-b-2 border-gray-900 font-poppins uppercase text-gray-900',
      }}
    />
  )
}

export default BrightHome
