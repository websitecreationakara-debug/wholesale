import { useEffect, useLayoutEffect, useState } from 'react'

// Minimal hash router.
//   #/?page=2&limit=50&brand=Sora+Sake&q=whisky&sort=price-asc&stock=1   -> product list
//   #/product/<id>                                                       -> product detail
// The list's page, limit and filters live in the URL, so a refresh or a shared
// link shows exactly the same results.

export const LIMITS = [12, 24, 50, 100]
export const DEFAULT_LIMIT = 50

function parse(hash) {
  const detail = hash.match(/^#\/product\/([^/?#]+)/)
  if (detail) return { page: 'detail', id: decodeURIComponent(detail[1]) }
  const q = hash.indexOf('?')
  return { page: 'list', params: new URLSearchParams(q >= 0 ? hash.slice(q + 1) : '') }
}

// Runs once per page load / refresh: the page size always starts at the default,
// even if the URL still says limit=24. Other filters and the page number are kept.
{
  const hash = window.location.hash
  if (parse(hash).page === 'list' && hash.includes('limit=')) {
    const p = new URLSearchParams(hash.slice(hash.indexOf('?') + 1))
    p.set('limit', String(DEFAULT_LIMIT))
    window.history.replaceState(null, '', `#/?${p}`)
  }
}

let lastListHash = '#/' // so "back to products" returns to the same page + filters
let lastListParams = new URLSearchParams()
let listScroll = 0 // where the list was scrolled to
let pageType = parse(window.location.hash).page // 'list' | 'detail', for the page we are on now
let cameFromList = false // true when the product page was opened from the list
const listeners = new Set()

// Reads the current URL. A list URL missing page/limit gets them filled in,
// so the address bar always shows both.
function current() {
  let route = parse(window.location.hash)
  if (route.page === 'list') {
    const p = route.params
    if (!p.get('page') || !p.get('limit')) {
      const next = new URLSearchParams()
      next.set('page', p.get('page') || '1')
      next.set('limit', p.get('limit') || String(DEFAULT_LIMIT))
      for (const [k, v] of p) if (k !== 'page' && k !== 'limit') next.set(k, v)
      window.history.replaceState(null, '', `#/?${next}`)
      route = parse(window.location.hash)
    }
    lastListHash = window.location.hash
    lastListParams = route.params
  }
  return route
}

export const listHref = () => lastListHash

// Open the list from its top (used by the menu), not at the remembered spot.
export function scrollListToTop() {
  listScroll = 0
  window.scrollTo(0, 0)
}

// Back button: if the product was opened from the list, behave exactly like the
// browser's Back (same page, filters and scroll). Otherwise (a shared link, or a
// related product) it is just a normal link to the list, so it can never leave the site.
export function goBack(event) {
  if (cameFromList) {
    event.preventDefault()
    window.history.back()
  }
}

// The link for a list page with the given page / filters (also used for links).
export function listHash(values) {
  const params = new URLSearchParams()
  params.set('page', String(values.page ?? 1))
  params.set('limit', String(values.limit ?? DEFAULT_LIMIT))
  if (values.brand && values.brand !== 'All') params.set('brand', values.brand)
  if (values.cat) params.set('cat', values.cat)
  if (values.q) params.set('q', values.q)
  if (values.sort && values.sort !== 'featured') params.set('sort', values.sort)
  if (values.stock) params.set('stock', '1')
  return `#/?${params}`
}

// Change the list's page / filters. `replace` avoids filling the browser history
// (used while typing in the search box).
export function setListParams(values, { replace = false } = {}) {
  const url = listHash(values)
  if (url !== window.location.hash) {
    window.history[replace ? 'replaceState' : 'pushState'](null, '', url)
    listeners.forEach((fn) => fn())
  }
}

export function useHashRoute() {
  const [route, setRoute] = useState(current)

  useEffect(() => {
    const update = () => {
      const next = current()
      cameFromList = pageType === 'list' && next.page === 'detail'
      pageType = next.page
      setRoute(next)
    }
    const onScroll = () => {
      if (parse(window.location.hash).page === 'list') listScroll = window.scrollY
    }
    window.addEventListener('hashchange', update)
    window.addEventListener('popstate', update)
    window.addEventListener('scroll', onScroll, { passive: true })
    listeners.add(update)
    return () => {
      window.removeEventListener('hashchange', update)
      window.removeEventListener('popstate', update)
      window.removeEventListener('scroll', onScroll)
      listeners.delete(update)
    }
  }, [])

  // After a *different page* is on screen: top for a product, remembered spot for the list.
  // (Changing the list's page/filters doesn't re-run this.)
  useLayoutEffect(() => {
    window.scrollTo(0, route.page === 'list' ? listScroll : 0)
  }, [route.page, route.id])

  return { ...route, listParams: route.page === 'list' ? route.params : lastListParams }
}
