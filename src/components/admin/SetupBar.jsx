import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CheckCircleIcon, XMarkIcon, ArrowRightIcon } from '@heroicons/react/24/solid'
import { getSetup } from '../../services/storeService'
import { useStoreStatus } from '../../hooks/useStoreStatus'

// Guided setup: a bar along the bottom of the admin that walks the merchant
// through the setup checklist one page at a time. When a step is done it says
// so and offers "Continue" straight to the next one, so nobody has to go back
// to the dashboard between steps.
//
// It starts when the merchant clicks "Start setup" or "Go" on the checklist
// and remembers where they are for this browser tab (sessionStorage).

const KEY = 'ehistore-setup-guide'

// What each finished step looks like in the bar
const DONE_TEXT = {
  logo: 'Logo added',
  products: 'First product added',
  samples: 'Sample products sorted',
  contact: 'Contact details saved',
  payments: 'Payments set up',
  theme: 'Design updated',
}

// Where a step is done. Steps without their own page are done on the dashboard.
export const stepLink = (step) => step?.link || '/admin'

export function readGuide() {
  try {
    const g = JSON.parse(sessionStorage.getItem(KEY) || 'null')
    return g && g.on ? { on: true, active: g.active || null, skipped: Array.isArray(g.skipped) ? g.skipped : [] } : null
  } catch {
    return null
  }
}

function writeGuide(guide) {
  try {
    if (guide) sessionStorage.setItem(KEY, JSON.stringify(guide))
    else sessionStorage.removeItem(KEY)
  } catch {
    // private mode: the bar just won't remember across reloads
  }
  window.dispatchEvent(new Event('setup-guide'))
}

// Start (or move) the guide to a step; null = the first one not done
export function startGuide(stepId = null) {
  const current = readGuide()
  writeGuide({ on: true, active: stepId, skipped: current?.skipped || [] })
}

// What the bar shows, worked out from the checklist and the guide.
//   { kind: 'working', step, number, total }   the step being done now
//   { kind: 'done', step, next }                 just finished; next may be null
//   { kind: 'finished' }                         nothing left
export function guideView(setup, guide) {
  if (!setup || !guide) return null
  const steps = setup.steps || []
  const total = steps.length
  const pending = (s) => !s.done && !guide.skipped.includes(s.id)
  const active = steps.find((s) => s.id === guide.active) || steps.find(pending) || null
  if (!active) return { kind: 'finished', published: Boolean(setup.published) }

  // the next step after this one that still needs doing (wrapping round, so a
  // step skipped earlier isn't offered again)
  const at = steps.indexOf(active)
  const after = [...steps.slice(at + 1), ...steps.slice(0, at)]
  const next = after.find(pending) || null

  if (active.done) return { kind: 'done', step: active, next }
  return { kind: 'working', step: active, next, number: at + 1, total }
}

function SetupBar() {
  const location = useLocation()
  const navigate = useNavigate()
  const status = useStoreStatus()
  const [guide, setGuide] = useState(readGuide)
  const [setup, setSetup] = useState(null)
  const [copied, setCopied] = useState(false)

  const refresh = useCallback(() => {
    getSetup().then(setSetup).catch(() => {})
  }, [])

  // follow the guide when the checklist starts or moves it
  useEffect(() => {
    const onChange = () => setGuide(readGuide())
    window.addEventListener('setup-guide', onChange)
    return () => window.removeEventListener('setup-guide', onChange)
  }, [])

  // fresh checklist on every page change while guiding
  useEffect(() => {
    if (guide) refresh()
  }, [guide, location.pathname, refresh])

  const view = guideView(setup, guide)

  // While a step is being worked on, notice the moment it's done (a logo
  // saved, a product added) without the merchant doing anything else
  const working = view?.kind === 'working'

  // pin the step being worked on, so finishing it shows "done" before moving on
  const workingId = working ? view.step.id : null
  useEffect(() => {
    if (workingId && guide && guide.active !== workingId) {
      const g = { ...guide, active: workingId }
      writeGuide(g)
      setGuide(g)
    }
  }, [workingId, guide])
  useEffect(() => {
    if (!working) return undefined
    const timer = setInterval(refresh, 4000)
    window.addEventListener('focus', refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [working, refresh])

  if (!guide || !view) return null

  const exit = () => {
    writeGuide(null)
    setGuide(null)
  }
  const goTo = (step) => {
    writeGuide({ ...guide, active: step.id })
    setGuide({ ...guide, active: step.id })
    navigate(stepLink(step))
  }
  const skip = (step) => {
    const g = { ...guide, active: null, skipped: [...new Set([...guide.skipped, step.id])] }
    writeGuide(g)
    setGuide(g)
    const next = view.next
    if (next) navigate(stepLink(next))
  }

  const shopUrl = status?.manage?.url || ''
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shopUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard blocked: the link is still on screen to copy by hand
    }
  }

  const onStepPage = view.step && location.pathname === stepLink(view.step).split('?')[0]

  return (
    <>
      {/* room so the bar never covers the bottom of the page */}
      <div className="h-24" aria-hidden="true" />
      <div role="region" aria-label="Guided setup" className="fixed inset-x-0 bottom-0 z-30 border-t border-indigo-200 bg-white/95 shadow-[0_-4px_20px_rgba(18,20,43,0.08)] backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          {view.kind === 'working' && (
            <>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wide text-indigo-700">
                  Step {view.number} of {view.total}
                </p>
                <p className="truncate text-sm font-semibold text-gray-900">{view.step.label}</p>
              </div>
              {!onStepPage && (
                <button type="button" onClick={() => goTo(view.step)} className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800">
                  Open
                </button>
              )}
              <button type="button" onClick={() => skip(view.step)} className="text-sm font-medium text-gray-600 hover:underline">
                Skip for now
              </button>
            </>
          )}

          {view.kind === 'done' && (
            <>
              <CheckCircleIcon className="h-6 w-6 shrink-0 text-green-600" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-900">{DONE_TEXT[view.step.id] || 'Done'} ✓</p>
                {view.next && <p className="truncate text-xs text-gray-500">Next: {view.next.label}</p>}
              </div>
              {view.next ? (
                <button type="button" onClick={() => goTo(view.next)} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800">
                  Continue <ArrowRightIcon className="h-4 w-4" />
                </button>
              ) : (
                <button type="button" onClick={() => {
                    const g = { ...guide, active: '__end' }
                    writeGuide(g)
                    setGuide(g)
                  }} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800">
                  Finish <ArrowRightIcon className="h-4 w-4" />
                </button>
              )}
            </>
          )}

          {view.kind === 'finished' && (
            <>
              <CheckCircleIcon className="h-6 w-6 shrink-0 text-green-600" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-900">{view.published ? 'All set! Share your shop' : 'All set! Publish your shop to go live'}</p>
                {view.published && shopUrl && <p className="truncate text-xs text-gray-500">{shopUrl}</p>}
              </div>
              {view.published && shopUrl ? (
                <>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`My shop is open! Have a look: ${shopUrl}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                  >
                    WhatsApp
                  </a>
                  <button type="button" onClick={copy} className="rounded-lg border px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50">
                    {copied ? 'Copied' : 'Copy link'}
                  </button>
                </>
              ) : (
                <Link to="/admin" onClick={exit} className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700">
                  Go to Publish
                </Link>
              )}
            </>
          )}

          <button type="button" onClick={exit} aria-label="Close guided setup" className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
    </>
  )
}

export default SetupBar
