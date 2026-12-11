import { Link } from 'react-router-dom'
import { useSettings } from '../../../hooks/useSettings'
import { Photo, SmartLink, HeroMedia, NavBar, filled, lines, money, requestLink, renderWith, useHeroSlide, useHashScroll, useQuote } from '../serviceKit'

// NOIR: dark luxury. Charcoal and black, thin gold lines, an elegant serif,
// a full-screen cinematic banner and editorial, magazine-like sections.
// For interior designers, event planners, security, beauty and the like.

const INK = 'bg-[#0f0e0c] text-[#f4efe6]'
const GOLD = 'text-[#c8a96a]'
const serif = 'font-poppins font-normal tracking-tight' // the template's heading font is a serif (Playfair)
const wrap = 'mx-auto max-w-7xl px-6 sm:px-10'

function Eyebrow({ children }) {
  return (
    <p className={`flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.35em] ${GOLD}`}>
      <span className="h-px w-10 bg-[#c8a96a]" aria-hidden="true" />
      {children}
    </p>
  )
}

function Hero({ settings, slide, hasWork }) {
  const heading = slide.heading || settings.storeName || 'Welcome'
  return (
    <section className={`relative flex min-h-[38rem] items-center justify-center overflow-hidden ${INK} sm:min-h-[46rem]`}>
      <div className="absolute inset-0">
        <HeroMedia slide={slide} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-[#0f0e0c]" />
      <div className="relative mx-auto max-w-4xl px-6 py-24 text-center">
        <p className={`text-[11px] font-semibold uppercase tracking-[0.4em] ${GOLD}`}>{[settings.storeName, settings.address?.city].filter(Boolean).join(' · ')}</p>
        <h1 className={`mt-8 text-5xl leading-[1.05] sm:text-7xl lg:text-8xl ${serif}`}>{heading}</h1>
        <span className="mx-auto mt-8 block h-px w-24 bg-[#c8a96a]" aria-hidden="true" />
        {slide.text && <p className="mx-auto mt-8 max-w-xl text-lg leading-relaxed text-[#f4efe6]/75">{slide.text}</p>}
        <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
          {slide.buttonLabel && slide.buttonLink && (
            <SmartLink to={slide.buttonLink} className="border border-[#c8a96a] bg-[#c8a96a] px-9 py-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#0f0e0c] hover:bg-transparent hover:text-[#c8a96a]">
              {slide.buttonLabel}
            </SmartLink>
          )}
          {hasWork && (
            <a href="#work" className="border border-[#f4efe6]/40 px-9 py-4 text-xs font-semibold uppercase tracking-[0.25em] hover:border-[#c8a96a] hover:text-[#c8a96a]">
              View our work
            </a>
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
    <section className={`${INK} border-y border-[#c8a96a]/20`}>
      <div className={`${wrap} grid grid-cols-2 gap-y-8 py-10 lg:grid-cols-4`}>
        {items.map((it, i) => (
          <div key={i} className="text-center">
            <p className={`text-lg ${serif} ${GOLD}`}>{it.name}</p>
            {it.text && <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#f4efe6]/50">{it.text}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}

// Editorial rows: a big picture, then the words, alternating sides
function Services({ data }) {
  const items = filled(data.items, 'name', 'image')
  if (!items.length && !data.title) return null
  return (
    <section id="services" className={`scroll-mt-24 ${INK}`}>
      <div className={`${wrap} py-24 sm:py-32`}>
        <div className="max-w-2xl">
          <Eyebrow>Our services</Eyebrow>
          {data.title && <h2 className={`mt-6 text-4xl leading-tight sm:text-6xl ${serif}`}>{data.title}</h2>}
          {data.text && <p className="mt-6 text-lg leading-relaxed text-[#f4efe6]/65">{data.text}</p>}
        </div>
        <div className="mt-20 flex flex-col gap-20 sm:gap-28">
          {items.map((it, i) => (
            <div key={i} className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-20 ${i % 2 ? 'lg:[&>*:first-child]:order-2' : ''}`}>
              <Photo src={it.image} label={it.name} className="aspect-[4/5] w-full sm:aspect-[5/4]" tile="bg-[#1b1916]" />
              <div>
                <p className={`text-sm ${GOLD}`}>{String(i + 1).padStart(2, '0')}</p>
                <h3 className={`mt-3 text-3xl sm:text-4xl ${serif}`}>{it.name}</h3>
                {it.text && <p className="mt-5 max-w-md text-lg leading-relaxed text-[#f4efe6]/65">{it.text}</p>}
              </div>
            </div>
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
    <section id="packages" className={`scroll-mt-24 bg-[#161411] text-[#f4efe6]`}>
      <div className={`${wrap} py-24 sm:py-32`}>
        <div className="mx-auto max-w-2xl text-center">
          <p className={`text-[11px] font-semibold uppercase tracking-[0.35em] ${GOLD}`}>Packages</p>
          {data.title && <h2 className={`mt-6 text-4xl sm:text-6xl ${serif}`}>{data.title}</h2>}
          {data.subtitle && <p className="mt-6 text-lg text-[#f4efe6]/65">{data.subtitle}</p>}
        </div>
        <div className={`mx-auto mt-16 grid gap-px bg-[#c8a96a]/25 sm:grid-cols-2 ${list.length >= 3 ? 'lg:grid-cols-3' : 'lg:max-w-4xl'}`}>
          {list.map((p) => {
            const onSale = p.onSale && p.oldPrice > p.price
            const request = requestLink(settings.whatsappNumber, p)
            return (
              <article key={p._id} className="flex flex-col bg-[#161411] p-10">
                {p.bestSeller && <p className={`mb-4 text-[11px] font-semibold uppercase tracking-[0.3em] ${GOLD}`}>Signature</p>}
                <h3 className={`text-2xl ${serif}`}>
                  <Link to={`/product/${p._id}`}>{p.name}</Link>
                </h3>
                <p className={`mt-6 text-4xl ${serif} ${GOLD}`}>{money(p.price)}</p>
                {onSale && <p className="mt-1 text-sm text-[#f4efe6]/40 line-through">{money(p.oldPrice)}</p>}
                <ul className="mt-8 space-y-3 border-t border-[#c8a96a]/20 pt-8 text-[#f4efe6]/75">
                  {lines(p.description).map((l, i) => (
                    <li key={i} className="flex gap-3">
                      <span className={`${GOLD}`} aria-hidden="true">—</span>
                      {l}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-10">
                  <SmartLink
                    to={request || `/product/${p._id}`}
                    className="block border border-[#c8a96a] px-6 py-4 text-center text-xs font-semibold uppercase tracking-[0.25em] text-[#c8a96a] hover:bg-[#c8a96a] hover:text-[#0f0e0c]"
                  >
                    {request ? 'Enquire' : 'View and book'}
                  </SmartLink>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI']
function Steps({ data }) {
  const items = filled(data.items, 'name')
  if (!items.length) return null
  return (
    <section className={INK}>
      <div className={`${wrap} py-24 sm:py-32`}>
        <Eyebrow>The process</Eyebrow>
        {data.title && <h2 className={`mt-6 max-w-3xl text-4xl sm:text-6xl ${serif}`}>{data.title}</h2>}
        <ol className="mt-16 grid gap-12 border-t border-[#c8a96a]/20 pt-12 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => (
            <li key={i}>
              <span className={`text-5xl ${serif} ${GOLD}`}>{ROMAN[i]}</span>
              <h3 className="mt-6 text-lg font-semibold">{it.name}</h3>
              {it.text && <p className="mt-3 leading-relaxed text-[#f4efe6]/60">{it.text}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

// One large picture and a grid beside it, like a magazine spread
function Gallery({ data }) {
  const items = filled(data.items, 'image', 'caption')
  if (!items.length) return null
  const [first, ...rest] = items
  return (
    <section id="work" className={`scroll-mt-24 ${INK}`}>
      <div className={`${wrap} pb-24 sm:pb-32`}>
        <div className="flex items-end justify-between gap-6">
          {data.title && <h2 className={`text-4xl sm:text-5xl ${serif}`}>{data.title}</h2>}
          <a href="#quote" className={`hidden text-xs font-semibold uppercase tracking-[0.25em] sm:block ${GOLD}`}>
            Start your project →
          </a>
        </div>
        <div className="mt-12 grid gap-4 lg:grid-cols-2">
          <figure className="relative">
            <Photo src={first.image} label={first.caption} className="aspect-[4/5] h-full w-full" tile="bg-[#1b1916]" />
            {first.caption && <figcaption className="mt-3 text-xs uppercase tracking-[0.2em] text-[#f4efe6]/50">{first.caption}</figcaption>}
          </figure>
          <div className="grid grid-cols-2 gap-4">
            {rest.slice(0, 4).map((it, i) => (
              <figure key={i}>
                <Photo src={it.image} label={it.caption} className="aspect-square w-full" tile="bg-[#1b1916]" />
                {it.caption && <figcaption className="mt-3 text-xs uppercase tracking-[0.2em] text-[#f4efe6]/50">{it.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Reviews({ data }) {
  const items = (data.items || []).filter((i) => i.quote)
  if (!items.length) return null
  const [top] = items
  return (
    <section className="bg-[#161411] text-[#f4efe6]">
      <figure className="mx-auto max-w-4xl px-6 py-24 text-center sm:py-32">
        <span className={`block text-7xl leading-none ${serif} ${GOLD}`} aria-hidden="true">
          “
        </span>
        <blockquote className={`mt-4 text-2xl italic leading-snug sm:text-4xl ${serif}`}>{top.quote}</blockquote>
        {top.name && <figcaption className={`mt-8 text-xs font-semibold uppercase tracking-[0.3em] ${GOLD}`}>{top.name}</figcaption>}
      </figure>
    </section>
  )
}

const field = 'w-full border-0 border-b border-[#f4efe6]/25 bg-transparent px-0 py-3 text-[#f4efe6] placeholder:text-[#f4efe6]/35 focus:border-[#c8a96a] focus:outline-none focus:ring-0'
function Quote({ data, settings }) {
  const q = useQuote(data, settings)
  if (!q.hasWhatsApp && !q.phone) return null
  return (
    <section id="quote" className={`scroll-mt-20 ${INK}`}>
      <div className={`${wrap} grid gap-16 py-24 sm:py-32 lg:grid-cols-2`}>
        <div>
          <Eyebrow>Private consultation</Eyebrow>
          {data.heading && <h2 className={`mt-6 text-4xl sm:text-6xl ${serif}`}>{data.heading}</h2>}
          {data.text && <p className="mt-6 text-lg leading-relaxed text-[#f4efe6]/65">{data.text}</p>}
          <div className="mt-12 space-y-6 border-t border-[#c8a96a]/20 pt-10">
            {q.phone && (
              <p>
                <span className={`block text-[11px] uppercase tracking-[0.3em] ${GOLD}`}>Telephone</span>
                <a href={`tel:${q.phone.replace(/\s/g, '')}`} className={`mt-2 block text-2xl ${serif}`}>
                  {q.phone}
                </a>
              </p>
            )}
            {q.place && (
              <p>
                <span className={`block text-[11px] uppercase tracking-[0.3em] ${GOLD}`}>Studio</span>
                <span className="mt-2 block text-lg text-[#f4efe6]/80">{q.place}</span>
              </p>
            )}
          </div>
        </div>
        {q.hasWhatsApp && (
          <form onSubmit={q.send} className="space-y-8 self-center">
            <div className="grid gap-8 sm:grid-cols-2">
              <label className="block text-[11px] uppercase tracking-[0.3em] text-[#f4efe6]/55">
                Your name
                <input className={field} value={q.form.name} onChange={q.set('name')} maxLength={80} required autoComplete="name" />
              </label>
              <label className="block text-[11px] uppercase tracking-[0.3em] text-[#f4efe6]/55">
                Phone
                <input className={field} value={q.form.phone} onChange={q.set('phone')} maxLength={30} required type="tel" autoComplete="tel" />
              </label>
            </div>
            {q.options.length > 0 && (
              <label className="block text-[11px] uppercase tracking-[0.3em] text-[#f4efe6]/55">
                Interested in
                <select className={`${field} [&>option]:text-gray-900`} value={q.form.need} onChange={q.set('need')}>
                  {q.options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
            )}
            <label className="block text-[11px] uppercase tracking-[0.3em] text-[#f4efe6]/55">
              Tell us about your project
              <textarea className={field} rows={3} value={q.form.note} onChange={q.set('note')} maxLength={600} />
            </label>
            <button type="submit" className="w-full bg-[#c8a96a] px-6 py-5 text-xs font-semibold uppercase tracking-[0.3em] text-[#0f0e0c] hover:bg-[#d8bd84]">
              {data.buttonLabel || 'Request a consultation'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}

const VIEWS = { highlights: Highlights, services: Services, products: Packages, steps: Steps, gallery: Gallery, testimonials: Reviews, quote: Quote }

function NoirHome({ settings, sections, renderSection, productsFor, onHeroReady }) {
  useHashScroll()
  const slide = useHeroSlide(onHeroReady)
  const hasWork = sections.some((s) => s.type === 'gallery')
  return (
    <div className="sf-noir bg-[#0f0e0c]">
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

export function NoirNav() {
  const { settings } = useSettings()
  return (
    <NavBar
      settings={settings}
      tone={{
        bar: 'bg-[#0f0e0c]/95 border-b border-[#c8a96a]/20 backdrop-blur',
        wordmark: `text-2xl text-[#f4efe6] ${serif}`,
        links: 'text-[11px] font-semibold uppercase tracking-[0.25em] text-[#f4efe6]/70',
        link: 'hover:text-[#c8a96a]',
        icon: 'text-[#f4efe6]',
        cta: 'border border-[#c8a96a] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#c8a96a] hover:bg-[#c8a96a] hover:text-[#0f0e0c]',
        ctaLabel: 'Book a consultation',
        menu: 'bg-[#0f0e0c] border-t border-[#c8a96a]/20',
        menuLink: `border-b border-[#c8a96a]/10 text-[#f4efe6] ${serif}`,
      }}
    />
  )
}

export default NoirHome
