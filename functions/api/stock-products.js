// Cloudflare Pages Function: GET /api/stock-products
//
// Proxies NOVA-POS and adds the bearer secret on the server, so the secret
// never reaches the browser. Set these in Cloudflare (Pages > Settings >
// Variables and Secrets, or `wrangler pages secret put STOCK_SYNC_SECRET`):
//   STOCK_API_URL      e.g. https://nova-pos.websitecreation-akara.workers.dev
//   STOCK_SYNC_SECRET  (secret) same value as in NOVA-POS
//   STOCK_SITE         optional, limit to one business
//
// Only `site` can be chosen, and only from this list. `include=costs`
// (staff-only purchasing data) is never forwarded.

export async function onRequestGet({ env }) {
  if (!env.STOCK_API_URL || !env.STOCK_SYNC_SECRET) {
    return Response.json({ error: 'Server is not configured' }, { status: 500 })
  }

  const url = new URL('/api/stock-products', env.STOCK_API_URL)
  if (env.STOCK_SITE) url.searchParams.set('site', env.STOCK_SITE)

  let upstream
  try {
    const init = {
      headers: { Authorization: `Bearer ${env.STOCK_SYNC_SECRET}`, Accept: 'application/json' },
    }
    // A plain fetch() to another *.workers.dev Worker on the same account is blocked
    // (error 1042). In production the NOVA_POS service binding (see wrangler.jsonc)
    // calls it directly; locally / on Pages there is no binding, so use fetch().
    upstream = env.NOVA_POS ? await env.NOVA_POS.fetch(url, init) : await fetch(url, init)
  } catch (err) {
    console.error('stock-products: fetch failed', String(err))
    return Response.json({ error: 'Could not reach the stock service' }, { status: 502 })
  }

  if (!upstream.ok) {
    // Visible only in Cloudflare logs (Observability / wrangler tail), never in the response.
    // Secret length helps spot a mis-pasted secret without printing it.
    console.error(
      'stock-products: upstream',
      upstream.status,
      (await upstream.text().catch(() => '')).slice(0, 300),
      `url=${url.origin}${url.pathname}${url.search} secretLen=${env.STOCK_SYNC_SECRET.length}`,
    )
    // Don't leak upstream details (e.g. a 401 about the secret) to visitors.
    return Response.json({ error: 'Stock service error' }, { status: 502 })
  }

  return new Response(upstream.body, {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      // Always fresh: a product changed in NOVA-POS must show up on the next load.
      'Cache-Control': 'no-store',
    },
  })
}
