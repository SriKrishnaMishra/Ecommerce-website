import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { WishlistContext } from '../App'
import { apiFetch } from '../api'
import { useEffect } from 'react'

export default function Wishlist({ addToast, setCartCount }) {
  const { wishItems, toggleWish } = useContext(WishlistContext)

  useEffect(() => { document.title = 'Wishlist | MarketHub' }, [])

  async function addToCart(product) {
    try {
      await apiFetch('/api/cart/add_item/', {
        method: 'POST',
        body: JSON.stringify({ product: product.id, quantity: 1 }),
      })
      addToast?.('success', `"${product.name}" added to cart!`)
      setCartCount?.((c) => c + 1)
    } catch {
      addToast?.('error', 'Login to add items to cart.')
    }
  }

  return (
    <div className="page">
      <div className="page-header animate-fade-up">
        <h1>❤️ Wishlist</h1>
        <p>{wishItems.length} saved item{wishItems.length !== 1 ? 's' : ''}</p>
      </div>

      {wishItems.length === 0 ? (
        <div className="empty-state">
          <div className="es-icon">🤍</div>
          <h3>Your wishlist is empty</h3>
          <p>Save products you love by clicking the ❤️ heart icon.</p>
          <Link to="/products" className="btn btn-primary" style={{ marginTop: 8 }}>Browse Products</Link>
        </div>
      ) : (
        <div className="grid grid-4">
          {wishItems.map((p, i) => (
            <div className="card" key={p.id} style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="card-img-wrap">
                <div className="card-img">🛒</div>
                <button className="wish-btn active" onClick={() => toggleWish(p)} title="Remove from wishlist">❤️</button>
              </div>
              <div className="card-body">
                <div className="card-title">{p.name}</div>
                {p.vendor_name && <div className="card-subtitle">by {p.vendor_name}</div>}
                <div className="card-price">${parseFloat(p.price || 0).toFixed(2)}</div>
              </div>
              <div className="card-footer">
                <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => addToCart(p)}>
                  🛒 Add to Cart
                </button>
                <Link to={`/products/${p.id}`} className="btn btn-ghost btn-sm">View</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
