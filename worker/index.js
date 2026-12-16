// Cloudflare Worker entry. Static files (dist/) are served by the assets binding;
// only /api/* reaches this code (see run_worker_first in wrangler.jsonc).
// The proxy logic is shared with the Pages Function in functions/api/stock-products.js.
import { onRequestGet } from '../functions/api/stock-products.js'

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)

    if (pathname === '/api/stock-products') {
      if (request.method !== 'GET') {
        return Response.json({ error: 'Method not allowed' }, { status: 405, headers: { Allow: 'GET' } })
      }
      return onRequestGet({ request, env })
    }

    if (pathname.startsWith('/api/')) {
      return Response.json({ error: 'Not found' }, { status: 404 })
    }

    // Anything else: static assets (with SPA fallback to index.html).
    return env.ASSETS.fetch(request)
  },
}
