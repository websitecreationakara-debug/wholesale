import { useHashRoute } from './useHashRoute'
import { useProducts } from './useProducts'
import { SHOP, slugFromName } from './data/products'
import { ContactButton, ContactProvider } from './components/Contact'
import Hero from './components/Hero'
import ProductList from './pages/ProductList'
import ProductDetail from './pages/ProductDetail'
import ThemeToggle from './components/ThemeToggle'
import MobileMenu from './components/MobileMenu'
import BackToTop from './components/BackToTop'
import { useTheme } from './useTheme'
import './App.css'

function Skeletons() {
  return (
    <>
      <Hero products={[]} onBrowse={() => {}} />
      <ul className="grid" aria-busy="true" aria-label="Loading products">
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i}>
            <div className="card card--skeleton">
              <div className="card__top">
                <div className="skeleton skeleton--img" />
                <div className="card__info">
                  <div className="skeleton skeleton--line" />
                  <div className="skeleton skeleton--line skeleton--short" />
                  <div className="skeleton skeleton--price" />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

export default function App() {
  const [theme, toggleTheme] = useTheme()
  const route = useHashRoute()
  const { products, categories, loading, error, retry } = useProducts()
  const onDetail = route.page === 'detail'

  // Which business "Contact to order" should open: the product's business on a
  // product page, or the selected brand on the list. None -> the picker.
  const contactProduct = onDetail ? (products.find((p) => p.id === route.id) ?? null) : null
  const contactSlug = onDetail
    ? (contactProduct?.siteSlug ?? null)
    : slugFromName(route.listParams.get('brand'))

  let content
  if (loading) {
    content = <Skeletons />
  } else if (error) {
    content = (
      <div className="empty">
        <h2>Couldn’t load products</h2>
        <p>{error.message}</p>
        <button type="button" className="btn btn--dark" onClick={retry}>
          Try again
        </button>
      </div>
    )
  } else if (products.length === 0) {
    content = (
      <>
        <Hero products={[]} onBrowse={() => {}} contactSlug={null} />
        <div className="empty">
          <h2>No products available yet</h2>
          <p>Our wholesale price list is being updated. Please check back soon or contact us.</p>
          <ContactButton slug={null} className="btn btn--dark" />
        </div>
      </>
    )
  } else {
    // The list stays mounted (just hidden) on a product page, so filters survive "back".
    content = (
      <>
        <div hidden={onDetail}>
          <ProductList products={products} categories={categories} params={route.listParams} />
        </div>
        {onDetail && <ProductDetail id={route.id} products={products} />}
      </>
    )
  }

  return (
    <ContactProvider>
      <header className="site-header">
        <MobileMenu
          products={products}
          categories={categories}
          brand={onDetail ? null : (route.listParams.get('brand') ?? '')}
          cat={route.listParams.get('cat')}
          contactSlug={contactSlug}
          contactProduct={contactProduct}
        />
        <a className="brand" href="#/">
          <img className="brand__mark" src="/logo.png" alt="" width="40" height="40" />
          {SHOP.name}
        </a>
        <div className="site-header__actions">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <ContactButton slug={contactSlug} product={contactProduct} className="btn btn--dark btn--sm" />
        </div>
      </header>

      <main className="container">{content}</main>

      <footer className="site-footer">
        <div className="site-footer__cta">
          <div>
            <h2>Ready to place a bulk order?</h2>
            <p>{SHOP.footerNote}</p>
          </div>
          <ContactButton slug={contactSlug} product={contactProduct} className="btn btn--light btn--lg" />
        </div>
        <p className="site-footer__copy">
          © {new Date().getFullYear()} {SHOP.name}. All rights reserved.
        </p>
      </footer>

      <BackToTop />
    </ContactProvider>
  )
}
