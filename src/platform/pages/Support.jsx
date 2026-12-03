import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChatBubbleLeftRightIcon, EnvelopeIcon, CheckCircleIcon } from '@heroicons/react/24/outline'
import { getSupportInfo, sendSupportMessage, errorMessage, getAccount } from '../../services/platformService'
import { PLATFORM_NAME, PLATFORM_DOMAIN } from '../../utils/storeContext'

// ehistore.com/support: how to reach us, a contact form, and common answers.
// The email and WhatsApp number come from the server (SUPPORT_EMAIL,
// SUPPORT_WHATSAPP on Render), so they can change without a new deploy.

export const FAQS = [
  ['How much does it cost to start?', `Nothing. Every shop can stay on the Free plan for as long as you like, with up to 20 products and 5 starter templates. Basic and Pro unlock more products, every template and more.`],
  ['Where does my money go when a customer pays?', 'Straight into your own Paystack account. Add your Paystack keys in your shop admin under Payments. We never hold your money.'],
  ['What happens when my trial ends and I have not paid?', 'Your shop stays open on the Free plan. Products over the Free limit are hidden from customers, not deleted, and everything comes back when you choose Basic or Pro.'],
  ['Can I use my own domain, like myshop.com?', 'Yes, on the Pro plan. Buy the domain from any registrar, add it in your shop admin under Domain, and follow the steps shown there. Message us if you get stuck.'],
  ['I forgot my password.', 'Use "Forgot password" on the login page and we will email you a reset link. Check your spam folder if it does not arrive in a few minutes.'],
  ['Can customers book appointments, not just buy products?', 'Yes. Turn on Bookings in your shop admin to take appointments (nails, hair, makeup) or seats (restaurants, events).'],
]

const field = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100'

export const whatsappLink = (number, text = '') => `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`

function Support({ embedded = false }) {
  const account = getAccount()
  const [info, setInfo] = useState(null)
  const [form, setForm] = useState({ name: account?.name || '', email: account?.email || '', topic: '', shop: '', message: '', website: '' })
  const [state, setState] = useState('idle') // idle | sending | sent
  const [error, setError] = useState('')

  useEffect(() => {
    if (!embedded) document.title = `Support | ${PLATFORM_NAME}`
    getSupportInfo()
      .then(setInfo)
      .catch(() => setInfo({ email: `support@${PLATFORM_DOMAIN || 'ehistore.com'}`, whatsapp: '', topics: [], formOn: false }))
  }, [])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setError('')
    setState('sending')
    try {
      await sendSupportMessage({ ...form, topic: form.topic || 'Something else' })
      setState('sent')
    } catch (err) {
      setError(errorMessage(err, "We couldn't send your message. Please email or WhatsApp us instead."))
      setState('idle')
    }
  }

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-700">Support</p>
          <h1 className="mt-2 font-brand text-4xl font-bold text-ink sm:text-5xl">How can we help?</h1>
          <p className="mt-3 max-w-2xl text-lg text-slate-600">
            Questions about your shop, payments or plans? Reach us on WhatsApp or email, or send a message below.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {info?.whatsapp && (
              <a
                href={whatsappLink(info.whatsapp, `Hi ${PLATFORM_NAME}, I need help with my shop.`)}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 hover:border-green-500 hover:shadow-sm"
              >
                <ChatBubbleLeftRightIcon className="h-8 w-8 shrink-0 text-green-600" />
                <span>
                  <span className="block font-semibold text-ink">Chat on WhatsApp</span>
                  <span className="mt-1 block text-sm text-slate-600">The quickest way to reach us.</span>
                  <span className="mt-2 block text-sm font-semibold text-green-700">+{info.whatsapp}</span>
                </span>
              </a>
            )}
            {info?.email && (
              <a href={`mailto:${info.email}`} className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 hover:border-indigo-500 hover:shadow-sm">
                <EnvelopeIcon className="h-8 w-8 shrink-0 text-indigo-700" />
                <span>
                  <span className="block font-semibold text-ink">Email us</span>
                  <span className="mt-1 block text-sm text-slate-600">Best for longer questions or screenshots.</span>
                  <span className="mt-2 block text-sm font-semibold text-indigo-700">{info.email}</span>
                </span>
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-5xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-5">
        <section className="lg:col-span-3" aria-labelledby="contact-form">
          <h2 id="contact-form" className="font-brand text-2xl font-bold text-ink">Send us a message</h2>
          {state === 'sent' ? (
            <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-6">
              <CheckCircleIcon className="h-8 w-8 text-green-600" />
              <p className="mt-3 font-semibold text-green-900">Thanks, your message is on its way.</p>
              <p className="mt-1 text-sm text-green-800">We'll reply to {form.email}. A copy of your message is in your inbox.</p>
            </div>
          ) : info && !info.formOn ? (
            <p className="mt-4 text-slate-600">Our contact form is resting for now. Please reach us on WhatsApp or by email above.</p>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-slate-700">
                  Your name
                  <input required maxLength={80} className={field} value={form.name} onChange={set('name')} />
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  Email
                  <input required type="email" maxLength={254} className={field} value={form.email} onChange={set('email')} />
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-slate-700">
                  What's it about?
                  <select className={field} value={form.topic} onChange={set('topic')}>
                    <option value="">Choose a topic</option>
                    {(info?.topics || []).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  Your shop link <span className="font-normal text-slate-400">(if you have one)</span>
                  <input maxLength={120} className={field} placeholder={`myshop.${PLATFORM_DOMAIN || 'ehistore.com'}`} value={form.shop} onChange={set('shop')} />
                </label>
              </div>
              <label className="block text-sm font-medium text-slate-700">
                Message
                <textarea required minLength={10} maxLength={3000} rows={6} className={field} value={form.message} onChange={set('message')} placeholder="Tell us what happened and what you were trying to do." />
              </label>
              {/* hidden from people; bots fill it in */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={form.website} onChange={set('website')} />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button type="submit" disabled={state === 'sending'} className="rounded-lg bg-indigo-700 px-5 py-2.5 font-semibold text-white hover:bg-indigo-800 disabled:opacity-60">
                {state === 'sending' ? 'Sending…' : 'Send message'}
              </button>
            </form>
          )}
        </section>

        <section className="lg:col-span-2" aria-labelledby="faq">
          <h2 id="faq" className="font-brand text-2xl font-bold text-ink">Common questions</h2>
          <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200">
            {FAQS.map(([q, a]) => (
              <details key={q} className="group p-4">
                <summary className="cursor-pointer list-none font-semibold text-ink marker:hidden">
                  <span className="flex items-start justify-between gap-3">
                    {q}
                    <span className="text-indigo-700 transition group-open:rotate-45">+</span>
                  </span>
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{a}</p>
              </details>
            ))}
          </div>
          { !embedded && (
              <p className="mt-4 text-sm text-slate-500">
                See also our <Link to="/terms" className="underline">Terms</Link> and <Link to="/acceptable-use" className="underline">Acceptable use</Link>.
              </p>
            )
          }
        </section>
      </div>
    </div>
  )
}

export default Support
