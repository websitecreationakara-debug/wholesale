import { useMemo, useRef } from 'react'
import Hero from '../components/Hero'
import ProductCard from '../components/ProductCard'
import Pagination from '../components/Pagination'
import Select from '../components/Select'
import { DEFAULT_LIMIT, LIMITS, setListParams } from '../useHashRoute'

const SORTS = {
  featured: 'Featured',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  name: 'Name: A to Z',
}

const SORT_OPTIONS = Object.entries(SORTS).map(([value, label]) => ({ value, label }))
const LIMIT_OPTIONS = LIMITS.map((n) => ({ value: n, label: String(n) }))

const outOfStock = (p) => (p.stock === 0 ? 1 : 0)

export default function ProductList({ products, categories, params }) {
  const gridTop = useRef(null)
  const resultsTop = useRef(null)

  const counts = useMemo(() => {
    const map = {}
    for (const p of products) map[p.category] = (map[p.category] || 0) + 1
    return map
  }, [products])

  // Everything below comes from the URL (#/?page=2&limit=24&brand=...).
  const brand = counts[params.get('brand')] ? params.get('brand') : 'All'
  const query = params.get('q') || ''
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'featured'
  const onlyInStock = params.get('stock') === '1'
  const limit = LIMITS.includes(Number(params.get('limit'))) ? Number(params.get('limit')) : DEFAULT_LIMIT
  const requestedPage = Math.max(1, parseInt(params.get('page'), 10) || 1)

  // Categories, as in the POS: each business has its own tree. A category counts
  // (and filters) everything inside it, sub-categories included.
  const siteSlug = brand === 'All' ? null : (products.find((p) => p.category === brand)?.siteSlug ?? null)

  const tree = useMemo(() => {
    const cats = siteSlug ? categories[siteSlug] || [] : []
    const byId = new Map(cats.map((c) => [c.id, c]))
    const parentOf = (id) => {
      const parent = byId.get(id)?.parentId
      return parent && byId.has(parent) ? parent : null
    }
    const counts = new Map()
    for (const p of products) {
      if (p.siteSlug !== siteSlug || !p.categoryId) continue
      for (let id = p.categoryId, n = 0; id && byId.has(id) && n < 10; id = parentOf(id), n++) {
        counts.set(id, (counts.get(id) || 0) + 1)
      }
    }
    const kids = new Map() // parent id ('' = top level) -> categories that have products
    for (const c of cats) {
      if (!counts.get(c.id)) continue
      const key = parentOf(c.id) || ''
      if (!kids.has(key)) kids.set(key, [])
      kids.get(key).push(c)
    }
    return { byId, parentOf, counts, kids }
  }, [products, categories, siteSlug])

  const cat = tree.byId.has(params.get('cat')) ? params.get('cat') : ''
  const path = [] // selected category and its parents, top level first
  for (let id = cat, n = 0; id && n < 10; id = tree.parentOf(id), n++) path.unshift(id)

  // One row of chips for the top level, then one more row under each selected parent.
  const catRows = []
  if (tree.kids.get('')?.length) catRows.push({ parent: '', items: tree.kids.get('') })
  for (const id of path) if (tree.kids.get(id)?.length) catRows.push({ parent: id, items: tree.kids.get(id) })
  const hasAnyCategories = Object.values(categories).some((list) => list.length > 0)

  const state = { page: requestedPage, limit, brand, cat, q: query, sort, stock: onlyInStock }
  // Changing a filter or the page size goes back to page 1.
  const update = (patch, opts) => setListParams({ ...state, page: 1, ...patch }, opts)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const inCategory = (p) => {
      for (let id = p.categoryId, n = 0; id && n < 10; id = tree.parentOf(id), n++) if (id === cat) return true
      return false
    }
    const list = products.filter(
      (p) =>
        (brand === 'All' || p.category === brand) &&
        (!cat || inCategory(p)) &&
        (!onlyInStock || p.stock !== 0) &&
        (!q || p.name.toLowerCase().includes(q) || p.nameKm.toLowerCase().includes(q)),
    )
    const sorted = [...list]
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price)
    else if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price)
    else if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name))
    else sorted.sort((a, b) => outOfStock(a) - outOfStock(b)) // featured: in-stock first (stable)
    return sorted
  }, [products, brand, cat, tree, query, sort, onlyInStock])

  const totalPages = Math.max(1, Math.ceil(visible.length / limit))
  const page = Math.min(requestedPage, totalPages)
  const start = (page - 1) * limit
  const shown = visible.slice(start, start + limit)

  const goTo = (n) => {
    setListParams({ ...state, page: n })
    resultsTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  // The filter bar is hidden on phones and tablets, so scroll to the results there.
  const browse = () => {
    const target = gridTop.current?.offsetHeight ? gridTop : resultsTop
    target.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <Hero products={products} onBrowse={browse} contactSlug={siteSlug} />

      <div className="toolbar" ref={gridTop}>
        <div className="toolbar__row">
          <div className="chips" role="group" aria-label="Filter by brand">
            <button
              type="button"
              className={`chip${brand === 'All' ? ' chip--active' : ''}`}
              aria-pressed={brand === 'All'}
              onClick={() => update({ brand: 'All', cat: '' })}
            >
              All <span>{products.length}</span>
            </button>
            {Object.keys(counts).map((c) => (
              <button
                key={c}
                type="button"
                className={`chip${c === brand ? ' chip--active' : ''}`}
                aria-pressed={c === brand}
                onClick={() => update({ brand: c, cat: '' })}
              >
                {c} <span>{counts[c]}</span>
              </button>
            ))}
          </div>

          <div className="controls">
            <div className="searchbox">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                placeholder="Search products…"
                aria-label="Search products"
                value={query}
                onChange={(e) => update({ q: e.target.value }, { replace: true })}
              />
            </div>
            <Select
              label="Sort products"
              value={sort}
              options={SORT_OPTIONS}
              onChange={(v) => update({ sort: v })}
            />
            <label className="switch">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => update({ stock: e.target.checked })}
              />
              <span className="switch__track" aria-hidden="true" />
              In stock only
            </label>
          </div>
        </div>
      </div>

      {(catRows.length > 0 || (!siteSlug && hasAnyCategories)) && (
        <div className="catbar">
          {siteSlug ? (
            catRows.map((row, k) => {
              const allActive = k === 0 ? path.length === 0 : path.length === k
              return (
                <div className="chips chips--sub" key={row.parent || 'top'} role="group" aria-label="Filter by category">
                  <button
                    type="button"
                    className={`chip chip--sm${allActive ? ' chip--on' : ''}`}
                    aria-pressed={allActive}
                    onClick={() => update({ cat: row.parent })}
                  >
                    {k === 0 ? 'All categories' : `All ${tree.byId.get(row.parent).name}`}
                  </button>
                  {row.items.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`chip chip--sm${path[k] === c.id ? ' chip--on' : ''}`}
                      aria-pressed={path[k] === c.id}
                      onClick={() => update({ cat: c.id })}
                    >
                      {c.name} <span>{tree.counts.get(c.id)}</span>
                    </button>
                  ))}
                </div>
              )
            })
          ) : (
            <p className="catbar__hint">Choose a brand above to browse by category.</p>
          )}
        </div>
      )}

      <div className="results" ref={resultsTop}>
        <p>
          {visible.length === 0 ? (
            'No products'
          ) : (
            <>
              Showing{' '}
              <strong>
                {start + 1}–{start + shown.length}
              </strong>{' '}
              of <strong>{visible.length}</strong> products
            </>
          )}
        </p>
        <label className="perpage">
          Per page
          <Select
            size="sm"
            label="Products per page"
            value={limit}
            options={LIMIT_OPTIONS}
            onChange={(v) => update({ limit: v })}
          />
        </label>
      </div>

      {visible.length === 0 ? (
        <div className="empty">
          <h2>No products found</h2>
          <p>Try a different search or clear the filters.</p>
          <button
            type="button"
            className="btn btn--dark"
            onClick={() => setListParams({ page: 1, limit })}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="grid">
          {shown.map((p) => (
            <li key={p.id}>
              <ProductCard p={p} />
            </li>
          ))}
        </ul>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={goTo} />
    </>
  )
}
