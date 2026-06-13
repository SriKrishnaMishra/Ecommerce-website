import { useEffect, useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../api'
import { WishlistContext } from '../App'

function SkeletonGrid() {
  return (
    <div className="grid grid-4">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="skeleton-card">
          <div className="skeleton skeleton-img" />
          <div style={{ padding: '0 4px' }}>
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-line price" style={{ marginBottom: 16 }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Products({ addToast, setCartCount }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('default')
  const [category, setCategory] = useState('All')
  const [addingId, setAddingId] = useState(null)
  const { wishlist, toggleWish } = useContext(WishlistContext)

  useEffect(() => {
    document.title = 'Products | MarketHub'
    apiFetch('/api/products/')
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [])

  async function quickAdd(e, product) {
    e.preventDefault(); e.stopPropagation()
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

  // Build category chips from data
  const categories = ['All', ...new Set(products.map((p) => p.category).filter(Boolean))]

  let filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
    const matchCat = category === 'All' || p.category === category
    return matchSearch && matchCat
  })
  if (sort === 'price-asc')  filtered = [...filtered].sort((a, b) => a.price - b.price)
  if (sort === 'price-desc') filtered = [...filtered].sort((a, b) => b.price - a.price)
  if (sort === 'name')       filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'stock')      filtered = [...filtered].sort((a, b) => b.inventory - a.inventory)

  return (
    <div className="page">
      <div className="page-header animate-fade-up">
        <h1>All Products</h1>
        <p>{products.length} products available from our vendors</p>
      </div>

      <div className="filter-bar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="default">Sort: Default</option>
          <option value="price-asc">Price: Low → High</option>
          <option value="price-desc">Price: High → Low</option>
          <option value="name">Name: A → Z</option>
          <option value="stock">Most in Stock</option>
        </select>
        {search && <span className="badge badge-purple">{filtered.length} results</span>}
      </div>

      {/* Category chips */}
      {categories.length > 1 && (
        <div className="chip-bar">
          {categories.map((c) => (
            <button key={c} className={`chip${category === c ? ' active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>
      )}

      {loading ? (
        <SkeletonGrid />
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="es-icon">🔍</div>
          <h3>No products found</h3>
          <p>Try a different search term or category.</p>
          <button className="btn btn-ghost" onClick={() => { setSearch(''); setCategory('All') }}>Clear filters</button>
        </div>
      ) : (
        <div className="grid grid-4">
          {filtered.map((p, i) => (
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
                <button
                  className={`wish-btn${wishlist.includes(p.id) ? ' active' : ''}`}
                  onClick={() => toggleWish(p)}
                >
                  {wishlist.includes(p.id) ? '❤️' : '🤍'}
                </button>
              </div>
              <div className="card-body">
                <div className="card-title">{p.name}</div>
                {p.vendor_name && <div className="card-subtitle">by {p.vendor_name}</div>}
                <div className="card-price">${parseFloat(p.price).toFixed(2)}</div>
                <span className={`badge ${p.inventory > 0 ? 'badge-green' : 'badge-red'}`}>
                  {p.inventory > 0 ? `✓ ${p.inventory} in stock` : '✗ Out of stock'}
                </span>
              </div>
              <div className="card-footer">
                <Link to={`/products/${p.id}`} className="btn btn-primary btn-sm" style={{ flex: 1, textAlign: 'center' }}>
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
