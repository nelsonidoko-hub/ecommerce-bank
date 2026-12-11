import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { platformUrl, shopHref } from '../../utils/storeContext'
import { useStoreStatus } from '../../hooks/useStoreStatus'
import BrandMark from '../../components/BrandMark'

import {
  Squares2X2Icon,
  QuestionMarkCircleIcon,
  ShoppingBagIcon,
  ClipboardDocumentListIcon,
  UsersIcon,
  FolderIcon,
  PhotoIcon,
  ArrowLeftOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  ArrowTopRightOnSquareIcon,
  VideoCameraIcon,
  Cog6ToothIcon,
  TicketIcon,
  CalendarDaysIcon,
  EnvelopeIcon,
  DocumentTextIcon,
  CreditCardIcon,
  SwatchIcon,
  BanknotesIcon,
  GlobeAltIcon,
  BuildingStorefrontIcon,
} from '@heroicons/react/24/outline'
import SetupBar from '../../components/admin/SetupBar'
import { useSettings } from '../../hooks/useSettings'
import InstallPrompt from '../../components/InstallPrompt'

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/admin', icon: Squares2X2Icon, end: true },
  { label: 'Products', to: '/admin/products', icon: ShoppingBagIcon },
  { label: 'Categories', to: '/admin/categories', icon: FolderIcon },
  { label: 'Logo Settings', to: '/admin/logo', icon: PhotoIcon },
  { label: 'Orders', to: '/admin/orders', icon: ClipboardDocumentListIcon },
  { label: 'Customers', to: '/admin/customers', icon: UsersIcon },
  { label: 'Hero Banner', to: '/admin/hero', icon: VideoCameraIcon },
  { label: 'Builder', to: '/admin/builder', icon: SwatchIcon },
  { label: 'Discounts', to: '/admin/discounts', icon: TicketIcon },
  { label: 'Bookings', to: '/admin/bookings', icon: CalendarDaysIcon },
  { label: 'Newsletter', to: '/admin/newsletter', icon: EnvelopeIcon },
  { label: 'Pages', to: '/admin/pages', icon: DocumentTextIcon },
  { label: 'Payments', to: '/admin/payments', icon: CreditCardIcon },
  { label: 'Billing', to: '/admin/billing', icon: BanknotesIcon },
  { label: 'Domain', to: '/admin/domain', icon: GlobeAltIcon },
  { label: 'Market Square', to: '/admin/market', icon: BuildingStorefrontIcon },
  { label: 'Settings', to: '/admin/settings', icon: Cog6ToothIcon },
]

// A line at the top of every admin page when the plan needs attention
export function BillingBanner({ manage }) {
  if (!manage) return null
  const until = manage.until ? new Date(manage.until) : null
  const daysLeft = until ? Math.max(0, Math.ceil((until - Date.now()) / 86400000)) : null
  const date = until?.toLocaleDateString('en-NG', { day: 'numeric', month: 'long' })
  let text = ''
  let tone = 'border-amber-200 bg-amber-50 text-amber-900'
  if (manage.state === 'trial' && daysLeft !== null && daysLeft <= 3) {
    text = `Your free trial ends ${daysLeft === 0 ? 'today' : `in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`}. After that you move to the Free plan (20 products, 5 templates).`
  } else if (manage.state === 'grace') {
    text = `Your payment is overdue. Your shop moves to the Free plan on ${date} unless you pay.`
  } else if (manage.state === 'free') {
    text = 'You are on the Free plan. Upgrade to show more products and use every template.'
    tone = 'border-indigo-200 bg-indigo-50 text-indigo-900'
  }
  if (!text) return null
  return (
    <div className={`-mx-4 -mt-4 mb-4 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-sm sm:-mx-6 sm:-mt-6 sm:mb-6 sm:px-6 ${tone}`}>
      <span>{text}</span>
      <Link to="/admin/billing" className="font-semibold underline">Go to billing</Link>
    </div>
  )
}

function AdminLayout() {
  const storeStatus = useStoreStatus()
  // Loads the shop's settings, so every admin page shows prices in its currency
  const { settings: shopSettings } = useSettings()
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  function isActive(item) {
    return item.end
      ? location.pathname === item.to
      : location.pathname === item.to ||
          location.pathname.startsWith(`${item.to}/`)
  }

  function handleLogout() {
    logout()
    setSidebarOpen(false)
    navigate('/login', { replace: true })
  }

  const currentPage =
    NAV_ITEMS.find(isActive)?.label || 'Admin'

  const SidebarContent = (
    <div className="flex h-full flex-col">
      {/* Sidebar branding */}
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
        <Link to="/admin" aria-label="Dashboard home" className="flex min-w-0 items-center gap-2.5">
          <BrandMark className="h-8 w-8 shrink-0" dark />
          <span className="min-w-0">
            <span className="block truncate font-brand text-base font-extrabold text-white">{storeStatus?.name || 'Your shop'}</span>
            <span className="block text-xs text-indigo-200">Admin</span>
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
        aria-label="Admin navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = isActive(item)

          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? 'bg-indigo-700 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Bottom actions */}
      <div className="space-y-1 border-t border-white/10 px-3 pb-4 pt-4">
        <a
          href={shopHref('/')}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowTopRightOnSquareIcon className="h-5 w-5 shrink-0" />
          View Storefront
        </a>

        {/* Back to the platform site, where a merchant sees all their shops */}
        <a
          href={platformUrl('/dashboard')}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <Squares2X2Icon className="h-5 w-5 shrink-0" />
          All my shops
        </a>

        {/* Help from the platform team */}
        <a
          href={platformUrl('/support')}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <QuestionMarkCircleIcon className="h-5 w-5 shrink-0" />
          Help &amp; support
        </a>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-300 transition hover:bg-red-600 hover:text-white"
        >
          <ArrowLeftOnRectangleIcon className="h-5 w-5 shrink-0" />
          Logout
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F6F5FA] font-ui">
      {/* Merchants can install their admin as an app on their phone */}
      <InstallPrompt admin name={shopSettings?.storeName || 'shop'} />
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-ink lg:flex">
        {SidebarContent}
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close sidebar"
            className="absolute inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />

          <aside className="absolute inset-y-0 left-0 w-64 bg-ink shadow-xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
              className="absolute right-[-44px] top-4 rounded-r-lg bg-ink p-2 text-white"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>

            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="-ml-1.5 rounded-md p-1.5 text-gray-600 hover:bg-gray-100 lg:hidden"
            >
              <Bars3Icon className="h-6 w-6" />
            </button>

            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold text-gray-900 sm:text-lg">
                {currentPage}
              </h1>
              <p className="hidden text-xs text-gray-500 sm:block">
                {storeStatus?.name || 'Shop'} admin
              </p>
            </div>
          </div>

          {/* Admin profile */}
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-700 text-sm font-semibold text-white">
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>

            <div className="hidden sm:block">
              <p className="max-w-40 truncate text-sm font-medium text-gray-800">
                {user?.name || 'Administrator'}
              </p>
              <p className="text-xs capitalize text-gray-500">
                {user?.role || 'Admin'}
              </p>
            </div>
          </div>
        </header>

        {/* Nested admin page */}
        <main className="min-h-[calc(100vh-4rem)] p-4 sm:p-6">
          <BillingBanner manage={storeStatus?.manage} />
          <Outlet />
          <SetupBar />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout