import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../api'

export default function VendorDetail({ addToast, setCartCount }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [vendor, setVendor] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [addingId, setAddingId] = useState(null)

  useEffect(() => {
    Promise.all([
      apiFetch(`/api/vendors/${id}/`),
      apiFetch(`/api/products/?vendor=${id}`),
    ])
      .then(([v, p]) => { setVendor(v); setProducts(Array.isArray(p) ? p : []) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  async function quickAdd(e, product) {
    e.preventDefault()
    setAddingId(product.id)
    try {
      await apiFetch('/api/cart/add_item/', {
        method: 'POST',
        body: JSON.stringify({ product: product.id, quantity: 1 }),
      })
      addToast?.('success', `"${product.name}" added to cart!`)
      setCartCount?.((c) => c + 1)
    } catch {
      addToast?.('error', 'Login to add items to cart.')
    } finally {
      setAddingId(null)
    }
  }

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>
  if (!vendor) return (
    <div className="page">
      <div className="empty-state">
        <div className="es-icon">🏪</div>
        <h3>Vendor not found</h3>
        <Link to="/vendors" className="btn btn-primary" style={{ marginTop: 16 }}>Back to Vendors</Link>
      </div>
    </div>
  )

  return (
    <div className="page animate-fade-up">
      <button className="btn btn-ghost btn-sm" style={{ marginBottom: 24 }} onClick={() => navigate(-1)}>
        ← Back
      </button>

      {/* Vendor banner */}
      <div className="vendor-banner">
        <div className="vendor-avatar">🏪</div>
        <div className="vendor-banner-info">
          <h1>{vendor.name}</h1>
          {vendor.description
            ? <p>{vendor.description}</p>
            : <p style={{ fontStyle: 'italic', opacity: .7 }}>No description provided.</p>
          }
          <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className={`badge ${vendor.is_approved ? 'badge-green' : 'badge-amber'}`}>
              {vendor.is_approved ? '✓ Verified Seller' : '⏳ Pending Approval'}
            </span>
            <span className="badge badge-purple">{products.length} Products</span>
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="section-header">
        <h2>Products by {vendor.name}</h2>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <div className="es-icon">📦</div>
          <h3>No products listed yet</h3>
          <p>This vendor hasn't added any products.</p>
          <Link to="/products" className="btn btn-ghost" style={{ marginTop: 8 }}>Browse all products</Link>
        </div>
      ) : (
        <div className="grid grid-4">
          {products.map((p, i) => (
            <div className="card" key={p.id} style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="card-img-wrap">
                <div className="card-img">🛒</div>
                <div className="card-img-overlay">
                  <button
                    className="btn btn-sm btn-white"
                    onClick={(e) => quickAdd(e, p)}
                    disabled={!p.inventory || addingId === p.id}
                  >
                    {addingId === p.id ? '⏳' : '+ Add to Cart'}
                  </button>
                </div>
              </div>
              <div className="card-body">
                <div className="card-title">{p.name}</div>
                <div className="card-price">${parseFloat(p.price).toFixed(2)}</div>
                <span className={`badge ${p.inventory > 0 ? 'badge-green' : 'badge-red'}`}>
                  {p.inventory > 0 ? `✓ ${p.inventory} in stock` : '✗ Out of stock'}
                </span>
              </div>
              <div className="card-footer">
                <Link
                  to={`/products/${p.id}`}
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1, textAlign: 'center' }}
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
