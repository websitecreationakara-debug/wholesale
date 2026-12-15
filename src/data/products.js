// Products come from GET /api/stock-products (see src/api.js).
// Only shop-wide settings and website text live here.

export const CONTACT = { label: 'Contact to order' }

// Orders go through each business's own Telegram bot.
// Key = the business id used by the stock API.
export const BOTS = {
  'bosba-premium-foods': { name: 'BOSBA Premium Foods', handle: 'bosbapremiumfoods_bot' },
  'bosba-drink-snack': { name: 'BOSBA Drink & Snack', handle: 'bosbadrinksnack_bot' },
  'sora-sake': { name: 'Sora Sake', handle: 'sorasake_bot' },
}

// Link to a business's bot. With `text`, Telegram opens the chat with that message
// already typed in (the customer only has to press Send).
export const botLink = (slug, text) =>
  `https://t.me/${BOTS[slug].handle}` + (text ? `?text=${encodeURIComponent(text)}` : '')

// The message sent to the bot when ordering a product. It includes the photo link:
// when the message is sent, Telegram shows the product photo as a preview in the chat.
export function orderMessage(product) {
  const lines = ["Hello! I'd like to order this product:", `• ${product.name}`]
  if (product.weight) lines.push(`• Size: ${product.weight}`)
  if (product.price > 0) {
    lines.push(`• Price: ${CURRENCY}${product.price.toFixed(2)} / ${product.unit}`)
  }
  if (product.moqLabel) lines.push(`• Minimum order: ${product.moqLabel}`)
  // Photo first: Telegram previews the first link of a message.
  if (/^https?:\/\//.test(product.image || '')) lines.push('', product.image)
  return lines.join('\n')
}

// Business id from its display name (the brand chips use the name).
export const slugFromName = (name) => Object.keys(BOTS).find((k) => BOTS[k].name === name) || null

export const CURRENCY = '$'

// Text shown on the website. Edit freely.
export const SHOP = {
  name: 'Wholesale',
  eyebrow: 'Wholesale · Cambodia',
  headline: 'Premium Japanese foods, drinks & sake',
  subline:
    'Order in bulk at wholesale prices. Browse the full range, check stock and minimum orders, then get in touch to place your order.',
  footerNote: 'Prices are wholesale prices per unit. Contact us for bulk orders, delivery and custom quotes.',
}
