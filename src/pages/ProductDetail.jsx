import { BOTS, CURRENCY } from '../data/products'
import { ContactButton } from '../components/Contact'
import ProductImage from '../components/ProductImage'
import ProductCard from '../components/ProductCard'
import Description from '../components/Description'
import { goBack, listHash, listHref } from '../useHashRoute'

export default function ProductDetail({ id, products }) {
  const product = products.find((p) => p.id === id)

  if (!product) {
    return (
      <div className="empty">
        <h2>Product not found</h2>
        <p>This product doesn’t exist or is no longer for sale.</p>
        <a className="btn btn--dark" href={listHref()}>
          Back to products
        </a>
      </div>
    )
  }

  const out = product.stock === 0
  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id && p.stock !== 0)
    .slice(0, 4)

  const facts = [
    product.weight && ['Size', product.weight],
    product.moqLabel && ['Minimum order', product.moqLabel],
    product.minOrder > 0 && product.price > 0 && [
      'Estimate total',
      `${CURRENCY}${(product.price * product.minOrder).toFixed(2)}`,
    ],
    [
      'Availability',
      product.stock === null
        ? 'In stock'
        : out
          ? 'Out of stock'
          : `${product.stock.toLocaleString()} ${product.unit} in stock`,
    ],
  ].filter(Boolean)

  return (
    <>
      <div className="detail__nav">
        <a className="backbtn" href={listHref()} onClick={goBack}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
          Back
        </a>
        <nav className="crumbs" aria-label="Breadcrumb">
          <a href={listHref()}>Products</a>
          <span aria-hidden="true">/</span>
          <a href={listHash({ brand: product.category })}>{product.category}</a>
          {product.categoryPath.map((c, i) => (
            <span key={c.id} className="crumbs__item">
              <span aria-hidden="true">/</span>
              {i === product.categoryPath.length - 1 ? (
                <span>{c.name}</span>
              ) : (
                <a href={listHash({ brand: product.category, cat: c.id })}>{c.name}</a>
              )}
            </span>
          ))}
        </nav>
      </div>

      <article className="detail">
        <div className="detail__media">
          <ProductImage product={product} large />
        </div>

        <div className="detail__info">
          <span className={`pill ${out ? 'pill--out' : 'pill--in'}`}>
            <i aria-hidden="true" />
            {out ? 'Out of stock' : 'In stock'}
          </span>
          <h1>{product.name}</h1>
          {product.nameKm && <p className="detail__km">{product.nameKm}</p>}

          <div className="detail__priceBox">
            {product.price > 0 ? (
              <p className="detail__price">
                {CURRENCY}
                {product.price.toFixed(2)}
                {product.moqWord && <small> / {product.moqWord}</small>}
              </p>
            ) : (
              <p className="detail__price detail__price--ask">Ask for price</p>
            )}
          </div>

          <dl className="facts">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <div className="detail__cta">
            <ContactButton slug={product.siteSlug} product={product} className="btn btn--dark btn--lg" />
          </div>
          {BOTS[product.siteSlug] && (
            <p className="detail__note">
              Opens Telegram (@{BOTS[product.siteSlug].handle}) with this product and its photo ready to send.
            </p>
          )}
        </div>
      </article>

      <section className="block about">
        <div className="about__text">
          <h2>Description</h2>
          {product.description ? (
            <Description text={product.description} />
          ) : (
            <p className="about__empty">
              No description yet. Contact us for more details about {product.name}.
            </p>
          )}
        </div>

        <div className="about__specs">
          <h2>Product details</h2>
          <table>
            <tbody>
              <tr>
                <th scope="row">Brand</th>
                <td>{product.category}</td>
              </tr>
              {product.categoryPath.length > 0 && (
                <tr>
                  <th scope="row">Category</th>
                  <td>{product.categoryPath.map((c) => c.name).join(' › ')}</td>
                </tr>
              )}
              {product.specs.map(([label, value]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{value}</td>
                </tr>
              ))}
              {product.moqLabel && (
                <tr>
                  <th scope="row">Minimum order</th>
                  <td>{product.moqLabel}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {product.tiers.length > 0 && (
        <section className="block">
          <h2>Price tiers</h2>
          <table>
            <thead>
              <tr>
                <th>Quantity</th>
                <th>Price per {product.unit}</th>
              </tr>
            </thead>
            <tbody>
              {product.tiers.map((t) => (
                <tr key={t.qty}>
                  <td>{t.qty}</td>
                  <td>
                    {CURRENCY}
                    {t.price.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {related.length > 0 && (
        <section className="block">
          <h2>You may also like</h2>
          <ul className="grid">
            {related.map((p) => (
              <li key={p.id}>
                <ProductCard p={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
