import { siteOf, ask } from './_seo.js'

// /sitemap.xml for the platform and for every shop (see vercel.json). On the
// platform it is an index of every shop's sitemap; /sitemap-pages.xml holds
// the platform's own pages.
export default async function handler(req, res) {
  const site = siteOf(req.headers['x-forwarded-host'] || req.headers.host, req.url)
  const pages = site.url.searchParams.get('part') === 'pages' || site.url.pathname.includes('sitemap-pages')
  const answer = await ask(`/api/seo/sitemap${pages ? '?part=pages' : ''}`, site, 8000)
  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  if (!answer) {
    res.statusCode = 503
    res.setHeader('Retry-After', '60')
    return res.end('')
  }
  res.statusCode = 200
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400')
  res.end(await answer.text())
}
