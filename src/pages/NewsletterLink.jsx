import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircleIcon, EnvelopeIcon } from '@heroicons/react/24/outline'
import { confirmSubscription, unsubscribe } from '../services/newsletterService'
import Spinner from '../components/Spinner'

// The two newsletter email links: /newsletter/confirm and /unsubscribe.
// Unsubscribing asks for one click first, because some email apps open links
// by themselves to check them, and that must not unsubscribe anyone.
export default function NewsletterLink({ mode }) {
  const [params] = useSearchParams()
  const token = params.get('t') || ''
  const [state, setState] = useState({ status: mode === 'confirm' ? 'working' : 'ask', message: '' })
  const started = useRef(false)

  const run = async (fn) => {
    setState({ status: 'working', message: '' })
    try {
      const r = await fn(token)
      setState({ status: 'done', message: r.message })
    } catch (error) {
      setState({ status: 'error', message: error.response?.data?.message || 'That link did not work.' })
    }
  }

  useEffect(() => {
    if (mode !== 'confirm' || started.current) return
    started.current = true
    run(confirmSubscription)
  }, [mode]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="mx-auto max-w-md px-6 pb-24 pt-36 text-center">
      {state.status === 'working' && <Spinner />}
      {state.status === 'ask' && (
        <>
          <EnvelopeIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h1 className="mt-4 font-poppins text-2xl font-semibold text-gray-900">Unsubscribe?</h1>
          <p className="mt-2 text-gray-600">You'll stop getting this shop's newsletter.</p>
          <button type="button" onClick={() => run(unsubscribe)} className="mt-6 rounded-md bg-gray-900 px-6 py-3 font-semibold text-white hover:bg-black">
            Unsubscribe me
          </button>
        </>
      )}
      {state.status === 'done' && (
        <>
          <CheckCircleIcon className="mx-auto h-12 w-12 text-green-600" />
          <p className="mt-4 text-lg text-gray-800">{state.message}</p>
        </>
      )}
      {state.status === 'error' && <p role="alert" className="text-red-700">{state.message}</p>}
      <Link to="/" className="mt-8 inline-block text-sm text-blue-600 hover:underline">Back to the shop</Link>
    </div>
  )
}
