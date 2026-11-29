import { siteOf, ask } from './_seo.js'

// /robots.txt for the platform and for every shop (see vercel.json)
export default async function handler(req, res) {
  const site = siteOf(req.headers['x-forwarded-host'] || req.headers.host, req.url)
  const origin = `https://${site.host}`
  const answer = await ask(`/api/seo/robots?origin=${encodeURIComponent(origin)}`, site, 5000)
  res.statusCode = 200
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400')
  res.end(answer ? await answer.text() : `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`)
}
