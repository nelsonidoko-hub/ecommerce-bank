import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import SetupChecklist from '../../components/admin/SetupChecklist'
import { getAllOrders } from '../../services/orderService'
import { getProducts } from '../../services/productService'
import { getAllCustomers } from '../../services/authService'
import { getBookings } from '../../services/bookingService'
import { getNewsletterConfig } from '../../services/newsletterService'
import { useSettings } from '../../hooks/useSettings'
import { shopHref } from '../../utils/storeContext'
import { clock, STATUS } from '../../utils/bookingFormat'
import { ArrowTopRightOnSquareIcon, CalendarDaysIcon, ClipboardDocumentIcon } from '@heroicons/react/24/outline'
import { formatMoney } from '../../utils/money'

const naira = (n) => formatMoney(n)
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
const todayKey = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

const ORDER_STATUS = {
  pending: 'bg-amber-100 text-amber-900',
  processing: 'bg-violet-100 text-violet-900',
  shipped: 'bg-indigo-100 text-indigo-900',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-600',
}

function Stat({ label, value, note, noteClass = 'text-gray-500', to }) {
  const body = (
    <>
      <span className="text-sm text-gray-500">{label}</span>
      <strong className="block font-brand text-3xl font-extrabold text-ink">{value}</strong>
      {note && <span className={`text-xs ${noteClass}`}>{note}</span>}
    </>
  )
  const cls = 'block rounded-2xl border border-[#E6E3F3] bg-white p-5'
  return to ? <Link to={to} className={`${cls} transition hover:border-indigo-300`}>{body}</Link> : <div className={cls}>{body}</div>
}

