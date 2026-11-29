import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import NewsletterSignup from '../NewsletterSignup'
import { getBookingInfo } from '../../services/bookingService'
import { minutes, naira } from '../../utils/bookingFormat'

// Shown only while the owner has the newsletter switched on
export function NewsletterSection({ data, features, isPreview }) {
  const n = features?.newsletter
  if (!n?.enabled) {
    return isPreview ? (
      <p className="mx-6 mb-16 rounded-md border border-dashed border-gray-300 p-4 text-center text-sm text-gray-500">
        Switch on the newsletter in Admin → Newsletter to show this section.
      </p>
    ) : null
  }
  return (
    <section className="mx-6 mb-16 rounded-2xl bg-blue-50 px-6 py-12 md:mx-10">
      <NewsletterSignup heading={data.heading || n.heading} text={data.text || n.text} buttonLabel={data.buttonLabel || n.buttonLabel} />
    </section>
  )
}

// The bookable services, each with a button straight to its calendar
export function BookingSection({ data, features, isPreview }) {
  const on = features?.bookings?.enabled
  const [services, setServices] = useState([])
  useEffect(() => {
    if (!on) return
    let live = true
    getBookingInfo()
      .then((info) => live && setServices((info.services || []).slice(0, 6)))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [on])

  if (!on) {
    return isPreview ? (
      <p className="mx-6 mb-16 rounded-md border border-dashed border-gray-300 p-4 text-center text-sm text-gray-500">
        Switch on bookings in Admin → Bookings to show this section.
      </p>
    ) : null
  }
  const label = data.buttonLabel || features.bookings.label || 'Book now'
  return (
    <section className="mx-6 mb-16 md:mx-10">
      <div className="text-center">
        {data.title && <h2 className="font-poppins text-2xl font-semibold text-gray-900 md:text-3xl">{data.title}</h2>}
        {data.text && <p className="mx-auto mt-2 max-w-2xl text-gray-600">{data.text}</p>}
      </div>
      {services.length > 0 && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <div key={s._id} className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
              {s.image && <img src={s.image} alt="" className="aspect-[16/9] w-full object-cover" />}
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-poppins text-lg font-semibold text-gray-900">{s.name}</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {minutes(s.duration)}
                  {s.price > 0 && ` · ${naira(s.price)}${s.priceNote ? ` ${s.priceNote}` : ''}`}
                </p>
                {s.description && <p className="mt-2 flex-1 text-sm text-gray-600">{s.description}</p>}
                <Link to={`/book?service=${s._id}`} className="mt-4 inline-flex justify-center rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                  {label}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
      {services.length === 0 && (
        <div className="mt-6 text-center">
          <Link to="/book" className="inline-flex rounded-md bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700">{label}</Link>
        </div>
      )}
    </section>
  )
}
