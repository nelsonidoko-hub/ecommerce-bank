import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CalendarDaysIcon, CheckCircleIcon, ClockIcon, UsersIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../context/AuthContext'
import { getBookingInfo, getSlots, createBooking } from '../services/bookingService'
import { clock, longDate, minutes, naira, shortDate } from '../utils/bookingFormat'
import Spinner from '../components/Spinner'

const inputClass = 'w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm'

function Step({ n, title, done, children }) {
  return (
    <section className="border-b border-gray-200 py-6 last:border-0">
      <h2 className="mb-4 flex items-center gap-3 font-poppins text-lg font-semibold text-gray-900">
        <span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm ${done ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}>{n}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

// The customer's booking page: service → day → time → details → done
export default function Book() {
  const { user } = useAuth()
  const [params] = useSearchParams()
  const [info, setInfo] = useState(null)
  const [error, setError] = useState('')
  const [serviceId, setServiceId] = useState(params.get('service') || '')
  const [date, setDate] = useState('')
  const [slots, setSlots] = useState(null)
  const [time, setTime] = useState('')
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: '', partySize: 2, note: '' })
  const [sending, setSending] = useState(false)
  const [booked, setBooked] = useState(null)
  const [showAllDays, setShowAllDays] = useState(false)

  useEffect(() => {
    getBookingInfo()
      .then((data) => {
        setInfo(data)
        if (data.services?.length === 1) setServiceId(data.services[0]._id)
      })
      .catch(() => setError('Could not load bookings. Please refresh the page.'))
  }, [])

  const service = useMemo(() => info?.services?.find((s) => s._id === serviceId), [info, serviceId])

  useEffect(() => {
    setTime('')
    setSlots(null)
    if (!service || !date) return
    let live = true
    getSlots(service._id, date)
      .then((r) => live && setSlots(r.slots))
      .catch(() => live && setSlots([]))
    return () => {
      live = false
    }
  }, [service, date])

  const submit = async (e) => {
    e.preventDefault()
    setSending(true)
    setError('')
    try {
      const body = { service: service._id, date, time, name: form.name, email: form.email, phone: form.phone, note: form.note }
      if (service.kind === 'seats') body.partySize = Number(form.partySize)
      setBooked(await createBooking(body, user?.token))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setError(err.response?.data?.message || 'Could not make the booking. Please try again.')
      // The time may have just gone: show what's left
      if (err.response?.status === 409) getSlots(service._id, date).then((r) => setSlots(r.slots)).catch(() => {})
    } finally {
      setSending(false)
    }
  }

  if (!info && !error) return <div className="flex justify-center py-32"><Spinner /></div>
  if (info && !info.enabled) {
    return (
      <div className="mx-auto max-w-lg px-6 py-32 text-center">
        <CalendarDaysIcon className="mx-auto h-10 w-10 text-gray-400" />
        <p className="mt-4 text-gray-600">This shop isn't taking bookings online right now.</p>
        <Link to="/" className="mt-6 inline-block text-blue-600 hover:underline">Back to the shop</Link>
      </div>
    )
  }

  if (booked) {
    return (
      <div className="mx-auto max-w-lg px-6 pb-24 pt-32 text-center">
        <CheckCircleIcon className="mx-auto h-14 w-14 text-green-600" />
        <h1 className="mt-4 font-poppins text-2xl font-semibold text-gray-900">
          {booked.status === 'confirmed' ? "You're booked!" : 'Request sent'}
        </h1>
        <p className="mt-2 text-gray-600">
          {booked.status === 'confirmed'
            ? 'We have emailed you the details.'
            : "The shop will confirm your booking soon. We'll email you when they do."}
        </p>
        <div className="mt-6 rounded-xl border border-gray-200 p-5 text-left">
          <p className="font-semibold text-gray-900">{booked.serviceName}</p>
          <p className="mt-1 text-gray-600">{longDate(booked.date)} at {clock(booked.time)}</p>
          {booked.kind === 'seats' && <p className="text-gray-600">For {booked.partySize}</p>}
          <p className="mt-3 text-sm text-gray-500">Reference <b className="text-gray-900">{booked.reference}</b></p>
        </div>
        <Link
          to={`/booking/${booked.reference}?t=${booked.manageToken}`}
          className="mt-6 inline-block rounded-md border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-50"
        >
          View or cancel
        </Link>
      </div>
    )
  }

  const days = info?.openDays || []
  const shownDays = showAllDays ? days : days.slice(0, 14)

  return (
    <div className="mx-auto max-w-3xl px-6 pb-24 pt-28">
      <h1 className="font-poppins text-3xl font-semibold text-gray-900">{info?.label || 'Book now'}</h1>
      {info?.intro && <p className="mt-2 whitespace-pre-line text-gray-600">{info.intro}</p>}
      {error && <p role="alert" className="mt-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <Step n={1} title="Choose" done={Boolean(service)}>
        {info?.services?.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {info.services.map((s) => (
              <button
                key={s._id}
                type="button"
                onClick={() => setServiceId(s._id)}
                aria-pressed={s._id === serviceId}
                className={`rounded-xl border p-4 text-left transition ${s._id === serviceId ? 'border-blue-600 ring-2 ring-blue-600/20' : 'border-gray-200 hover:border-gray-400'}`}
              >
                <span className="block font-semibold text-gray-900">{s.name}</span>
                <span className="mt-1 flex flex-wrap gap-x-3 text-sm text-gray-500">
                  <span className="inline-flex items-center gap-1"><ClockIcon className="h-4 w-4" />{minutes(s.duration)}</span>
                  {s.price > 0 && <span>{naira(s.price)}{s.priceNote ? ` ${s.priceNote}` : ''}</span>}
                </span>
                {s.description && <span className="mt-2 block text-sm text-gray-600">{s.description}</span>}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">Nothing to book yet. Please check back soon.</p>
        )}
      </Step>

      {service && (
        <Step n={2} title="Pick a day" done={Boolean(date)}>
          {days.length ? (
            <>
              <div className="flex flex-wrap gap-2">
                {shownDays.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDate(d)}
                    aria-pressed={d === date}
                    className={`min-w-[88px] rounded-lg border px-3 py-2 text-sm ${d === date ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-200 text-gray-800 hover:border-gray-400'}`}
                  >
                    {d === info.today ? 'Today' : shortDate(d)}
                  </button>
                ))}
              </div>
              {days.length > 14 && !showAllDays && (
                <button type="button" onClick={() => setShowAllDays(true)} className="mt-3 text-sm text-blue-600 hover:underline">
                  More days
                </button>
              )}
            </>
          ) : (
            <p className="text-gray-500">No open days at the moment.</p>
          )}
        </Step>
      )}

      {service && date && (
        <Step n={3} title={`Pick a time on ${longDate(date)}`} done={Boolean(time)}>
          {slots === null ? (
            <Spinner />
          ) : slots.length ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {slots.map((s) => (
                <button
                  key={s.time}
                  type="button"
                  onClick={() => setTime(s.time)}
                  aria-pressed={s.time === time}
                  className={`rounded-lg border px-2 py-2.5 text-sm ${s.time === time ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-200 text-gray-800 hover:border-gray-400'}`}
                >
                  {clock(s.time)}
                  {service.kind === 'seats' && <span className="block text-[11px] opacity-75">{s.left} left</span>}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Fully booked that day. Please pick another day.</p>
          )}
        </Step>
      )}

      {service && date && time && (
        <Step n={4} title="Your details" done={false}>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="bk-name" className="mb-1 block text-sm text-gray-700">Name</label>
              <input id="bk-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} autoComplete="name" />
            </div>
            <div>
              <label htmlFor="bk-email" className="mb-1 block text-sm text-gray-700">Email</label>
              <input id="bk-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} autoComplete="email" />
            </div>
            <div>
              <label htmlFor="bk-phone" className="mb-1 block text-sm text-gray-700">Phone</label>
              <input id="bk-phone" type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} autoComplete="tel" />
            </div>
            {service.kind === 'seats' && (
              <div>
                <label htmlFor="bk-party" className="mb-1 flex items-center gap-1 text-sm text-gray-700"><UsersIcon className="h-4 w-4" />How many people</label>
                <select id="bk-party" value={form.partySize} onChange={(e) => setForm({ ...form, partySize: e.target.value })} className={inputClass}>
                  {Array.from({ length: Math.min(service.maxParty, slots?.find((s) => s.time === time)?.left || service.maxParty) }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="sm:col-span-2">
              <label htmlFor="bk-note" className="mb-1 block text-sm text-gray-700">Anything we should know? (optional)</label>
              <textarea id="bk-note" rows={3} maxLength={500} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className={inputClass} />
            </div>
            <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-700 sm:col-span-2">
              <b>{service.name}</b>, {longDate(date)} at {clock(time)}
              {service.price > 0 && <> · {naira(service.kind === 'seats' ? service.price * Number(form.partySize) : service.price)}</>}
              {info.cancelHours > 0 && <span className="mt-1 block text-gray-500">You can cancel online up to {info.cancelHours} hours before.</span>}
            </div>
            <button
              type="submit"
              disabled={sending}
              className="rounded-md bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60 sm:col-span-2"
            >
              {sending ? 'Booking…' : 'Confirm booking'}
            </button>
          </form>
        </Step>
      )}
    </div>
  )
}
