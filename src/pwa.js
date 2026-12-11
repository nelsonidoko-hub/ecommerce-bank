// The installable app (PWA): registers the service worker (public/sw.js) and
// remembers the browser's "install" offer, so a button can show it later.

let deferred = null
const listeners = new Set()
const tell = () => listeners.forEach((fn) => fn())

export const canInstall = () => Boolean(deferred)
export const onInstallChange = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

// Already opened from the home screen?
export const isInstalled = () =>
  typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true)

// iPhones and iPads: no install offer; people add it from the Share menu
export const isIOS = () =>
  typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent)

export async function promptInstall() {
  if (!deferred) return false
  deferred.prompt()
  const { outcome } = await deferred.userChoice.catch(() => ({ outcome: 'dismissed' }))
  deferred = null
  tell()
  return outcome === 'accepted'
}

export function registerPWA() {
  if (typeof window === 'undefined') return
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e
    tell()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    tell()
  })
  // Only on the real site: not while developing, and not inside the builder's
  // preview frames
  if (!('serviceWorker' in navigator) || import.meta.env?.DEV || window.self !== window.top) return
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {})
  })
}
