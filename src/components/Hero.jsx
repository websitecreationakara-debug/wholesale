import { SHOP } from '../data/products'
import { ContactButton } from './Contact'
import ProductImage from './ProductImage'

// Up to three real in-stock products with photos, one per business.
function pickShowcase(products) {
  const seen = new Set()
  const picks = []
  for (const p of products) {
    if (p.image && p.stock !== 0 && !seen.has(p.category)) {
      seen.add(p.category)
      picks.push(p)
    }
    if (picks.length === 3) break
  }
  return picks
}

export default function Hero({ products, onBrowse, contactSlug = null }) {
  const showcase = pickShowcase(products)
  const brands = new Set(products.map((p) => p.category)).size

  return (
    <section className="hero">
      <div className="hero__text">
        <span className="hero__eyebrow">{SHOP.eyebrow}</span>
        <h1>{SHOP.headline}</h1>
        <p>{SHOP.subline}</p>

        <div className="hero__actions">
          <button type="button" className="btn btn--dark" onClick={onBrowse}>
            Browse products
          </button>
          <ContactButton slug={contactSlug} className="btn btn--ghost" />
        </div>

        {products.length > 0 && (
          <ul className="hero__stats">
            <li>
              <strong>{products.length}</strong> products
            </li>
            <li>
              <strong>{brands}</strong> brands
            </li>
            <li>
              <strong>Bulk</strong> pricing
            </li>
          </ul>
        )}
      </div>

      {showcase.length > 0 && (
        <div className="hero__art" aria-hidden="true">
          {showcase.map((p, i) => (
            <div key={p.id} className={`hero__tile hero__tile--${i + 1}`}>
              <ProductImage product={p} />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
