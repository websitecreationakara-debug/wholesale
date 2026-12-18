// The browser always calls our own /api/stock-products:
//  - dev:  vite.config.js proxies it to NOVA-POS and adds the secret
//  - prod: functions/api/stock-products.js (Cloudflare Pages Function) does the same
// The secret therefore never ships in the JS bundle.

const SITE_LABELS = {
  'bosba-premium-foods': 'BOSBA Premium Foods',
  'bosba-drink-snack': 'BOSBA Drink & Snack',
  'sora-sake': 'Sora Sake',
}

// Descriptions are plain text here; drop any HTML tags the storefront may have saved.
const cleanText = (v) =>
  String(v ?? '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

const toNumber = (v) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

// MOQ text -> { text, number, label, short }.  "0" or empty means no MOQ.
function parseMoq(value, unit) {
  const text = String(value ?? '').trim()
  if (!text || /^0+(\.0+)?$/.test(text)) return { text: '', number: 0, label: '', short: '', word: '' }
  if (/^\d+(\.\d+)?$/.test(text)) {
    return { text, number: Number(text), label: `${text} ${unit}`, short: `x${text}`, word: '' }
  }
  const pretty = text.replace(/^(\d+(?:\.\d+)?)\s*([^\d\s].*)$/, '$1 $2') // "2case" -> "2 case"
  // the word after the number: "2case" / "2 case" -> "case"
  const word = text.replace(/^\d+(?:\.\d+)?\s*/, '').trim()
  return { text, number: 0, label: pretty, short: pretty, word }
}

// One API row = one simple product, or one size of a variable product.
function fromRow(row, site, catById) {
  const wholesale = toNumber(row.b2bPrice)
  const unit = row.unit || 'piece'
  const moq = parseMoq(row.moq, unit)

  const specs = [
    row.weight && ['Weight', row.weight],
    row.unit && ['Unit', row.unit],
    row.tasteNotes && ['Taste notes', cleanText(row.tasteNotes)],
    row.titleKm && ['Khmer name', row.titleKm],
  ].filter(Boolean)

  // Category + its parents, top level first, e.g. [{ name: 'Frozen Seafoods' }, { name: 'Oyster' }].
  const categoryPath = []
  for (let c = catById.get(row.categoryId), n = 0; c && n < 10; c = catById.get(c.parentId), n++) {
    categoryPath.unshift({ id: c.id, name: c.name })
  }

  return {
    id: row.variationId ? `${row.id}-${row.variationId}` : String(row.id),
    name: row.title || 'Unnamed product',
    nameKm: row.titleKm || '',
    category: SITE_LABELS[site] || 'Other', // the business (brand)
    siteSlug: site,
    categoryId: row.categoryId || null, // the POS product category
    categoryPath,
    price: wholesale > 0 ? wholesale : toNumber(row.price), // wholesale price when set
    // MOQ is free text in NOVA-POS: "12", "2case", "1 carton" ...
    minOrder: moq.number, // only when it is a plain number (used for the estimate total), else 0
    moqLabel: moq.label, // as written, e.g. "2 case"; a plain number gets the unit: "12 btl"
    moqWord: moq.word, // unit word from the MOQ, shown after the price: "$100.00 / case"
    moqShort: moq.short, // for cards: "x12" or "2 case"
    isWholesale: wholesale > 0 && moq.text !== '', // has both a B2B price and a minimum order
    unit,
    weight: row.weight || '',
    stock: row.stock === null || row.stock === undefined ? null : toNumber(row.stock), // null = unlimited
    image: row.imageUrl || null,
    color: '#4f7cff',
    summary: [row.weight, row.titleKm].filter(Boolean).join(' · '),
    description: cleanText(row.description),
    specs,
    tiers: [],
    status: row.status,
  }
}

export async function fetchStockProducts(signal) {
  const res = await fetch('/api/stock-products', {
    headers: { Accept: 'application/json' },
    cache: 'no-store', // never reuse a stale copy from the browser cache
    signal,
  })
  if (res.status === 401) throw new Error('Not authorised – check STOCK_SYNC_SECRET in .env')
  if (!res.ok) throw new Error(`Request failed (${res.status})`)

  const json = await res.json()

  // All businesses: { sites: { <site>: { products: [...] } } }
  // One business:   { site, products: [...] }
  const groups = json.sites
    ? Object.entries(json.sites).map(([site, v]) => [site, v.products || [], v.categories || []])
    : [[json.site, json.products || [], json.categories || []]]

  // Categories per business: { <site>: [{ id, name, parentId }] }
  // (older API versions don't send them – then there are simply no category filters)
  const categories = {}
  const products = []
  for (const [site, rows, cats] of groups) {
    categories[site] = cats
    const catById = new Map(cats.map((c) => [c.id, c]))
    for (const row of rows) products.push(fromRow(row, site, catById))
  }

  // Only published products that are ready for wholesale: B2B price AND minimum order filled in
  // (Stock > Website products). Anything without both is not shown on this site.
  return { products: products.filter((p) => p.status === 'published' && p.isWholesale), categories }
}
