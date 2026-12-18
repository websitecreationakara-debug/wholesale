import { useEffect, useState } from 'react'
import { fetchStockProducts } from './api'

const REFRESH_MS = 60_000 // re-check the stock service while the page is open

export function useProducts() {
  const [state, setState] = useState({ products: [], categories: {}, loading: true, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let controller = new AbortController()

    // silent = background refresh: keep showing the current products, ignore failures.
    const load = (silent) => {
      controller.abort()
      controller = new AbortController()
      fetchStockProducts(controller.signal)
        .then(({ products, categories }) => setState({ products, categories, loading: false, error: null }))
        .catch((error) => {
          if (error.name === 'AbortError' || silent) return
          setState({ products: [], categories: {}, loading: false, error })
        })
    }

    load(false)

    const refresh = () => {
      if (document.visibilityState === 'visible') load(true)
    }
    const timer = setInterval(refresh, REFRESH_MS)
    document.addEventListener('visibilitychange', refresh) // when the tab is opened again
    window.addEventListener('focus', refresh)

    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
      controller.abort()
    }
  }, [attempt])

  const retry = () => {
    setState((s) => ({ ...s, loading: true, error: null }))
    setAttempt((n) => n + 1)
  }

  return { ...state, retry }
}
