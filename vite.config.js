import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // '' prefix = load every variable, including the server-only ones (no VITE_).
  const env = loadEnv(mode, '.', '')

  return {
    plugins: [react()],
    server: {
      proxy: {
        // The browser calls /api/stock-products on localhost; Vite forwards it
        // to NOVA-POS and adds the secret here, on the server side. This also
        // avoids CORS. (Production uses functions/api/stock-products.js.)
        '/api/stock-products': {
          target: env.STOCK_API_URL || 'https://nova-pos.websitecreation-akara.workers.dev',
          changeOrigin: true,
          headers: { Authorization: `Bearer ${env.STOCK_SYNC_SECRET || ''}` },
          // Never forward ?include=costs – costs are staff-only data.
          rewrite: () =>
            '/api/stock-products' + (env.STOCK_SITE ? `?site=${encodeURIComponent(env.STOCK_SITE)}` : ''),
        },
      },
    },
  }
})
