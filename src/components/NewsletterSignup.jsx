import { useState } from 'react'
import { subscribe } from '../services/newsletterService'

// The signup box: on the homepage (as a section) and in the footer.
// compact = the footer's one-line version.
export default function NewsletterSignup({ heading, text, buttonLabel = 'Subscribe', compact = false, dark = false }) {
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('') // hidden; only bots fill it in
  const [state, setState] = useState({ status: 'idle', message: '' })

  const submit = async (e) => {
    e.preventDefault()
    setState({ status: 'sending', message: '' })
    try {
      const r = await subscribe({ email, website })
      setState({ status: 'done', message: r.message })
      setEmail('')
    } catch (error) {
      setState({ status: 'error', message: error.response?.data?.message || 'Could not sign you up. Please try again.' })
    }
  }

  const input = `min-w-0 flex-1 rounded-md border px-3 py-2.5 text-sm ${dark ? 'border-white/30 bg-white/10 text-white placeholder:text-white/60' : 'border-gray-300 bg-white text-gray-900'}`
  return (
    <div className={compact ? '' : 'mx-auto max-w-xl text-center'}>
      {heading && <h3 className={compact ? 'mb-2 text-base font-bold' : 'font-poppins text-2xl font-semibold'}>{heading}</h3>}
      {text && <p className={`${compact ? 'mb-3 text-sm' : 'mt-2'} opacity-80`}>{text}</p>}
      {state.status === 'done' ? (
        <p role="status" className={`${compact ? '' : 'mt-5'} rounded-md bg-green-50 px-4 py-3 text-sm text-green-800`}>{state.message}</p>
      ) : (
        <form onSubmit={submit} className={`${compact ? '' : 'mt-5'} flex gap-2`}>
          <label className="sr-only" htmlFor={compact ? 'nl-footer' : 'nl-section'}>Email address</label>
          <input
            id={compact ? 'nl-footer' : 'nl-section'}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email"
            autoComplete="email"
            className={input}
          />
          <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" />
          <button
            type="submit"
            disabled={state.status === 'sending'}
            className="shrink-0 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {state.status === 'sending' ? '…' : buttonLabel}
          </button>
        </form>
      )}
      {state.status === 'error' && <p role="alert" className="mt-2 text-sm text-red-600">{state.message}</p>}
    </div>
  )
}
