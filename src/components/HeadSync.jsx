import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { API_BASE } from '../config'
import { storeHeaders } from '../utils/storeContext'

// Keeps the page's <head> right as people move around the app: the tab
// title, the description, the canonical address, sharing tags and Google's
// structured data, from the same server answer search robots get
// (middleware.js). Google runs the app too, so both agree.

const cache = new Map()

async function metaFor(path) {
  if (cache.has(path)) return cache.get(path)
  const res = await fetch(`${API_BASE}/api/seo/page?path=${encodeURIComponent(path)}`, { headers: storeHeaders() })
  if (!res.ok) throw new Error(String(res.status))
  const meta = await res.json()
  cache.set(path, meta)
  if (cache.size > 200) cache.delete(cache.keys().next().value)
  return meta
}

// One managed tag per key, marked so only ours are touched
function setTag(tag, keyAttr, key, valueAttr, value) {
  let el = document.head.querySelector(`${tag}[data-seo][${keyAttr}="${key}"]`)
  if (!value) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement(tag)
    el.setAttribute('data-seo', '')
    el.setAttribute(keyAttr, key)
    document.head.appendChild(el)
  }
  el.setAttribute(valueAttr, value)
}

export function applyMeta(meta) {
  if (!meta) return
  if (meta.title) document.title = meta.title
  const name = (k, v) => setTag('meta', 'name', k, 'content', v)
  const prop = (k, v) => setTag('meta', 'property', k, 'content', v)
  name('description', meta.description)
  name('robots', meta.noindex ? 'noindex, follow' : '')
  setTag('link', 'rel', 'canonical', 'href', meta.url)
  prop('og:type', meta.type === 'product' ? 'product' : 'website')
  prop('og:site_name', meta.siteName)
  prop('og:title', meta.title)
  prop('og:description', meta.description)
  prop('og:url', meta.url)
  prop('og:image', meta.image)
  prop('product:price:amount', meta.price ? String(meta.price.amount) : '')
  prop('product:price:currency', meta.price?.currency || '')
  name('twitter:card', meta.image ? 'summary_large_image' : 'summary')
  name('twitter:title', meta.title)
  name('twitter:description', meta.description)
  name('twitter:image', meta.image)
  for (const old of document.head.querySelectorAll('script[data-seo]')) old.remove()
  for (const data of meta.jsonLd || []) {
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.setAttribute('data-seo', '')
    script.textContent = JSON.stringify(data)
    document.head.appendChild(script)
  }
}

// The shop's admin installs as a second app ("<Shop> Admin", opening on the
// dashboard); everywhere else the shop's own (see /manifest.webmanifest)
function syncManifest(pathname) {
  const link = document.head.querySelector('link[rel="manifest"]')
  if (!link) return
  const want = /^\/admin(\/|$)/.test(pathname) ? '/manifest.webmanifest?app=admin' : '/manifest.webmanifest'
  if (link.getAttribute('href') !== want) link.setAttribute('href', want)
}

function HeadSync() {
  const { pathname } = useLocation()
  useEffect(() => syncManifest(pathname), [pathname])
  useEffect(() => {
    let current = true
    metaFor(pathname)
      .then((meta) => current && applyMeta(meta))
      .catch(() => {})
    return () => {
      current = false
    }
  }, [pathname])
  return null
}

export default HeadSync
