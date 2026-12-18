import { CURRENCY } from '../data/products'
import ProductImage from './ProductImage'

export default function ProductCard({ p }) {
  const out = p.stock === 0
  const showsMoqBelow = !(p.minOrder > 0 && p.price > 0) && !!p.moqLabel // the bottom line shows the MOQ text

  return (
    <a className={`card${out ? ' card--out' : ''}`} href={`#/product/${encodeURIComponent(p.id)}`}>
      <div className="card__top">
        <div className="card__media">
          <ProductImage product={p} />
          {out && <span className="card__badge">Out of stock</span>}
        </div>

        <div className="card__info">
          <h3 className="card__name">{p.name}</h3>
          {(p.weight || p.unit) && <p className="card__meta">Size : {p.weight || p.unit}</p>}
          <div className="card__priceRow">
            {p.price > 0 ? (
              <span className="card__price">
                {CURRENCY}
                {p.price.toFixed(2)}
                {p.moqWord && <small> / {p.moqWord}</small>}
              </span>
            ) : (
              <span className="card__price card__price--ask">Ask for price</span>
            )}
            {p.moqShort && (
              // On phones the qty is hidden when the "Minimum order" line below says the same thing.
              <span className={`card__qty${showsMoqBelow ? ' card__qty--dup' : ''}`}>{p.moqShort}</span>
            )}
          </div>
        </div>
      </div>

      <div className="card__bottom">
        <div className="card__total">
          {p.minOrder > 0 && p.price > 0 ? (
            <>
              <span>Estimate Total</span>
              <strong>
                {CURRENCY}
                {(p.price * p.minOrder).toFixed(2)}
              </strong>
            </>
          ) : p.moqLabel ? (
            <>
              <span>Minimum order</span>
              <strong>{p.moqLabel}</strong>
            </>
          ) : (
            <>
              <span>Availability</span>
              <strong className={out ? 'is-out' : 'is-in'}>
                <i aria-hidden="true" />
                {out ? 'Out of stock' : 'In stock'}
              </strong>
            </>
          )}
        </div>
        <span className="card__go" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </div>
    </a>
  )
}
