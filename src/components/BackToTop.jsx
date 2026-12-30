import { useEffect, useState } from 'react'

const SHOW_AFTER = 400 // px scrolled before the arrow appears

// Floating arrow that takes the page back to the top. The scrolling is smooth
// (or instant for "reduce motion") because of scroll-behavior in index.css.
export default function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > SHOW_AFTER)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button type="button" className="to-top" aria-label="Back to top" hidden={!visible} onClick={() => window.scrollTo(0, 0)}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  )
}
