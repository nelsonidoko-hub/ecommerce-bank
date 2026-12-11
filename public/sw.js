/* EhiStore service worker: makes every shop (and the platform) installable
   and quick to open, and shows something useful when the connection drops.

   What it keeps, and what it never touches:
   - Pages: always fetched fresh from the network; the saved copy of the app
     is used only when offline, so nobody ever sees an old version.
   - The app's code and styles (/assets/..., named by their content): saved
     on first use, then served instantly. A new release has new names.
   - Fonts and product pictures (Cloudinary): saved and refreshed in the
     background, with a limit so the phone's storage isn't filled.
   - Anything else, above all the shop's API (orders, carts, payments,
     logins): never saved, always straight to the network. */

const VERSION = 'v1'
const APP = `app-${VERSION}`
const STATIC = `static-${VERSION}`
const MEDIA = `media-${VERSION}`
const MEDIA_LIMIT = 120

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(APP)
      .then((cache) => cache.addAll(['/index.html']))
      .catch(() => {})
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => ![APP, STATIC, MEDIA].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

async function trim(cacheName, limit) {
  const cache = await caches.open(cacheName)
  const keys = await cache.keys()
  for (let i = 0; i < keys.length - limit; i++) await cache.delete(keys[i])
}

const OFFLINE_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>You're offline</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;background:#f9fafb;color:#111827;text-align:center;padding:24px}button{margin-top:16px;padding:12px 20px;border:0;border-radius:8px;background:#111827;color:#fff;font-size:16px}</style></head>
<body><div><h1 style="font-size:22px">You're offline</h1><p>Check your internet connection, then try again.</p><button onclick="location.reload()">Try again</button></div></body></html>`

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  // Pages: network first; offline, the saved app (it shows its own offline note)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok && url.origin === self.location.origin) {
            const copy = res.clone()
            caches.open(APP).then((cache) => cache.put('/index.html', copy))
          }
          return res
        })
        .catch(async () => (await caches.match('/index.html')) || new Response(OFFLINE_PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))
    )
    return
  }

  // The app's own files, named by their content: saved forever
  if (url.origin === self.location.origin && (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/'))) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone()
              caches.open(STATIC).then((cache) => cache.put(request, copy))
            }
            return res
          })
      )
    )
    return
  }

  // Fonts and pictures: show the saved one now, refresh it in the background
  const media = url.hostname === 'res.cloudinary.com' || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com'
  if (media) {
    event.respondWith(
      caches.open(MEDIA).then(async (cache) => {
        const hit = await cache.match(request)
        const fresh = fetch(request)
          .then((res) => {
            if (res.ok || res.type === 'opaque') {
              cache.put(request, res.clone())
              trim(MEDIA, MEDIA_LIMIT)
            }
            return res
          })
          .catch(() => hit)
        return hit || fresh
      })
    )
  }
  // Everything else (the API above all): the browser's normal way, never saved
})
