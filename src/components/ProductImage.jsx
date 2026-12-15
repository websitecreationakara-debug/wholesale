import { useState } from 'react'

// Stable pastel color per product name, used when there is no photo.
function tint(name) {
  let h = 0
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360
  return h
}

export default function ProductImage({ product, large = false }) {
  const [failed, setFailed] = useState(false)
  const className = `product-image${large ? ' product-image--large' : ''}`

  if (product.image && !failed) {
    return (
      <div className={className}>
        <img
          src={product.image}
          alt={product.name}
          width="800"
          height="800"
          loading={large ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      </div>
    )
  }

  // No photo (or it failed to load): soft colored tile with the initial.
  const hue = tint(product.name)
  return (
    <div
      className={`${className} product-image--empty`}
      style={{
        background: `linear-gradient(145deg, hsl(${hue} 45% 88%), hsl(${(hue + 30) % 360} 40% 78%))`,
        color: `hsl(${hue} 35% 38%)`,
      }}
      role="img"
      aria-label={product.name}
    >
      <span className="product-image__initial">{product.name.trim().charAt(0).toUpperCase()}</span>
    </div>
  )
}
