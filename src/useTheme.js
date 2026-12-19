import { useCallback, useEffect, useState } from 'react'

const KEY = 'theme'
const dark = () => window.matchMedia('(prefers-color-scheme: dark)')

function apply(theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0d0f0c' : '#0b0b0b')
}

/** 'light' | 'dark'. Starts from the saved choice (set early by index.html), follows the OS until the user picks one. */
export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || (dark().matches ? 'dark' : 'light'))

  useEffect(() => apply(theme), [theme])

  useEffect(() => {
    const mq = dark()
    const onChange = (e) => {
      if (!localStorage.getItem(KEY)) setTheme(e.matches ? 'dark' : 'light')
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const toggle = useCallback(() => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem(KEY, next)
      } catch {
        /* private mode: just don't persist */
      }
      return next
    })
  }, [])

  return [theme, toggle]
}
