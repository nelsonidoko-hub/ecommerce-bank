import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getMyBooking, cancelMyBooking } from '../services/bookingService'
import { clock, longDate, minutes, naira, STATUS } from '../utils/bookingFormat'
import Spinner from '../components/Spinner'

// The customer's booking, from the link in their email: see it, cancel it
export default function BookingView() {
  const { reference } = useParams()
  const [params] = useSearchParams()
  const t = params.get('t') || ''
  const [booking, setBooking] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [asking, setAsking] = useState(false)

  useEffect(() => {
    getMyBooking(reference, t)
      .then(setBooking)
      .catch(() => setError("We couldn't find that booking. Check the link in your email."))
  }, [reference, t])

  const cancel = async () => {
    setBusy(true)
    setError('')
    try {
      setBooking(await cancelMyBooking(reference, t))
      setAsking(false)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel. Please contact the shop.')
    } finally {
      setBusy(false)
    }
  }

  if (!booking && !error) return <div className="flex justify-center py-32"><Spinner /></div>
  const status = booking && STATUS[booking.status]
  return (
    <div className="mx-auto max-w-lg px-6 pb-24 pt-32">
      <h1 className="font-poppins text-2xl font-semibold text-gray-900">Your booking</h1>
      {error && <p role="alert" className="mt-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {booking && (
        <div className="mt-6 rounded-xl border border-gray-200 p-6">
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>{status.label}</span>
          <p className="mt-4 text-lg font-semibold text-gray-900">{booking.serviceName}</p>
          <p className="mt-1 text-gray-700">{longDate(booking.date)} at {clock(booking.time)}</p>
          <p className="text-sm text-gray-500">
            {minutes(booking.duration)}
            {booking.kind === 'seats' && ` · for ${booking.partySize}`}
            {booking.price > 0 && ` · ${naira(booking.kind === 'seats' ? booking.price * booking.partySize : booking.price)}`}
          </p>
          <p className="mt-4 text-sm text-gray-500">Reference <b className="text-gray-900">{booking.reference}</b> · {booking.customer?.name}</p>

          {booking.canCancel && !asking && (
            <button type="button" onClick={() => setAsking(true)} className="mt-6 text-sm font-semibold text-red-600 hover:underline">
              Cancel this booking
            </button>
          )}
          {asking && (
            <div className="mt-6 rounded-lg bg-red-50 p-4">
              <p className="text-sm text-red-800">Cancel your booking? This can't be undone.</p>
              <div className="mt-3 flex gap-3">
                <button type="button" disabled={busy} onClick={cancel} className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
                  {busy ? 'Cancelling…' : 'Yes, cancel'}
                </button>
                <button type="button" onClick={() => setAsking(false)} className="rounded-md px-4 py-2 text-sm text-gray-700 hover:bg-white">Keep it</button>
              </div>
            </div>
          )}
          {!booking.canCancel && ['pending', 'confirmed'].includes(booking.status) && (
            <p className="mt-6 text-sm text-gray-500">To change or cancel now, please contact the shop.</p>
          )}
        </div>
      )}
      <Link to="/book" className="mt-6 inline-block text-sm text-blue-600 hover:underline">Make another booking</Link>
    </div>
  )
}
