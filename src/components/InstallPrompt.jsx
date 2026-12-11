import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { XMarkIcon, ArrowDownTrayIcon, ArrowUpOnSquareIcon } from '@heroicons/react/24/outline'
import { canInstall, onInstallChange, promptInstall, isInstalled, isIOS } from '../pwa'

// "Get the app": a small card offering to install the shop (or its admin)
// on the phone's home screen. Shoppers see it from their second visit, never
// during checkout; merchants see it in their admin. Closing it hides it for
// 30 days. iPhones have no install button, so they get the two taps instead.

const DAY = 864e5
const read = (k) => {
  try {
    return localStorage.getItem(k)
  } catch {
    return null
  }
}
const write = (k, v) => {
  try {
    localStorage.setItem(k, v)
  } catch {
    /* private mode: just don't remember */
  }
}

// Counts visits (one per browser session)
function visits() {
  try {
    if (!sessionStorage.getItem('pwa-counted')) {
      sessionStorage.setItem('pwa-counted', '1')
      write('pwa-visits', String(Number(read('pwa-visits') || 0) + 1))
    }
  } catch {
    /* ignore */
  }
  return Number(read('pwa-visits') || 0)
}

const QUIET = /^\/(checkout|payment-success|login|register|forgot-password|reset-password)(\/|$)/

function InstallPrompt({ name = 'this shop', admin = false }) {
  const { pathname } = useLocation()
  const key = admin ? 'pwa-admin-hide-until' : 'pwa-hide-until'
  const [, rerender] = useState(0)
  const [hidden, setHidden] = useState(() => Number(read(key) || 0) > Date.now())
  const [seen] = useState(() => (admin ? 99 : visits()))
  useEffect(() => onInstallChange(() => rerender((n) => n + 1)), [])

  if (hidden || isInstalled() || QUIET.test(pathname) || seen < 2) return null
  const ios = isIOS()
  if (!canInstall() && !ios) return null

  const close = () => {
    write(key, String(Date.now() + 30 * DAY))
    setHidden(true)
  }
  const title = admin ? `Install the ${name} admin` : `Get the ${name} app`
  return (
    <div role="dialog" aria-label={title} className="fixed inset-x-3 bottom-24 z-[60] mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-4 shadow-xl sm:bottom-5 sm:left-5 sm:right-auto sm:mx-0 sm:w-96">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <ArrowDownTrayIcon className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-gray-900">{title}</p>
          {ios ? (
            <p className="mt-1 text-sm text-gray-600">
              Tap <ArrowUpOnSquareIcon className="inline h-4 w-4 align-text-bottom" aria-label="Share" /> Share, then <b>Add to Home Screen</b>.
            </p>
          ) : (
            <p className="mt-1 text-sm text-gray-600">{admin ? 'See new orders and manage your shop in one tap.' : 'Quicker to open, right on your home screen.'}</p>
          )}
          {!ios && (
            <button
              type="button"
              onClick={() => promptInstall().then((ok) => ok && setHidden(true))}
              className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Install
            </button>
          )}
        </div>
        <button type="button" onClick={close} className="p-1 text-gray-400 hover:text-gray-700" aria-label="Not now">
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}

export default InstallPrompt
