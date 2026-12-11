import { useCallback, useEffect, useState } from 'react'
import { CalendarDaysIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../../context/AuthContext'
import {
  getBookingConfig, saveBookingConfig, getServices, saveService, deleteService, getBookings, addBooking, setBookingStatus,
} from '../../services/bookingService'
import { uploadImage } from '../../services/uploadService'
import { addDays, clock, longDate, minutes, naira, STATUS } from '../../utils/bookingFormat'
import { currencySymbol } from '../../utils/money'

const inputClass = 'border rounded-md p-2 w-full text-sm'
const errorOf = (e, fallback) => e.response?.data?.message || fallback
const todayLocal = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const DAYS = [['mon', 'Monday'], ['tue', 'Tuesday'], ['wed', 'Wednesday'], ['thu', 'Thursday'], ['fri', 'Friday'], ['sat', 'Saturday'], ['sun', 'Sunday']]

function Field({ label, id, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs text-gray-500">{label}</label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-gray-400">{hint}</p>}
    </div>
  )
}

// ---------- bookings ----------

const ACTIONS = {
  pending: [['confirmed', 'Confirm'], ['cancelled', 'Decline']],
  confirmed: [['completed', 'Completed'], ['no_show', 'No-show'], ['cancelled', 'Cancel']],
  completed: [['confirmed', 'Undo']],
  no_show: [['confirmed', 'Undo']],
  cancelled: [],
}

function AddBookingForm({ services, token, onDone }) {
  const [form, setForm] = useState({ service: services[0]?._id || '', date: todayLocal(), time: '10:00', name: '', phone: '', email: '', partySize: 1, note: '' })
  const [msg, setMsg] = useState('')
  const service = services.find((s) => s._id === form.service)
  const submit = async (e) => {
    e.preventDefault()
    setMsg('')
    try {
      await addBooking({ ...form, partySize: Number(form.partySize) }, token)
      onDone()
    } catch (err) {
      setMsg(errorOf(err, 'Could not add it'))
    }
  }
  if (!services.length) return <p className="mb-4 text-sm text-gray-600">Add a service first (Services tab).</p>
  return (
    <form onSubmit={submit} className="mb-6 grid gap-3 rounded-lg border bg-gray-50 p-4 sm:grid-cols-3">
      <Field label="Service" id="ab-service">
        <select id="ab-service" className={inputClass} value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}>
          {services.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
        </select>
      </Field>
      <Field label="Day" id="ab-date"><input id="ab-date" type="date" required className={inputClass} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
      <Field label="Time" id="ab-time"><input id="ab-time" type="time" required className={inputClass} value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></Field>
      <Field label="Name" id="ab-name"><input id="ab-name" required className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
      <Field label="Phone" id="ab-phone"><input id="ab-phone" className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
      <Field label="Email (optional, they get a confirmation)" id="ab-email"><input id="ab-email" type="email" className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
      {service?.kind === 'seats' && (
        <Field label="People" id="ab-party"><input id="ab-party" type="number" min={1} max={service.maxParty} className={inputClass} value={form.partySize} onChange={(e) => setForm({ ...form, partySize: e.target.value })} /></Field>
      )}
      <div className="sm:col-span-3">
        <Field label="Note" id="ab-note"><input id="ab-note" className={inputClass} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></Field>
      </div>
      <div className="flex items-center gap-3 sm:col-span-3">
        <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Add booking</button>
        {msg && <span className="text-sm text-red-600">{msg}</span>}
      </div>
    </form>
  )
}

