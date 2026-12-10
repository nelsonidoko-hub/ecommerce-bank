import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bars3Icon, XMarkIcon, ShoppingBagIcon } from '@heroicons/react/24/outline'
import { useCart } from '../../../context/CartContext'
import { getLogo } from '../../../services/logoService'
import { useSettings } from '../../../hooks/useSettings'
import { homeSectionsOf } from '../../../utils/sections'

// The Services menu bar: logo on the left, links to the homepage's sections,
// a cart and a "Get a free quote" button. Fixed at the top like the standard
// one, so the shop's other pages line up the same.
function ServicesNav() {
  const { settings } = useSettings()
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
  // On the homepage the links scroll; elsewhere they go back to it
  const to = (id) => (home ? `#${id}` : `/#${id}`)
  const links = [
    on('services') && ['Services', to('services')],
    on('products') && ['Packages', to('packages')],
    on('gallery') && ['Our work', to('work')],
    ['Shop', '/shop'],
    on('quote') && ['Contact', to('quote')],
  ].filter(Boolean)
  const count = (cartItems || []).reduce((n, i) => n + i.quantity, 0)
  const name = settings.storeName || 'Home'
  const brand = logo?.imageUrl ? (
    <img src={logo.imageUrl} alt={logo.altText || name} className="h-11 w-auto max-w-[11rem] object-contain sm:h-14" />
  ) : (
    <span className="font-poppins text-xl font-extrabold tracking-tight text-gray-900">{name}</span>
  )
  const quote = on('quote') ? to('quote') : '/shop'
  const linkTag = (label, href, className) =>
    href.startsWith('#') || href.startsWith('/#') ? (
      <a key={label} href={href} className={className}>
        {label}
      </a>
    ) : (
      <Link key={label} to={href} className={className}>
        {label}
      </Link>
    )

  return (
    <>
      <nav className="fixed inset-x-0 top-[var(--sf-announce,0px)] z-50 border-b border-gray-100 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 sm:h-20 sm:px-8 lg:gap-10 lg:px-10">
          <Link to="/" className="shrink-0" aria-label={name}>
            {brand}
          </Link>
          <div className="ml-auto hidden items-center gap-8 text-[15px] font-semibold text-gray-600 lg:flex">
            {links.map(([label, href]) => linkTag(label, href, 'hover:text-gray-900'))}
          </div>
          <button type="button" onClick={toggleCart} className="relative ml-auto p-2 text-gray-800 lg:ml-0" aria-label="Cart">
            <ShoppingBagIcon className="h-6 w-6" />
            {count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-[11px] font-bold text-white">{count}</span>}
          </button>
          {linkTag('Get a free quote', quote, 'hidden rounded-lg bg-gray-900 px-6 py-3.5 text-[15px] font-bold text-white hover:opacity-90 sm:block')}
          <button type="button" onClick={() => setOpen((v) => !v)} className="p-2 text-gray-800 lg:hidden" aria-label="Menu" aria-expanded={open}>
            {open ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
          </button>
        </div>
        {open && (
          <div className="border-t border-gray-100 bg-white px-5 pb-6 pt-2 lg:hidden">
            {links.map(([label, href]) => linkTag(label, href, 'block border-b border-gray-100 py-4 text-lg font-semibold text-gray-900'))}
            {linkTag('Get a free quote', quote, 'mt-5 block rounded-lg bg-blue-600 py-4 text-center font-bold text-white')}
          </div>
        )}
      </nav>
      {/* Room for the fixed bar */}
      <div className="h-16 sm:h-20" aria-hidden="true" />
    </>
  )
}

export default ServicesNav
