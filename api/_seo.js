// Shared by middleware.js and the Vercel functions in this folder (files
// starting with _ are not functions themselves).

// The backend's address: the same setting the app uses
export const API = () => (process.env.VITE_API_URL || process.env.API_URL || '').replace(/\/+$/, '')

// Which site the visitor asked for: the real host name (a shop's domain, its
// platform subdomain, or the platform), plus ?store= while developing
export function siteOf(host, href) {
  const h = String(host || '').split(',')[0].trim().toLowerCase()
  const url = new URL(href || '/', `https://${h || 'localhost'}`)
  const slug = (url.searchParams.get('store') || '').toLowerCase()
  return { host: h, slug, url }
}

// Asks the backend, giving up after `ms` so a sleeping server never holds
// the page back
export async function ask(path, { host, slug }, ms = 2500) {
  const api = API()
  if (!api) return null
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  try {
    const res = await fetch(`${api}${path}`, {
      headers: { 'X-Store-Host': host, ...(slug ? { 'X-Store-Slug': slug } : {}) },
      signal: controller.signal,
    })
    return res.ok ? res : null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

// Search engines and link-preview robots (Google, Bing, WhatsApp, Facebook,
// X, Telegram, LinkedIn...). Only they get the server-written <head>; people
// get the app straight away.
export const ROBOTS = /bot\b|bot\/|crawler|spider|slurp|facebookexternalhit|facebookcatalog|meta-externalagent|whatsapp|telegram|twitterbot|linkedin|slack|discord|pinterest|embedly|quora|skype|redditbot|applebot|yandex|baidu|duckduck|bingpreview|google-inspectiontool|googleother|storebot-google|lighthouse/i

const attr = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const text = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
// Structured data inside <script>: nothing may close the tag early
const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')

// The <head> lines for one page, from the backend's /api/seo/page answer
export function headFor(meta, { platformVerification = '' } = {}) {
  const tags = []
  const m = (name, content) => content && tags.push(`<meta name="${name}" content="${attr(content)}" />`)
  const og = (property, content) => content && tags.push(`<meta property="${property}" content="${attr(content)}" />`)
  m('description', meta.description)
  if (meta.noindex) m('robots', 'noindex, follow')
  if (meta.url) tags.push(`<link rel="canonical" href="${attr(meta.url)}" />`)
  og('og:type', meta.type === 'product' ? 'product' : 'website')
  og('og:site_name', meta.siteName)
  og('og:title', meta.title)
  og('og:description', meta.description)
  og('og:url', meta.url)
  og('og:image', meta.image)
  og('og:locale', 'en_NG')
  if (meta.price) {
    og('product:price:amount', String(meta.price.amount))
    og('product:price:currency', meta.price.currency)
  }
  m('twitter:card', meta.image ? 'summary_large_image' : 'summary')
  m('twitter:title', meta.title)
  m('twitter:description', meta.description)
  m('twitter:image', meta.image)
  m('google-site-verification', meta.verification || platformVerification)
  for (const data of meta.jsonLd || []) tags.push(`<script type="application/ld+json">${json(data)}</script>`)
  return tags.join('\n    ')
}

// The app's page with that <head> written in (the title replaced)
export function withHead(html, meta, options) {
  if (!html || !meta) return html
  const title = `<title>${text(meta.title || '')}</title>`
  let page = /<title>[^<]*<\/title>/.test(html) ? html.replace(/<title>[^<]*<\/title>/, title) : html.replace('</head>', `${title}\n</head>`)
  // The page's own icon (the platform's bag, or a shop's logo) replaces the
  // default one, so Google shows it beside the result instead of a globe
  if (meta.icon) {
    const icon = `<link rel="icon" href="${attr(meta.icon)}" />\n    <link rel="apple-touch-icon" href="${attr(meta.icon)}" />`
    page = /<link rel="icon"[^>]*>/.test(page) ? page.replace(/<link rel="icon"[^>]*>/, icon) : page.replace('</head>', `    ${icon}\n</head>`)
  }
  return page.replace('</head>', `    ${headFor(meta, options)}\n  </head>`)
}
