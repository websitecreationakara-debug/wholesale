import { useEffect, useState } from 'react'
import { fetchStockProducts } from './api'

export function useProducts() {
  const [state, setState] = useState({ products: [], categories: {}, loading: true, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchStockProducts(controller.signal)
      .then(({ products, categories }) => setState({ products, categories, loading: false, error: null }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ products: [], categories: {}, loading: false, error })
      })
    return () => controller.abort()
  }, [attempt])

  const retry = () => {
    setState((s) => ({ ...s, loading: true, error: null }))
    setAttempt((n) => n + 1)
  }

  return { ...state, retry }
}
