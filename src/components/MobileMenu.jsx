import { useRef } from 'react'
import { BOTS, SHOP } from '../data/products'
import { listHash, scrollListToTop } from '../useHashRoute'
import { ContactButton } from './Contact'

const Icon = ({ d, size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

const MENU = 'M4 6h16M4 12h16M4 18h16'
const CLOSE = 'M6 6l12 12M18 6 6 18'
const CHEVRON = 'm6 9 6 6 6-6'

// The ☰ button and side menu on phones and tablets (the button is hidden on wider screens by CSS).
// `brand` is the brand being viewed ('' = all products, null = not on the list).
export default function MobileMenu({ products, categories, brand, cat, contactSlug, contactProduct }) {
  const drawer = useRef(null)
  const close = () => drawer.current.close()

  const link = (label, value, catId = '') => (
    <a
      key={catId || label}
      className="drawer__item"
      href={listHash({ brand: value, cat: catId })}
      aria-current={brand === value && (cat || '') === catId ? 'page' : undefined}
      onClick={scrollListToTop}
    >
      {label}
    </a>
  )

  // A fold-out row. `current` marks it when the page being viewed is inside it.
  // Rows with the same `name` fold each other: opening one closes the rest.
  const group = (key, name, label, current, children) => (
    <details key={key} name={name} className="drawer__group">
      <summary className="drawer__item" data-current={current || undefined}>
        {label}
        <Icon d={CHEVRON} />
      </summary>
      <div className="drawer__sub">{children}</div>
    </details>
  )

  // Each brand's categories, as a tree, keeping only those that have products.
  const brandItem = ([slug, { name }]) => {
    const all = categories?.[slug] ?? []
    const byId = new Map(all.map((c) => [c.id, c]))
    const used = new Set(products.filter((p) => p.siteSlug === slug).flatMap((p) => p.categoryPath.map((c) => c.id)))
    const cats = all.filter((c) => used.has(c.id))
    if (cats.length === 0) return link(name, name)

    const active = new Set() // the selected category and its parents
    for (let c = byId.get(cat), n = 0; c && n < 10; c = byId.get(c.parentId), n++) active.add(c.id)

    const item = (c, depth) => {
      const kids = depth < 10 ? cats.filter((k) => k.parentId === c.id) : []
      if (kids.length === 0) return link(c.name, name, c.id)
      return group(c.id, `menu-${slug}-${depth}`, c.name, active.has(c.id), [
        link(`All ${c.name}`, name, c.id),
        ...kids.map((k) => item(k, depth + 1)),
      ])
    }

    const top = cats.filter((c) => !used.has(c.parentId))
    return group(name, 'menu-brand', name, brand === name, [link('All categories', name), ...top.map((c) => item(c, 1))])
  }

  // A tap on the dimmed page, a link or the order button closes the menu.
  const onClick = (e) => {
    if (e.target === drawer.current || e.target.closest('a, [data-close]')) close()
  }

  return (
    <>
      <button
        type="button"
        className="theme-toggle menu-button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={() => drawer.current.showModal()}
      >
        <Icon d={MENU} />
      </button>

      <dialog className="drawer" ref={drawer} aria-label="Menu" onClick={onClick}>
        <div className="drawer__inner">
          <div className="drawer__head">
            <span className="drawer__title">{SHOP.name}</span>
            <button type="button" className="drawer__close" aria-label="Close menu" data-close>
              <Icon d={CLOSE} />
            </button>
          </div>

          <nav className="drawer__section" aria-label="Browse">
            <p className="drawer__label">Browse</p>
            {link('All products', '')}
            {Object.entries(BOTS).map(brandItem)}
          </nav>

          <div className="drawer__section drawer__section--phone" onClick={(e) => e.target.closest('button') && close()}>
            <ContactButton slug={contactSlug} product={contactProduct} className="drawer__item drawer__item--icon" />
          </div>
        </div>
      </dialog>
    </>
  )
}
