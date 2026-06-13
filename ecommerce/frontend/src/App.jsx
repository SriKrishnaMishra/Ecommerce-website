import { useEffect, useState, createContext, useContext } from 'react'
import { Routes, Route, Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { apiFetch } from './api'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Vendors from './pages/Vendors'
import VendorDetail from './pages/VendorDetail'
import Cart from './pages/Cart'
import Orders from './pages/Orders'
import Wishlist from './pages/Wishlist'

/* ── Contexts ── */
export const WishlistContext = createContext({ wishlist: [], toggleWish: () => {} })
export const ThemeContext = createContext({ dark: false, toggle: () => {} })

/* ── Toast hook ── */
export function useToast() {
  const [toasts, setToasts] = useState([])
  function addToast(type, msg) {
    const id = Date.now()
    setToasts((t) => [...t, { id, type, msg }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000)
  }
  return { toasts, addToast }
}

function ToastContainer({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span className="toast-icon">{t.type === 'success' ? '✅' : '❌'}</span>
          {t.msg}
        </div>
      ))}
    </div>
  )
}

/* ── Progress bar ── */
function ProgressBar({ loading }) {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    if (loading) { setWidth(30); setTimeout(() => setWidth(70), 200) }
    else { setWidth(100); setTimeout(() => setWidth(0), 400) }
  }, [loading])
  if (!width) return null
  return <div className="progress-bar" style={{ width: `${width}%` }} />
}

/* ── Back to top ── */
function BackToTop() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const fn = () => setVisible(window.scrollY > 300)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])
  return (
    <button
      className={`back-top${visible ? ' visible' : ''}`}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      title="Back to top"
    >↑</button>
  )
}

