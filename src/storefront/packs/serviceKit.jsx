import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bars3Icon, XMarkIcon, ShoppingBagIcon } from '@heroicons/react/24/outline'
import { useCart } from '../../context/CartContext'
import { getLogo } from '../../services/logoService'
import { getHeroSlides } from '../../services/heroService'
import { homeSectionsOf, isExternal } from '../../utils/sections'
import { whatsappDigits } from '../../components/sections/Sections'
import { quoteOptions } from '../../components/sections/ServiceSections'
import { pictureIcon } from '../../utils/pictureIcons'
import { formatMoney } from '../../utils/money'

// What the service-business packs (Noir, Firm, Gentle, Bright) share: the
// data and behaviour. Each pack draws its own look on top. Everything shown
// is the merchant's own section data, rendered as text.

export const money = (n) => formatMoney(n)
export const filled = (items, ...keys) => (Array.isArray(items) ? items.filter((it) => it && keys.some((k) => it[k])) : [])
export const lines = (text) =>
  String(text || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
export const sectionData = (sections, type) => (sections.find((s) => s.type === type && s.enabled !== false) || {}).data || null

// A picture, or a soft tile with a drawing while the merchant has none yet
export function Photo({ src, label, className = '', tile = 'bg-blue-50', alt = '' }) {
  if (src) return <img src={src} alt={alt || label || ''} loading="lazy" className={`object-cover ${className}`} />
  return (
    <div className={`flex items-center justify-center ${tile} ${className}`} aria-hidden="true">
      <span className="text-5xl opacity-80">{pictureIcon(label)}</span>
    </div>
  )
}

// A link that scrolls on the homepage (#quote) or goes to a page (/shop)
export function SmartLink({ to, className, children }) {
  if (!to) return null
  if (isExternal(to))
    return (
      <a href={to} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    )
  if (/^\/?#/.test(to))
    return (
      <a href={to.replace(/^\//, '')} className={className}>
        {children}
      </a>
    )
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  )
}

// The first slide of Admin → Hero Banner (photo or video). Tells the page when
// the picture is ready, so the loading screen doesn't hang.
export function useHeroSlide(onReady) {
  const [slide, setSlide] = useState(null)
  useEffect(() => {
    let done = false
    const ready = () => {
      if (!done) {
        done = true
        onReady?.()
      }
    }
    getHeroSlides()
      .then((data) => {
        const first = Array.isArray(data) ? data[0] : null
        setSlide(first || {})
        if (!first || first.mediaType === 'video' || typeof Image === 'undefined') return ready()
        const img = new Image()
        img.onload = ready
        img.onerror = ready
        img.src = first.mediaUrl
        setTimeout(ready, 5000)
      })
      .catch(() => {
        setSlide({})
        ready()
      })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return slide || {}
}

export function HeroMedia({ slide, className = '', position = 'object-center' }) {
  if (!slide?.mediaUrl) return null
  return slide.mediaType === 'video' ? (
    <video src={slide.mediaUrl} className={`h-full w-full object-cover ${className}`} autoPlay muted loop playsInline />
  ) : (
    <img src={slide.mediaUrl} alt="" className={`h-full w-full object-cover ${position} ${className}`} />
  )
}

// "Request this package" on WhatsApp, with the package and price typed in
export function requestLink(whatsappNumber, product) {
  const number = whatsappDigits(whatsappNumber)
  if (number.length < 8) return ''
  return `https://wa.me/${number}?text=${encodeURIComponent(`Hello, I'm interested in the ${product.name} (${money(product.price)}).`)}`
}

// The quote form's state and its "send": opens WhatsApp with the visitor's
// details typed in. Nothing is stored on our server.
export function useQuote(data, settings) {
  const number = whatsappDigits(settings.whatsappNumber)
  const options = quoteOptions(data?.options)
  const [form, setForm] = useState({ name: '', phone: '', place: '', need: options[0] || '', note: '' })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const hasWhatsApp = number.length >= 8
  const a = settings.address && typeof settings.address === 'object' ? settings.address : {}
  const place = [a.line1, [a.city, a.state].filter(Boolean).join(', ')].filter(Boolean).join(', ')
  function send(e) {
    e.preventDefault()
    const text = [
      'Hello, I would like a quote.',
      form.name && `Name: ${form.name}`,
      form.phone && `Phone: ${form.phone}`,
      form.place && `Location: ${form.place}`,
      form.need && `I need: ${form.need}`,
      form.note && `Details: ${form.note}`,
    ]
      .filter(Boolean)
      .join('\n')
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }
  return { form, set, send, options, hasWhatsApp, number, place, phone: settings.contactPhone || '' }
}

// Shared menu-bar behaviour: logo, links to the homepage's sections, cart
export function useServiceNav(settings) {
  const { cartItems, toggleCart } = useCart()
  const { pathname } = useLocation()
  const [logo, setLogo] = useState(null)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    getLogo()
      .then(setLogo)
      .catch(() => {})
  }, [])
  useEffect(() => setOpen(false), [pathname])
  const home = pathname === '/'
  const on = (type) => homeSectionsOf(settings).some((s) => s.type === type && s.enabled !== false)
  const to = (id) => (home ? `#${id}` : `/#${id}`)
  const links = [
    on('services') && ['Services', to('services')],
    on('products') && ['Packages', to('packages')],
    on('gallery') && ['Our work', to('work')],
    ['Shop', '/shop'],
    on('quote') && ['Contact', to('quote')],
  ].filter(Boolean)
  return {
    links,
    quote: on('quote') ? to('quote') : '/shop',
    count: (cartItems || []).reduce((n, i) => n + i.quantity, 0),
    toggleCart,
    logo,
    name: settings.storeName || 'Home',
    open,
    setOpen,
  }
}

// A configurable fixed menu bar, styled by each pack
export function NavBar({ settings, tone }) {
  const n = useServiceNav(settings)
  const brand = n.logo?.imageUrl ? (
    <img src={n.logo.imageUrl} alt={n.logo.altText || n.name} className="h-10 w-auto max-w-[11rem] object-contain sm:h-12" />
  ) : (
    <span className={tone.wordmark}>{n.name}</span>
  )
  return (
    <>
      <nav className={`fixed inset-x-0 top-[var(--sf-announce,0px)] z-50 ${tone.bar}`}>
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 sm:h-20 sm:px-8 lg:gap-10 lg:px-10">
          <Link to="/" className="shrink-0" aria-label={n.name}>
            {brand}
          </Link>
          <div className={`ml-auto hidden items-center gap-8 lg:flex ${tone.links}`}>
            {n.links.map(([label, href]) => (
              <SmartLink key={label} to={href} className={tone.link}>
                {label}
              </SmartLink>
            ))}
          </div>
          <button type="button" onClick={n.toggleCart} className={`relative ml-auto p-2 lg:ml-0 ${tone.icon}`} aria-label="Cart">
            <ShoppingBagIcon className="h-6 w-6" />
            {n.count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-[11px] font-bold text-white">
                {n.count}
              </span>
            )}
          </button>
          <SmartLink to={n.quote} className={`hidden sm:block ${tone.cta}`}>
            {tone.ctaLabel || 'Get a quote'}
          </SmartLink>
          <button type="button" onClick={() => n.setOpen((v) => !v)} className={`p-2 lg:hidden ${tone.icon}`} aria-label="Menu" aria-expanded={n.open}>
            {n.open ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
          </button>
        </div>
        {n.open && (
          <div className={`px-5 pb-6 pt-2 lg:hidden ${tone.menu}`}>
            {n.links.map(([label, href]) => (
              <SmartLink key={label} to={href} className={`block py-4 text-lg ${tone.menuLink}`}>
                {label}
              </SmartLink>
            ))}
            <SmartLink to={n.quote} className={`mt-5 block text-center ${tone.cta}`}>
              {tone.ctaLabel || 'Get a quote'}
            </SmartLink>
          </div>
        )}
      </nav>
      <div className="h-16 sm:h-20" aria-hidden="true" />
    </>
  )
}

// Scroll to /#quote and the like when arriving from another page
export function useHashScroll() {
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) return
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 700)
    return () => clearTimeout(t)
  }, [])
}

// Renders the merchant's sections in their order with a pack's own drawings;
// any type the pack doesn't draw uses the standard one
export function renderWith(views, { sections, renderSection, productsFor, settings, slide, hasWork }) {
  return sections.map((s) => {
    const View = views[s.type]
    if (!View) return renderSection(s)
    const data = s.data || {}
    return (
      <div key={s.id} className="sf-block" data-type={s.type}>
        <View data={data} settings={settings} slide={slide} hasWork={hasWork} products={s.type === 'products' ? productsFor(data) : undefined} />
      </div>
    )
  })
}
