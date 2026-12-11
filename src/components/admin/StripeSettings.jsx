import { useState, useEffect } from 'react'
import { getStripeSettings, updateStripeSettings, testStripe } from '../../services/paymentSettingsService'
import { CheckCircleIcon, XCircleIcon, ExclamationTriangleIcon, ShieldCheckIcon, ClipboardDocumentIcon } from '@heroicons/react/24/outline'

// Stripe, for shops selling to the US, Europe and elsewhere. The shop uses its
// OWN Stripe account: money goes straight to it. Like Paystack, keys are saved
// encrypted, only the last 4 characters are shown, and the owner's password is
// needed for any change.

const inputClass = 'border rounded-md p-2 w-full text-sm font-mono disabled:bg-gray-50'

function Saved({ label, info }) {
  if (!info.configured) return null
  return (
    <p className="mb-2 flex items-center justify-between rounded-md border bg-gray-50 px-3 py-2 text-sm">
      <span className="font-mono text-gray-700">
        {label}••••••••{info.last4}
      </span>
      <span className={`text-xs ${info.webhook ? 'text-green-700' : 'text-amber-700'}`}>{info.webhook ? 'Webhook connected' : 'No webhook secret yet'}</span>
    </p>
  )
}

function StripeSettings({ token }) {
  const [status, setStatus] = useState(null)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ mode: 'test', testSecretKey: '', liveSecretKey: '', testWebhookSecret: '', liveWebhookSecret: '', password: '' })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const [copied, setCopied] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  useEffect(() => {
    getStripeSettings(token)
      .then((s) => {
        setStatus(s)
        setForm((f) => ({ ...f, mode: s.mode }))
      })
      .catch((e) => setError(e.response?.data?.message || 'Could not load Stripe settings'))
  }, [token])

  async function save(e) {
    e.preventDefault()
    setMessage(null)
    if (!form.password) return setMessage({ ok: false, text: 'Enter your admin password to confirm this change.' })
    const payload = { password: form.password }
    if (form.mode !== status.mode) payload.mode = form.mode
    for (const k of ['testSecretKey', 'liveSecretKey', 'testWebhookSecret', 'liveWebhookSecret']) if (form[k].trim()) payload[k] = form[k].trim()
    if (payload.mode === 'live' && !window.confirm('Switch Stripe to LIVE mode? Customers will be charged real money.')) return
    setSaving(true)
    try {
      const s = await updateStripeSettings(payload, token)
      setStatus(s)
      setForm({ mode: s.mode, testSecretKey: '', liveSecretKey: '', testWebhookSecret: '', liveWebhookSecret: '', password: '' })
      setMessage({ ok: true, text: 'Saved' })
    } catch (err) {
      setMessage({ ok: false, text: err.response?.data?.message || 'Could not save these settings' })
    } finally {
      setSaving(false)
    }
  }

  async function check() {
    setMessage(null)
    try {
      const r = await testStripe(undefined, token)
      setMessage(r.ok ? { ok: true, text: `Stripe accepted the ${r.mode} key.` } : { ok: false, text: r.message })
    } catch (err) {
      setMessage({ ok: false, text: err.response?.data?.message || 'Could not run the check' })
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(status.webhookUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.alert('Could not copy automatically. Select the address and copy it by hand.')
    }
  }

  if (error) return <p className="text-sm text-red-600">{error}</p>
  if (!status) return <p className="text-sm text-gray-500">Loading Stripe settings...</p>

  const connected = status.activeSource === 'dashboard'
  return (
    <form onSubmit={save} className="flex flex-col gap-5">
      {status.problem && (
        <p className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <ExclamationTriangleIcon className="h-5 w-5 shrink-0" /> {status.problem}
        </p>
      )}
      {!connected ? (
        <p className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <XCircleIcon className="h-5 w-5 shrink-0" /> Stripe isn't connected yet, so customers can't pay by card. Add your secret key below.
        </p>
      ) : status.activeMode === 'live' ? (
        <p className="flex gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-900">
          <ShieldCheckIcon className="h-5 w-5 shrink-0" /> Live mode: Stripe is connected and customers are charged real money.
        </p>
      ) : (
        <p className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <ExclamationTriangleIcon className="h-5 w-5 shrink-0" /> Test mode: no real money moves. Use Stripe's test card 4242 4242 4242 4242 to try it.
        </p>
      )}

      <div className="rounded-xl border bg-white p-5">
        <h3 className="font-semibold text-gray-900">Stripe keys</h3>
        <p className="mb-4 mt-1 text-xs text-gray-500">
          In your Stripe dashboard: Developers → API keys. Use the <b>secret</b> key (sk_...), never the publishable one. Only the last 4 characters are ever shown here.
        </p>
        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          {[
            ['test', 'Test', 'Practice payments. No real money.'],
            ['live', 'Live', 'Real payments from real customers.'],
          ].map(([value, title, text]) => (
            <label key={value} className={`cursor-pointer rounded-lg border p-3 text-sm ${form.mode === value ? 'border-blue-600 bg-blue-50/40' : 'border-gray-200'}`}>
              <span className="flex items-center gap-2 font-medium text-gray-900">
                <input type="radio" name="stripe-mode" checked={form.mode === value} onChange={() => setForm((f) => ({ ...f, mode: value }))} />
                {title}
              </span>
              <span className="ml-6 mt-1 block text-xs text-gray-500">{text}</span>
            </label>
          ))}
        </div>
        <div className="grid gap-4">
          <div>
            <label htmlFor="st-test" className="mb-1 block text-xs font-medium text-gray-600">Test secret key</label>
            <Saved label="sk_test_" info={status.test} />
            <input id="st-test" type="password" autoComplete="off" spellCheck={false} disabled={!status.encryptionReady} className={inputClass} value={form.testSecretKey} onChange={set('testSecretKey')} placeholder="sk_test_..." />
          </div>
          <div>
            <label htmlFor="st-live" className="mb-1 block text-xs font-medium text-gray-600">Live secret key</label>
            <Saved label="sk_live_" info={status.live} />
            <input id="st-live" type="password" autoComplete="off" spellCheck={false} disabled={!status.encryptionReady} className={inputClass} value={form.liveSecretKey} onChange={set('liveSecretKey')} placeholder="sk_live_..." />
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-5">
        <h3 className="font-semibold text-gray-900">Webhook (recommended)</h3>
        <p className="mb-4 mt-1 text-xs text-gray-500">
          Stripe uses this to tell your shop a payment went through, even if the customer closes their browser before coming back.
        </p>
        <div className="flex items-center gap-2">
          <input readOnly aria-label="Stripe webhook address" className={`${inputClass} bg-gray-50`} value={status.webhookUrl} />
          <button type="button" onClick={copy} className="flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
            <ClipboardDocumentIcon className="h-4 w-4" /> {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-gray-600">
          <li>In Stripe: Developers → Webhooks → Add endpoint, and paste the address above.</li>
          <li>Choose the events <b>checkout.session.completed</b> and <b>checkout.session.async_payment_succeeded</b>.</li>
          <li>Copy its <b>Signing secret</b> (whsec_...) and paste it below. Do this in test and in live mode.</li>
        </ol>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="st-wh-test" className="mb-1 block text-xs font-medium text-gray-600">Test signing secret</label>
            <input id="st-wh-test" type="password" autoComplete="off" disabled={!status.encryptionReady} className={inputClass} value={form.testWebhookSecret} onChange={set('testWebhookSecret')} placeholder={status.test.webhook ? 'Saved. Paste a new one to replace it' : 'whsec_...'} />
          </div>
          <div>
            <label htmlFor="st-wh-live" className="mb-1 block text-xs font-medium text-gray-600">Live signing secret</label>
            <input id="st-wh-live" type="password" autoComplete="off" disabled={!status.encryptionReady} className={inputClass} value={form.liveWebhookSecret} onChange={set('liveWebhookSecret')} placeholder={status.live.webhook ? 'Saved. Paste a new one to replace it' : 'whsec_...'} />
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-5">
        <label htmlFor="st-pass" className="mb-1 block text-xs font-medium text-gray-600">Your admin password</label>
        <input id="st-pass" type="password" autoComplete="current-password" className="w-full rounded-md border p-2 text-sm" value={form.password} onChange={set('password')} placeholder="Needed to confirm any change here" />
        <p className="mt-1 text-[11px] text-gray-400">We email the store owner whenever these settings change.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={saving || !status.encryptionReady} className="rounded-md bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
            {saving ? 'Saving...' : 'Save Stripe settings'}
          </button>
          <button type="button" onClick={check} disabled={!connected} className="rounded-md border px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50">
            Check the key in use
          </button>
          {message && (
            <span className={`flex items-center gap-1 text-sm ${message.ok ? 'text-green-700' : 'text-red-600'}`}>
              {message.ok ? <CheckCircleIcon className="h-5 w-5" /> : <XCircleIcon className="h-5 w-5" />} {message.text}
            </span>
          )}
        </div>
      </div>
    </form>
  )
}

export default StripeSettings
