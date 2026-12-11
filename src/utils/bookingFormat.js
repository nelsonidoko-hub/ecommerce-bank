import { formatMoney } from './money'
// How bookings read on screen: "Tuesday, 8 December" and "10:30 AM"
export const longDate = (date) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
export const shortDate = (date) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
export const clock = (time) => {
  const [h, m] = String(time).split(':').map(Number)
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
export const minutes = (n) => (n < 60 ? `${n} min` : `${Math.floor(n / 60)} hr${n >= 120 ? 's' : ''}${n % 60 ? ` ${n % 60} min` : ''}`)
export const naira = (n) => formatMoney(n)
export const addDays = (date, n) => {
  const d = new Date(`${date}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
export const STATUS = {
  pending: { label: 'Waiting to confirm', className: 'bg-amber-100 text-amber-800' },
  confirmed: { label: 'Confirmed', className: 'bg-green-100 text-green-800' },
  cancelled: { label: 'Cancelled', className: 'bg-gray-100 text-gray-600' },
  completed: { label: 'Completed', className: 'bg-blue-100 text-blue-800' },
  no_show: { label: 'No-show', className: 'bg-red-100 text-red-700' },
}