/* ── Auth Modal ── */
function AuthModal({ onClose, onLogin }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function submit(e) {
    e.preventDefault(); setError(null); setLoading(true)
    try {
      if (mode === 'login') {
        const resp = await fetch('/api/auth/login/', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: form.username, password: form.password }),
        })
        const data = await resp.json()
        if (!resp.ok) throw new Error(data.detail || 'Login failed')
        localStorage.setItem('authToken', data.token)
        onLogin(data); onClose()
      } else {
        const resp = await fetch('/api/auth/register/', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: form.username, email: form.email, password: form.password }),
        })
        const data = await resp.json()
        if (!resp.ok) throw new Error(Object.values(data).flat().join(' '))
        setMode('login'); setError(null)
        setForm({ username: form.username, email: '', password: '' })
      }
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-title"><h2>{mode === 'login' ? '👋 Welcome back' : '🚀 Join MarketHub'}</h2></div>
        <p className="modal-subtitle">{mode === 'login' ? 'Sign in to your account to continue.' : 'Create your free account today.'}</p>
        {error && <div className="alert alert-error">⚠️ {error}</div>}
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input className="form-input" placeholder="your_username" value={form.username} onChange={set('username')} required autoFocus />
          </div>
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" placeholder="••••••••" value={form.password} onChange={set('password')} required />
          </div>
          <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={loading}>
            {loading ? '⏳ Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
        <div className="auth-toggle">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(null) }}>
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Navbar ── */
function Navbar({ user, onAuthClick, onLogout, cartCount, wishCount }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { dark, toggle } = useContext(ThemeContext)
  const location = useLocation()

  useEffect(() => { setMenuOpen(false) }, [location])
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  return (
    <>
      <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
        <div className="navbar-inner">
          <Link to="/" className="navbar-brand">
            <div className="navbar-brand-icon">🛍️</div>
            MarketHub
          </Link>
          <div className="navbar-links">
            <NavLink to="/products">Products</NavLink>
            <NavLink to="/vendors">Vendors</NavLink>
            <NavLink to="/wishlist">❤️ Wishlist {wishCount > 0 && <span className="cart-count" style={{ position:'static', display:'inline-flex', marginLeft:2 }}>{wishCount}</span>}</NavLink>
            {user && <NavLink to="/orders">📋 Orders</NavLink>}
          </div>
          <div className="navbar-right">
            <NavLink to="/cart" className={({ isActive }) => `cart-btn${isActive ? ' active' : ''}`}>
              🛒 <span>Cart</span>
              {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            </NavLink>
            <button className="theme-toggle" onClick={toggle} title="Toggle theme">
              {dark ? '☀️' : '🌙'}
            </button>
            {user ? (
              <>
                <div className="navbar-avatar">{user.username[0].toUpperCase()}</div>
                <button className="btn btn-ghost btn-sm" onClick={onLogout}>Sign out</button>
              </>
            ) : (
              <button className="btn btn-primary btn-sm" onClick={onAuthClick}>Sign in</button>
            )}
            <button className={`hamburger${menuOpen ? ' open' : ''}`} onClick={() => setMenuOpen((o) => !o)}>
              <span /><span /><span />
            </button>
          </div>
        </div>
      </nav>
      {menuOpen && (
        <div className="mobile-menu">
          <Link to="/products">🛍️ Products</Link>
          <Link to="/vendors">🏪 Vendors</Link>
          <Link to="/wishlist">❤️ Wishlist</Link>
          <Link to="/cart">🛒 Cart {cartCount > 0 && `(${cartCount})`}</Link>
          {user && <Link to="/orders">📋 My Orders</Link>}
          <div style={{ borderTop: '1px solid var(--border)', marginTop: 8, paddingTop: 8 }}>
            {user ? (
              <button onClick={onLogout}>Sign out ({user.username})</button>
            ) : (
              <button onClick={() => { setMenuOpen(false); onAuthClick() }}>Sign in / Register</button>
            )}
          </div>
        </div>
      )}
    </>
  )
}

/* ── Home ── */
function Home({ onAuthClick }) {
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [recentlyViewed, setRecentlyViewed] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const navigate = useNavigate()
  const { wishlist, toggleWish } = useContext(WishlistContext)

  useEffect(() => {
    document.title = 'MarketHub — Shop smarter'
    apiFetch('/api/products/')
      .then((d) => setFeaturedProducts(Array.isArray(d) ? d.slice(0, 4) : []))
      .catch(() => setFeaturedProducts([]))
      .finally(() => setLoadingProducts(false))
    const rv = JSON.parse(localStorage.getItem('recentlyViewed') || '[]')
    if (rv.length) setRecentlyViewed(rv.slice(0, 4))
  }, [])

  return (
    <>
      <div className="hero">
        <div className="hero-inner">
          <div className="hero-eyebrow">🎉 New vendors joining every week</div>
          <h1>Shop smarter.<br />Sell anywhere.</h1>
          <p>Discover thousands of products from verified vendors — all in one seamless marketplace.</p>
          <div className="hero-actions">
            <button className="btn btn-lg btn-white" onClick={() => navigate('/products')}>Browse Products</button>
            <button className="btn btn-lg btn-glass" onClick={() => navigate('/vendors')}>Meet Vendors</button>
          </div>
          <div className="hero-stats">
            {[['500+', 'Products'], ['50+', 'Vendors'], ['99%', 'Satisfaction']].map(([n, l]) => (
              <div key={l}>
                <div className="hero-stat-num">{n}</div>
                <div className="hero-stat-lbl">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <div className="recently-viewed">
          <div className="section-inner">
            <div className="section-header">
              <h2>🕐 Recently Viewed</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => { localStorage.removeItem('recentlyViewed'); setRecentlyViewed([]) }}>Clear</button>
            </div>
            <div className="grid grid-4">
              {recentlyViewed.map((p, i) => (
                <div className="card" key={p.id} style={{ animationDelay: `${i * 0.06}s` }}>
                  <div className="card-img-wrap">
                    <div className="card-img" style={{ height: 140, fontSize: '3rem' }}>🛒</div>
                    <button className={`wish-btn${wishlist.includes(p.id) ? ' active' : ''}`} onClick={() => toggleWish(p)}>
                      {wishlist.includes(p.id) ? '❤️' : '🤍'}
                    </button>
                  </div>
                  <div className="card-body">
                    <div className="card-title">{p.name}</div>
                    <div className="card-price">${parseFloat(p.price).toFixed(2)}</div>
                  </div>
                  <div className="card-footer">
                    <Link to={`/products/${p.id}`} className="btn btn-primary btn-sm" style={{ flex: 1, textAlign: 'center' }}>View</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Featured Products */}
      <div className="section">
        <div className="section-inner">
          <div className="section-header">
            <h2>✨ Featured Products</h2>
            <Link to="/products" className="btn btn-ghost btn-sm">View all →</Link>
          </div>
          {loadingProducts ? (
            <div className="grid grid-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="skeleton-card">
                  <div className="skeleton skeleton-img" />
                  <div className="skeleton skeleton-line" />
                  <div className="skeleton skeleton-line short" />
                  <div className="skeleton skeleton-line price" style={{ marginBottom: 16 }} />
                </div>
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-4">
              {featuredProducts.map((p, i) => (
                <div className="card" key={p.id} style={{ animationDelay: `${i * 0.07}s` }}>
                  <div className="card-img-wrap">
                    <div className="card-img">🛒</div>
                    <div className="card-img-overlay">
                      <Link to={`/products/${p.id}`} className="btn btn-sm btn-white">Quick View</Link>
                    </div>
                    <button className={`wish-btn${wishlist.includes(p.id) ? ' active' : ''}`} onClick={() => toggleWish(p)}>
                      {wishlist.includes(p.id) ? '❤️' : '🤍'}
                    </button>
                  </div>
                  <div className="card-body">
                    <div className="card-title">{p.name}</div>
                    {p.vendor_name && <div className="card-subtitle">by {p.vendor_name}</div>}
                    <div className="card-price">${parseFloat(p.price).toFixed(2)}</div>
                    <span className={`badge ${p.inventory > 0 ? 'badge-green' : 'badge-red'}`}>
                      {p.inventory > 0 ? '✓ In stock' : '✗ Out of stock'}
                    </span>
                  </div>
                  <div className="card-footer">
                    <Link to={`/products/${p.id}`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>View Details</Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="es-icon">📦</div>
              <h3>No products yet</h3>
              <p>Check back soon — vendors are adding products.</p>
            </div>
          )}
        </div>
      </div>

      {/* Features */}
      <div className="features">
        <div className="features-inner">
          <div className="features-header">
            <h2>Why choose MarketHub?</h2>
            <p>Everything you need from sellers you can trust, all in one place.</p>
          </div>
          <div className="grid grid-3">
            {[
              { icon: '🏪', title: 'Multi-Vendor', desc: 'Shop from hundreds of independent vendors in a single checkout experience.' },
              { icon: '🔒', title: 'Secure Payments', desc: 'Every transaction is encrypted and protected at every step of the way.' },
              { icon: '📦', title: 'Fast Delivery', desc: 'Track your orders in real-time from purchase to doorstep.' },
              { icon: '⭐', title: 'Verified Sellers', desc: 'All vendors are reviewed and approved before listing products.' },
              { icon: '💬', title: '24/7 Support', desc: 'Our team is always ready to help you with any questions or issues.' },
              { icon: '↩️', title: 'Easy Returns', desc: 'Not happy? Return any product within 30 days, no questions asked.' },
            ].map((f, i) => (
              <div className="feature-card" key={f.title} style={{ animationDelay: `${i * 0.06}s` }}>
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="section" style={{ background: 'var(--surface)' }}>
        <div className="section-inner">
          <div style={{ background: 'linear-gradient(135deg, var(--brand) 0%, #a855f7 100%)', borderRadius: 'var(--radius)', padding: '56px 40px', textAlign: 'center', boxShadow: 'var(--shadow-brand)' }}>
            <h2 style={{ color: '#fff', marginBottom: 12, fontSize: '2rem' }}>Ready to start shopping?</h2>
            <p style={{ color: 'rgba(255,255,255,.8)', marginBottom: 28 }}>Join thousands of happy customers on MarketHub today.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-lg btn-white" onClick={() => navigate('/products')}>Shop Now</button>
              <button className="btn btn-lg btn-glass" onClick={onAuthClick}>Create Account</button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

/* ── Footer ── */
function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">🛍️ MarketHub</div>
            <p className="footer-desc">The modern multi-vendor marketplace connecting buyers with the best sellers worldwide.</p>
          </div>
          <div className="footer-col">
            <h4>Shop</h4>
            <Link to="/products">All Products</Link>
            <Link to="/vendors">Vendors</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/cart">Cart</Link>
          </div>
          <div className="footer-col">
            <h4>Account</h4>
            <Link to="/orders">My Orders</Link>
            <a href="#">Profile</a>
            <a href="#">Settings</a>
          </div>
          <div className="footer-col">
            <h4>Support</h4>
            <a href="#">Help Center</a>
            <a href="#">Contact Us</a>
            <a href="#">Returns</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span className="footer-copy">© 2025 MarketHub. All rights reserved.</span>
          <div style={{ display: 'flex', gap: 16 }}>
            <a href="#" style={{ fontSize: '.82rem', color: 'var(--text-3)' }}>Privacy</a>
            <a href="#" style={{ fontSize: '.82rem', color: 'var(--text-3)' }}>Terms</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

/* ── App ── */
export default function App() {
  const [user, setUser] = useState(null)
  const [showAuth, setShowAuth] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('wishlist') || '[]'))
  const [wishItems, setWishItems] = useState(() => JSON.parse(localStorage.getItem('wishlistItems') || '[]'))
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')
  const [pageLoading, setPageLoading] = useState(false)
  const { toasts, addToast } = useToast()
  const location = useLocation()

  // Apply dark mode
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  // Show progress bar on route change
  useEffect(() => {
    setPageLoading(true)
    const t = setTimeout(() => setPageLoading(false), 500)
    return () => clearTimeout(t)
  }, [location.pathname])

  useEffect(() => {
    if (user) {
      apiFetch('/api/cart/').then((c) => setCartCount(c?.items?.length ?? 0)).catch(() => {})
    }
  }, [user])

  function toggleWish(product) {
    setWishlist((prev) => {
      const next = prev.includes(product.id) ? prev.filter((x) => x !== product.id) : [...prev, product.id]
      localStorage.setItem('wishlist', JSON.stringify(next))
      return next
    })
    setWishItems((prev) => {
      const exists = prev.find((x) => x.id === product.id)
      const next = exists ? prev.filter((x) => x.id !== product.id) : [...prev, product]
      localStorage.setItem('wishlistItems', JSON.stringify(next))
      return next
    })
  }

  function logout() {
    localStorage.removeItem('authToken')
    setUser(null); setCartCount(0)
  }

  return (
    <ThemeContext.Provider value={{ dark, toggle: () => setDark((d) => !d) }}>
      <WishlistContext.Provider value={{ wishlist, wishItems, toggleWish }}>
        <ProgressBar loading={pageLoading} />
        <Navbar user={user} onAuthClick={() => setShowAuth(true)} onLogout={logout} cartCount={cartCount} wishCount={wishlist.length} />
        {showAuth && <AuthModal onClose={() => setShowAuth(false)} onLogin={setUser} />}
        <ToastContainer toasts={toasts} />
        <BackToTop />
        <Routes>
          <Route path="/" element={<Home onAuthClick={() => setShowAuth(true)} />} />
          <Route path="/products" element={<Products addToast={addToast} setCartCount={setCartCount} />} />
          <Route path="/products/:id" element={<ProductDetail addToast={addToast} setCartCount={setCartCount} />} />
          <Route path="/vendors" element={<Vendors />} />
          <Route path="/vendors/:id" element={<VendorDetail addToast={addToast} setCartCount={setCartCount} />} />
          <Route path="/cart" element={<Cart addToast={addToast} setCartCount={setCartCount} />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/wishlist" element={<Wishlist addToast={addToast} setCartCount={setCartCount} />} />
        </Routes>
        <Footer />
      </WishlistContext.Provider>
    </ThemeContext.Provider>
  )
}
