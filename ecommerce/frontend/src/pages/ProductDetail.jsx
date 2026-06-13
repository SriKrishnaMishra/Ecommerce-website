import { useEffect, useState, useContext } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../api'
import { WishlistContext } from '../App'

export default function ProductDetail({ addToast, setCartCount }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [adding, setAdding] = useState(false)
  const [stickyVisible, setStickyVisible] = useState(false)
  const { wishlist, toggleWish } = useContext(WishlistContext)

  useEffect(() => {
    apiFetch(`/api/products/${id}/`)
      .then((p) => {
        setProduct(p)
        document.title = `${p.name} | MarketHub`
        // Track recently viewed
        const prev = JSON.parse(localStorage.getItem('recentlyViewed') || '[]')
        const next = [p, ...prev.filter((x) => x.id !== p.id)].slice(0, 8)
        localStorage.setItem('recentlyViewed', JSON.stringify(next))
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false))
  }, [id])

  // Show sticky bar after scrolling past hero
  useEffect(() => {
    const fn = () => setStickyVisible(window.scrollY > 300)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  async function addToCart() {
    setAdding(true)
    try {
      await apiFetch('/api/cart/add_item/', {
        method: 'POST',
        body: JSON.stringify({ product: product.id, quantity: qty }),
      })
      addToast?.('success', `"${product.name}" added to cart!`)
      setCartCount?.((c) => c + qty)
    } catch {
      addToast?.('error', 'Could not add to cart. Are you logged in?')
    } finally {
      setAdding(false)
    }
  }

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>
  if (!product) return (
    <div className="page">
      <div className="empty-state">
        <div className="es-icon">😕</div>
        <h3>Product not found</h3>
        <p>This product may have been removed.</p>
        <Link to="/products" className="btn btn-primary" style={{ marginTop: 16 }}>Back to Products</Link>
      </div>
    </div>
  )

  const inStock = product.inventory > 0
  const isWished = wishlist.includes(product.id)

  return (
    <div className="page animate-fade-up">
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28, fontSize: '.85rem', color: 'var(--text-3)' }}>
        <Link to="/products" style={{ color: 'var(--text-2)' }}>Products</Link>
        <span>›</span>
        <span style={{ color: 'var(--text)' }}>{product.name}</span>
      </div>

      <div className="detail-layout">
        {/* Image */}
        <div className="detail-img-wrap" style={{ position: 'relative' }}>
          <div className="detail-img">🛒</div>
          <button
            className={`wish-btn${isWished ? ' active' : ''}`}
            style={{ top: 14, right: 14 }}
            onClick={() => toggleWish(product)}
            title={isWished ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            {isWished ? '❤️' : '🤍'}
          </button>
        </div>

        {/* Info */}
        <div className="detail-info">
          <div className="detail-meta">
            <span className={`badge ${inStock ? 'badge-green' : 'badge-red'}`}>
              {inStock ? `✓ ${product.inventory} in stock` : '✗ Out of stock'}
            </span>
            {product.vendor_name && (
              <span className="badge badge-purple">🏪 {product.vendor_name}</span>
            )}
          </div>

          <h1 style={{ marginBottom: 0 }}>{product.name}</h1>

          {product.description && (
            <p className="detail-description">{product.description}</p>
          )}

          <div className="detail-price">${parseFloat(product.price).toFixed(2)}</div>

          {inStock && (
            <div>
              <div style={{ fontSize: '.82rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.04em' }}>
                Quantity
              </div>
              <div className="qty-row">
                <button className="qty-btn" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <input
                  className="qty-num"
                  type="number" min={1} max={product.inventory} value={qty}
                  onChange={(e) => setQty(Math.max(1, Math.min(product.inventory, parseInt(e.target.value) || 1)))}
                />
                <button className="qty-btn" onClick={() => setQty((q) => Math.min(product.inventory, q + 1))}>+</button>
              </div>
            </div>
          )}

          <div className="detail-actions">
            <button className="btn btn-primary btn-lg" disabled={!inStock || adding} onClick={addToCart}>
              {adding ? '⏳ Adding…' : '🛒 Add to Cart'}
            </button>
            <Link to="/cart" className="btn btn-outline btn-lg">View Cart</Link>
            <button
              className={`btn btn-lg ${isWished ? 'btn-danger' : 'btn-ghost'}`}
              onClick={() => toggleWish(product)}
              title={isWished ? 'Remove from wishlist' : 'Save to wishlist'}
            >
              {isWished ? '❤️' : '🤍'}
            </button>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[['📦', 'Free shipping on orders over $50'], ['↩️', '30-day easy returns'], ['🔒', 'Secure checkout']].map(([icon, txt]) => (
              <div key={txt} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '.85rem', color: 'var(--text-2)' }}>
                <span>{icon}</span> {txt}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sticky mobile cart bar */}
      <div className={`sticky-cart-bar${stickyVisible && inStock ? ' visible' : ''}`}>
        <div>
          <div style={{ fontWeight: 700 }}>{product.name}</div>
          <div style={{ color: 'var(--brand)', fontWeight: 800 }}>${parseFloat(product.price).toFixed(2)}</div>
        </div>
        <button className="btn btn-primary" disabled={!inStock || adding} onClick={addToCart} style={{ flexShrink: 0 }}>
          {adding ? '⏳' : '🛒 Add to Cart'}
        </button>
      </div>
    </div>
  )
}
