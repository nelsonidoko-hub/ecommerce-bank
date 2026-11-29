import { siteOf, ask, ROBOTS, withHead } from './api/_seo.js'

// Vercel runs this before every page of the platform and of every shop.
// For search engines and link previews (WhatsApp, Facebook...) it sends the
// app's page with the right <head> already written in: title, description,
// picture, canonical address and Google's product data, so they read it
// without running the app. People get the normal app straight away, and the
// app keeps the title up to date itself (src/components/HeadSync.jsx).
// Anything slow or failing: the normal page, as before.

export const config = {
  // pages only: not files (anything with a dot), the app's assets or functions
  matcher: ['/((?!api/|assets/|.*\\..*).*)'],
}

export default async function middleware(request) {
  if (!ROBOTS.test(request.headers.get('user-agent') || '')) return undefined

  try {
    const url = new URL(request.url)
    const site = siteOf(request.headers.get('x-forwarded-host') || request.headers.get('host') || url.host, request.url)
    const [shell, answer] = await Promise.all([
      fetch(new URL('/index.html', url.origin)).then((r) => (r.ok ? r.text() : '')),
      ask(`/api/seo/page?path=${encodeURIComponent(url.pathname)}`, site),
    ])
    const meta = answer ? await answer.json().catch(() => null) : null
    if (!shell || !meta) return undefined
    return new Response(withHead(shell, meta, { platformVerification: process.env.GOOGLE_SITE_VERIFICATION || '' }), {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=300' },
    })
  } catch {
    return undefined
  }
}