function AdminDashboard() {
  const { user } = useAuth()
  const { settings } = useSettings()
  const bookingsOn = Boolean(settings?.features?.bookings?.enabled)
  const newsletterOn = Boolean(settings?.features?.newsletter?.enabled)

  const [orders, setOrders] = useState([])
  const [productCount, setProductCount] = useState(0)
  const [customerCount, setCustomerCount] = useState(0)
  const [bookings, setBookings] = useState(null)
  const [subscribers, setSubscribers] = useState(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    async function loadStats() {
      try {
        const [orderData, productData, customerData] = await Promise.all([
          getAllOrders(user.token),
          getProducts(),
          getAllCustomers(user.token),
        ])
        setOrders(Array.isArray(orderData) ? orderData : [])
        setProductCount(Array.isArray(productData) ? productData.length : 0)
        setCustomerCount(Array.isArray(customerData) ? customerData.length : 0)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadStats()
  }, [user])

  // Today's bookings and the newsletter count, only when those are switched on
  useEffect(() => {
    if (!bookingsOn) return
    const day = todayKey()
    getBookings({ from: day, to: day }, user.token).then(setBookings).catch(() => setBookings({ items: [], pending: 0 }))
  }, [bookingsOn, user])
  useEffect(() => {
    if (!newsletterOn) return
    getNewsletterConfig(user.token).then((c) => setSubscribers(c.counts?.subscribed ?? 0)).catch(() => {})
  }, [newsletterOn, user])

  const now = new Date()
  const yesterday = new Date(now.getTime() - 86400000)
  const paidOn = (day) => orders.filter((o) => o.isPaid && sameDay(new Date(o.paidAt || o.createdAt), day)).reduce((s, o) => s + (o.totalPrice || 0), 0)
  const salesToday = paidOn(now)
  const salesYesterday = paidOn(yesterday)
  const toHandle = orders.filter((o) => o.status === 'pending' || o.status === 'processing')
  const recentOrders = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)
  const todaysBookings = (bookings?.items || []).filter((b) => b.status !== 'cancelled')
  const waiting = todaysBookings.filter((b) => b.status === 'pending').length

  const shopUrl = shopHref('/')
  let shopLink = ''
  try {
    shopLink = new URL(shopUrl, window.location.href).host
  } catch {
    shopLink = ''
  }
  const copyLink = () => {
    navigator.clipboard?.writeText(new URL(shopUrl, window.location.href).href).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }).catch(() => {})
  }

  const firstName = (user?.name || '').split(' ')[0]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1 basis-72">
          <h2 className="font-brand text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {greeting()}{firstName ? `, ${firstName}` : ''}
          </h2>
          <p className="text-sm text-gray-500">Here's how your shop is doing today.</p>
        </div>
        {shopLink && (
          <span className="flex max-w-full items-center gap-2 rounded-full border border-[#E6E3F3] bg-white py-2 pl-4 pr-2 text-sm text-gray-700">
            <span className="truncate">{shopLink}</span>
            <button type="button" onClick={copyLink} aria-label="Copy shop link" className="rounded-full p-1.5 text-indigo-700 hover:bg-indigo-50">
              <ClipboardDocumentIcon className="h-4 w-4" />
            </button>
            {copied && <span className="text-xs text-green-700">Copied</span>}
          </span>
        )}
        <a href={shopUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-black">
          View shop <ArrowTopRightOnSquareIcon className="h-4 w-4" />
        </a>
      </div>

      {/* What's left before the shop goes live, and the Publish button */}
      <SetupChecklist />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat
          label="Sales today"
          value={loading ? '—' : naira(salesToday)}
          note={loading ? '' : salesYesterday ? `${naira(salesYesterday)} yesterday` : 'Paid orders only'}
          noteClass={salesToday > salesYesterday ? 'text-green-700' : 'text-gray-500'}
        />
        <Stat label="Orders to handle" value={loading ? '—' : toHandle.length} note={`${orders.length} orders in total`} to="/admin/orders" />
        {bookingsOn ? (
          <Stat
            label="Bookings today"
            value={bookings ? todaysBookings.length : '—'}
            note={waiting ? `${waiting} waiting to confirm` : 'All confirmed'}
            noteClass={waiting ? 'text-amber-700' : 'text-gray-500'}
            to="/admin/bookings"
          />
        ) : (
          <Stat label="Products" value={loading ? '—' : productCount} note="in your shop" to="/admin/products" />
        )}
        {newsletterOn ? (
          <Stat label="Newsletter" value={subscribers ?? '—'} note="subscribers" to="/admin/newsletter" />
        ) : (
          <Stat label="Customers" value={loading ? '—' : customerCount} note="with an account" to="/admin/customers" />
        )}
      </div>

      <div className="flex flex-wrap items-start gap-5">
        {/* Recent orders */}
        <section className="min-w-0 flex-[2_1_480px] overflow-hidden rounded-2xl border border-[#E6E3F3] bg-white">
          <div className="flex items-center justify-between px-5 py-4">
            <h3 className="font-brand text-lg font-extrabold text-ink">Recent orders</h3>
            <Link to="/admin/orders" className="text-sm font-semibold text-indigo-700 hover:underline">See all</Link>
          </div>
          {loading ? (
            <p className="px-5 pb-5 text-sm text-gray-500">Loading…</p>
          ) : recentOrders.length === 0 ? (
            <p className="px-5 pb-5 text-sm text-gray-500">No orders yet. Share your shop link to get the first one.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#FAF9FD] text-left text-xs uppercase tracking-wide text-gray-500">
                  <tr><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Status</th></tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order._id} className="border-t border-[#F0EEF7]">
                      <td className="px-5 py-3">
                        <Link to={`/admin/orders`} className="font-medium text-ink hover:text-indigo-700">{order.user?.name || order.shippingAddress?.fullName || 'Customer'}</Link>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</td>
                      <td className="whitespace-nowrap px-5 py-3 font-semibold">{naira(order.totalPrice)}</td>
                      <td className="px-5 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${ORDER_STATUS[order.status] || 'bg-gray-100 text-gray-700'}`}>{order.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Today's bookings, or a nudge to switch them on */}
        <section className="min-w-0 flex-[1_1_300px] rounded-2xl border border-[#E6E3F3] bg-white p-5">
          {bookingsOn ? (
            <>
              <div className="flex items-center justify-between">
                <h3 className="font-brand text-lg font-extrabold text-ink">Today's bookings</h3>
                <Link to="/admin/bookings" className="text-sm font-semibold text-indigo-700 hover:underline">Calendar</Link>
              </div>
              <div className="mt-3 divide-y divide-[#F0EEF7]">
                {todaysBookings.slice(0, 5).map((b) => (
                  <div key={b._id} className="flex items-center gap-3 py-3 text-sm">
                    <strong className="w-16 shrink-0">{clock(b.time)}</strong>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{b.serviceName}{b.kind === 'seats' ? ` · ${b.partySize}` : ''}</span>
                      <span className="block truncate text-gray-500">{b.customer?.name}</span>
                    </span>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS[b.status]?.className}`}>{STATUS[b.status]?.label}</span>
                  </div>
                ))}
                {bookings && !todaysBookings.length && <p className="py-3 text-sm text-gray-500">No bookings today.</p>}
              </div>
              <Link to="/admin/bookings" className="mt-3 block rounded-xl border border-dashed border-indigo-200 py-2.5 text-center text-sm font-semibold text-indigo-700 hover:bg-indigo-50">
                Add a walk-in
              </Link>
            </>
          ) : (
            <div className="flex h-full flex-col gap-3">
              <CalendarDaysIcon className="h-8 w-8 text-indigo-700" />
              <h3 className="font-brand text-lg font-extrabold text-ink">Take bookings too</h3>
              <p className="text-sm text-gray-600">Appointments, tables, fittings or classes: customers pick a time and you confirm.</p>
              <Link to="/admin/bookings" className="mt-auto self-start rounded-full bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800">
                Set up bookings
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default AdminDashboard