function BookingsTab({ token, services, onPending }) {
  const [range, setRange] = useState({ from: todayLocal(), to: addDays(todayLocal(), 7), status: '' })
  const [data, setData] = useState({ items: [], pending: 0 })
  const [adding, setAdding] = useState(false)
  const [msg, setMsg] = useState('')

  const load = useCallback(() => {
    getBookings(range, token)
      .then((d) => {
        setData(d)
        onPending(d.pending)
      })
      .catch((e) => setMsg(errorOf(e, 'Could not load bookings')))
  }, [range, token, onPending])
  useEffect(() => {
    load()
  }, [load])

  const move = async (b, status) => {
    let note = ''
    if (status === 'cancelled') {
      note = window.prompt(`Cancel ${b.customer.name}'s booking? Add a note for them (optional):`, '')
      if (note === null) return
    }
    setMsg('')
    try {
      await setBookingStatus(b._id, status, note, token)
      load()
    } catch (e) {
      setMsg(errorOf(e, 'Could not change it'))
    }
  }

  const byDay = data.items.reduce((acc, b) => ((acc[b.date] = acc[b.date] || []).push(b), acc), {})
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <Field label="From" id="bk-from"><input id="bk-from" type="date" className={inputClass} value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} /></Field>
        <Field label="To" id="bk-to"><input id="bk-to" type="date" className={inputClass} value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} /></Field>
        <Field label="Show" id="bk-status">
          <select id="bk-status" className={inputClass} value={range.status} onChange={(e) => setRange({ ...range, status: e.target.value })}>
            <option value="">All</option>
            {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </Field>
        <button type="button" onClick={() => setAdding(!adding)} className="ml-auto rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          Add a booking
        </button>
      </div>
      {data.pending > 0 && (
        <p className="mb-4 rounded-md bg-amber-50 px-4 py-2 text-sm text-amber-900">
          {data.pending} booking{data.pending === 1 ? ' is' : 's are'} waiting for you to confirm.
        </p>
      )}
      {adding && <AddBookingForm services={services} token={token} onDone={() => { setAdding(false); load() }} />}
      {msg && <p className="mb-3 text-sm text-red-600">{msg}</p>}
      {Object.keys(byDay).length === 0 && <p className="text-gray-500">No bookings in these days.</p>}
      {Object.entries(byDay).map(([day, list]) => (
        <div key={day} className="mb-6">
          <h3 className="mb-2 font-semibold text-gray-800">{longDate(day)}</h3>
          <div className="space-y-2">
            {list.map((b) => (
              <div key={b._id} className="flex flex-wrap items-center gap-3 rounded-lg border bg-white p-3">
                <span className="w-20 font-semibold">{clock(b.time)}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {b.customer.name}
                    {b.kind === 'seats' && <span className="text-gray-500"> · {b.partySize} people</span>}
                  </p>
                  <p className="text-sm text-gray-500">
                    {b.serviceName} · {minutes(b.duration)}
                    {b.customer.phone && <> · <a href={`tel:${b.customer.phone}`} className="hover:underline">{b.customer.phone}</a></>}
                    {b.customer.email && <> · {b.customer.email}</>}
                  </p>
                  {b.note && <p className="text-sm text-gray-700">“{b.note}”</p>}
                  <p className="text-[11px] text-gray-400">{b.reference}{b.source === 'admin' ? ' · added by you' : ''}</p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-xs ${STATUS[b.status].className}`}>{STATUS[b.status].label}</span>
                <div className="flex gap-1">
                  {ACTIONS[b.status].map(([status, label]) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => move(b, status)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium ${status === 'cancelled' ? 'text-red-600 hover:bg-red-50' : 'border hover:bg-gray-50'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// ---------- services ----------

const emptyService = { _id: null, name: '', description: '', image: '', kind: 'appointment', duration: 60, price: 0, priceNote: '', capacity: 1, maxParty: 10, resource: '', active: true }

function ServicesTab({ token, services, reload }) {
  const [form, setForm] = useState(null)
  const [msg, setMsg] = useState('')
  const save = async (e) => {
    e.preventDefault()
    setMsg('')
    try {
      await saveService(form._id, form, token)
      setForm(null)
      reload()
    } catch (err) {
      setMsg(errorOf(err, 'Could not save'))
    }
  }
  const remove = async (s) => {
    if (!window.confirm(`Delete "${s.name}"?`)) return
    try {
      const r = await deleteService(s._id, token)
      setMsg(r.message || '')
      reload()
    } catch (err) {
      setMsg(errorOf(err, 'Could not delete'))
    }
  }
  const upload = async (file) => {
    try {
      const url = await uploadImage(file, token)
      setForm((f) => ({ ...f, image: url }))
    } catch {
      setMsg('Could not upload the picture')
    }
  }
  const seats = form?.kind === 'seats'

  if (form) {
    return (
      <form onSubmit={save} className="grid max-w-2xl gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Name" id="sv-name"><input id="sv-name" required maxLength={80} className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Gel manicure, Dinner table, Haircut…" /></Field>
        </div>
        <div className="sm:col-span-2">
          <span className="mb-1 block text-xs text-gray-500">Type</span>
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              ['appointment', 'Appointment', 'One customer at a time: nails, hair, barbing, makeup, consultations, repairs.'],
              ['seats', 'Table or seats', 'Groups book places: restaurant tables, events, classes, tours, rides.'],
            ].map(([k, label, hint]) => (
              <label key={k} className={`cursor-pointer rounded-lg border p-3 ${form.kind === k ? 'border-blue-600 ring-2 ring-blue-600/20' : ''}`}>
                <input type="radio" name="kind" className="sr-only" checked={form.kind === k} onChange={() => setForm({ ...form, kind: k })} />
                <span className="block text-sm font-medium">{label}</span>
                <span className="text-xs text-gray-500">{hint}</span>
              </label>
            ))}
          </div>
        </div>
        <Field label="How long (minutes)" id="sv-duration"><input id="sv-duration" type="number" min={5} max={720} className={inputClass} value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} /></Field>
        <Field label={seats ? 'Seats at the same time' : 'Customers at the same time'} id="sv-capacity" hint={seats ? 'e.g. 40 seats in the restaurant' : 'e.g. 2 if two staff do this'}>
          <input id="sv-capacity" type="number" min={1} max={500} className={inputClass} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
        </Field>
        {seats && (
          <Field label="Biggest group per booking" id="sv-party"><input id="sv-party" type="number" min={1} max={500} className={inputClass} value={form.maxParty} onChange={(e) => setForm({ ...form, maxParty: e.target.value })} /></Field>
        )}
        <Field label={`Price in ${currencySymbol()} (0 = don't show)`} id="sv-price"><input id="sv-price" type="number" min={0} className={inputClass} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></Field>
        <Field label="Price note (optional)" id="sv-pnote"><input id="sv-pnote" maxLength={40} className={inputClass} value={form.priceNote} onChange={(e) => setForm({ ...form, priceNote: e.target.value })} placeholder={seats ? 'per person' : 'from'} /></Field>
        <Field label="Shared calendar (optional)" id="sv-res" hint="Services with the same name here can't overlap, e.g. 'Nail desk' for manicure and pedicure done by one person.">
          <input id="sv-res" maxLength={60} className={inputClass} value={form.resource} onChange={(e) => setForm({ ...form, resource: e.target.value })} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Description (optional)" id="sv-desc"><textarea id="sv-desc" rows={3} maxLength={500} className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
        </div>
        <div className="sm:col-span-2">
          <span className="mb-1 block text-xs text-gray-500">Picture (optional)</span>
          {form.image && <img src={form.image} alt="" className="mb-2 h-32 rounded-md object-cover" />}
          <label className="inline-block cursor-pointer rounded-md border px-3 py-2 text-sm hover:bg-gray-50">
            Upload
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
          {form.image && <button type="button" onClick={() => setForm({ ...form, image: '' })} className="ml-3 text-sm text-gray-500 hover:text-red-600">Remove</button>}
        </div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Customers can book this
        </label>
        {msg && <p className="text-sm text-red-600 sm:col-span-2">{msg}</p>}
        <div className="flex gap-2 sm:col-span-2">
          <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Save</button>
          <button type="button" onClick={() => setForm(null)} className="px-3 py-2 text-sm text-gray-500">Cancel</button>
        </div>
      </form>
    )
  }

  return (
    <div>
      <button type="button" onClick={() => { setForm(emptyService); setMsg('') }} className="mb-4 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
        Add a service
      </button>
      {msg && <p className="mb-3 text-sm text-gray-700">{msg}</p>}
      <div className="space-y-2">
        {services.map((s) => (
          <div key={s._id} className="flex items-center gap-3 rounded-lg border bg-white p-3">
            {s.image ? <img src={s.image} alt="" className="h-12 w-12 rounded object-cover" /> : <CalendarDaysIcon className="h-12 w-12 rounded bg-gray-100 p-3 text-gray-400" />}
            <div className="min-w-0 flex-1">
              <p className="font-medium">{s.name} {!s.active && <span className="text-xs text-gray-400">(hidden)</span>}</p>
              <p className="text-sm text-gray-500">
                {minutes(s.duration)} · {s.kind === 'seats' ? `${s.capacity} seats, groups up to ${s.maxParty}` : `${s.capacity} at a time`}
                {s.price > 0 && ` · ${naira(s.price)}${s.priceNote ? ` ${s.priceNote}` : ''}`}
                {s.resource && ` · calendar: ${s.resource}`}
              </p>
            </div>
            <button type="button" aria-label={`Edit ${s.name}`} onClick={() => setForm({ ...emptyService, ...s })} className="text-gray-500 hover:text-gray-900"><PencilIcon className="h-4 w-4" /></button>
            <button type="button" aria-label={`Delete ${s.name}`} onClick={() => remove(s)} className="text-gray-400 hover:text-red-600"><TrashIcon className="h-4 w-4" /></button>
          </div>
        ))}
        {!services.length && <p className="text-gray-500">No services yet. Add what customers can book.</p>}
      </div>
    </div>
  )
}

// ---------- settings ----------

function SettingsTab({ token, config, onSaved }) {
  const [form, setForm] = useState(config)
  const [dayOff, setDayOff] = useState('')
  const [msg, setMsg] = useState('')
  useEffect(() => setForm(config), [config])
  const save = async (patch = {}) => {
    setMsg('')
    try {
      onSaved(await saveBookingConfig({ ...form, ...patch }, token))
      setMsg('Saved')
    } catch (e) {
      setMsg(errorOf(e, 'Could not save'))
    }
  }
  const num = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) })

  return (
    <div className="max-w-2xl space-y-6">
      <label className="flex items-start gap-3 rounded-lg border p-4">
        <input type="checkbox" className="mt-1" checked={Boolean(form.enabled)} onChange={(e) => save({ enabled: e.target.checked })} />
        <span>
          <span className="block font-medium">Bookings are {form.enabled ? 'on' : 'off'}</span>
          <span className="text-sm text-gray-500">Adds a booking page to your shop and a link in the menu. Add a "Bookings" section in the Builder to show your services on the homepage.</span>
        </span>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Button and menu text" id="bs-label"><input id="bs-label" maxLength={30} className={inputClass} value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Book now, Reserve a table…" /></Field>
        <Field label="Time between start times (minutes)" id="bs-step"><input id="bs-step" type="number" min={5} max={240} className={inputClass} {...num('step')} /></Field>
        <Field label="Notice needed (hours)" id="bs-lead" hint="0 = customers can book for right now"><input id="bs-lead" type="number" min={0} className={inputClass} {...num('leadHours')} /></Field>
        <Field label="How many days ahead" id="bs-ahead"><input id="bs-ahead" type="number" min={1} max={365} className={inputClass} {...num('maxDaysAhead')} /></Field>
        <Field label="Customers can cancel online up to (hours before)" id="bs-cancel"><input id="bs-cancel" type="number" min={0} className={inputClass} {...num('cancelHours')} /></Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Intro on the booking page (optional)" id="bs-intro"><textarea id="bs-intro" rows={3} maxLength={600} className={inputClass} value={form.intro} onChange={(e) => setForm({ ...form, intro: e.target.value })} placeholder="Please arrive 5 minutes early. Pay at the shop." /></Field>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.autoConfirm} onChange={(e) => setForm({ ...form, autoConfirm: e.target.checked })} />
        Confirm bookings straight away (untick to approve each one yourself)
      </label>

      <div>
        <h3 className="mb-2 font-semibold">Booking hours</h3>
        <div className="divide-y rounded-lg border">
          {DAYS.map(([d, name]) => (
            <div key={d} className="flex flex-wrap items-center gap-3 p-3 text-sm">
              <span className="w-28 font-medium">{name}</span>
              <label className="flex items-center gap-1">
                <input type="checkbox" checked={!form[`${d}Closed`]} onChange={(e) => setForm({ ...form, [`${d}Closed`]: !e.target.checked })} /> Open
              </label>
              {!form[`${d}Closed`] && (
                <>
                  <input aria-label={`${name} opens`} type="time" className="rounded border p-1" value={form[`${d}Open`]} onChange={(e) => setForm({ ...form, [`${d}Open`]: e.target.value })} />
                  <span>to</span>
                  <input aria-label={`${name} closes`} type="time" className="rounded border p-1" value={form[`${d}Close`]} onChange={(e) => setForm({ ...form, [`${d}Close`]: e.target.value })} />
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 font-semibold">Days off</h3>
        <div className="flex gap-2">
          <input aria-label="Day off" type="date" className="rounded-md border p-2 text-sm" value={dayOff} onChange={(e) => setDayOff(e.target.value)} />
          <button
            type="button"
            disabled={!dayOff}
            onClick={() => {
              setForm({ ...form, closedDates: [...new Set([...(form.closedDates || []), dayOff])].sort() })
              setDayOff('')
            }}
            className="rounded-md border px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            Add
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {(form.closedDates || []).map((d) => (
            <span key={d} className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-sm">
              {longDate(d)}
              <button type="button" aria-label={`Remove ${d}`} onClick={() => setForm({ ...form, closedDates: form.closedDates.filter((x) => x !== d) })} className="text-gray-500 hover:text-red-600">×</button>
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="button" onClick={() => save()} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Save</button>
        {msg && <span className="text-sm text-gray-600">{msg}</span>}
      </div>
    </div>
  )
}

export default function AdminBookings() {
  const { user } = useAuth()
  const [tab, setTab] = useState('bookings')
  const [config, setConfig] = useState(null)
  const [services, setServices] = useState([])
  const [pending, setPending] = useState(0)
  const [error, setError] = useState('')

  const loadServices = useCallback(() => getServices(user.token).then(setServices).catch(() => {}), [user.token])
  useEffect(() => {
    getBookingConfig(user.token)
      .then((c) => {
        setConfig(c)
        // A first visit goes where the setup starts
        if (!c.enabled) setTab('settings')
      })
      .catch((e) => setError(errorOf(e, 'Could not load bookings')))
    loadServices()
  }, [user.token, loadServices])

  const tabs = [['bookings', pending ? `Bookings (${pending})` : 'Bookings'], ['services', 'Services'], ['settings', 'Settings']]
  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <CalendarDaysIcon className="h-7 w-7 text-blue-600" />
        <div>
          <h1 className="text-2xl font-bold">Bookings</h1>
          <p className="text-sm text-gray-500">Appointments, table reservations, seats, classes: anything customers book a time for.</p>
        </div>
      </div>
      {error && <p className="mb-4 text-red-600">{error}</p>}
      {config && !config.enabled && tab !== 'settings' && (
        <p className="mb-4 rounded-md bg-amber-50 px-4 py-2 text-sm text-amber-900">Bookings are off. Switch them on in Settings when your services are ready.</p>
      )}
      <div className="mb-6 flex gap-1 border-b" role="tablist">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${tab === id ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'bookings' && <BookingsTab token={user.token} services={services} onPending={setPending} />}
      {tab === 'services' && <ServicesTab token={user.token} services={services} reload={loadServices} />}
      {tab === 'settings' && config && <SettingsTab token={user.token} config={config} onSaved={setConfig} />}
    </div>
  )
}
