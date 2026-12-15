import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BOTS, CONTACT, botLink, orderMessage } from '../data/products'
import { ContactContext, useContact } from './contactContext'

const PlaneIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21.5 3 2.5 10.5l6.5 2.5 2.5 6.5L21.5 3Z" />
    <path d="m9 13 12.5-10" />
  </svg>
)

// "Contact to order". With a business (`slug`) it opens that business's Telegram bot;
// with a `product` too, the chat opens with the product (name, price, photo) ready to send.
// Without a business (e.g. "All" brands) it asks which business first.
export function ContactButton({ slug, product, className = 'btn btn--dark', children = CONTACT.label }) {
  const { openPicker } = useContact()

  if (slug && BOTS[slug]) {
    const text = product ? orderMessage(product) : undefined
    return (
      <a className={className} href={botLink(slug, text)} target="_blank" rel="noopener noreferrer">
        <PlaneIcon />
        {children}
      </a>
    )
  }
  return (
    <button type="button" className={className} onClick={openPicker}>
      <PlaneIcon />
      {children}
    </button>
  )
}

// Wraps the app once and renders the business picker.
export function ContactProvider({ children }) {
  const [open, setOpen] = useState(false)
  const dialog = useRef(null)
  const openPicker = useCallback(() => setOpen(true), [])
  const value = useMemo(() => ({ openPicker }), [openPicker])

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  return (
    <ContactContext.Provider value={value}>
      {children}
      <dialog
        ref={dialog}
        className="contact"
        aria-labelledby="contact-title"
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialog.current && setOpen(false)} // click on the backdrop
      >
        <div className="contact__head">
          <div>
            <h2 id="contact-title">Order on Telegram</h2>
            <p>Which business would you like to order from?</p>
          </div>
          <button type="button" className="contact__close" onClick={() => setOpen(false)} aria-label="Close">
            ×
          </button>
        </div>
        <ul className="contact__list">
          {Object.entries(BOTS).map(([slug, bot]) => (
            <li key={slug}>
              <a href={botLink(slug)} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
                <span className="contact__icon">
                  <PlaneIcon />
                </span>
                <span className="contact__text">
                  <strong>{bot.name}</strong>
                  <small>@{bot.handle}</small>
                </span>
                <span aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ul>
      </dialog>
    </ContactContext.Provider>
  )
}
