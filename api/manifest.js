import { siteOf, ask } from './_seo.js'

// /manifest.webmanifest (and ?app=admin) and /apple-touch-icon.png, for the
// platform and for every shop (see vercel.json). The backend says the shop's
// name, colour and icons, so each shop installs as its own app.

const FALLBACK = {
  id: '/',
  name: 'Shop',
  short_name: 'Shop',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: '#ffffff',
  theme_color: '#ffffff',
  icons: [
    { src: '/icons/shop-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icons/shop-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/icons/shop-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  appleIcon: '/icons/shop-180.png',
}

export default async function handler(req, res) {
  const site = siteOf(req.headers['x-forwarded-host'] || req.headers.host, req.url)
  const admin = site.url.searchParams.get('app') === 'admin'
  const answer = await ask(`/api/seo/manifest${admin ? '?app=admin' : ''}`, site, 4000)
  const manifest = (answer && (await answer.json().catch(() => null))) || FALLBACK
  const { appleIcon, ...rest } = manifest

  // The iPhone home-screen icon: a picture, not the manifest
  if (site.url.searchParams.get('icon') === 'apple') {
    res.statusCode = 302
    res.setHeader('Location', appleIcon || FALLBACK.appleIcon)
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600')
    return res.end()
  }
  res.statusCode = 200
  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400')
  res.end(JSON.stringify(rest))
}
