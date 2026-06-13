import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../api'

export default function Cart({ addToast, setCartCount }) {
  const [cart, setCart] = useState({ items: [] })
  const [loading, setLoading] = useState(true)
  const [checkingOut, setCheckingOut] = useState(false)
  const [promo, setPromo] = useState('')
  const [promoApplied, setPromoApplied] = useState(false)

  useEffect(() => {
    document.title = 'Cart | MarketHub'
    apiFetch('/api/cart/')
      .then(setCart)
      .catch(() => setCart({ items: [] }))
      .finally(() => setLoading(false))
  }, [])

  async function checkout() {
    setCheckingOut(true)
    try {
      const token = localStorage.getItem('authToken')
      const resp = await fetch('/api/cart/checkout/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Token ${token}` } : {}),
        },
        body: JSON.stringify({}),
      })
      const data = await resp.json()
      if (!resp.ok) throw new Error(data.detail || 'Checkout failed')
      setCart({ items: [] })
      setCartCount?.(0)
      addToast?.('success', `🎉 Order #${data.id} placed successfully!`)
    } catch (err) {
      addToast?.('error', err.message)
    } finally {
      setCheckingOut(false)
    }
  }

  function applyPromo() {
    if (promo.trim().toUpperCase() === 'SAVE10') {
      setPromoApplied(true)
      addToast?.('success', 'Promo code applied! 10% off.')
    } else {
      addToast?.('error', 'Invalid promo code.')
    }
  }

  const subtotal = cart.items.reduce((s, it) => s + parseFloat(it.price || 0) * it.quantity, 0)
  const discount = promoApplied ? subtotal * 0.1 : 0
  const shipping = cart.items.length > 0 ? (subtotal > 50 ? 0 : 5.99) : 0
  const total = subtotal - discount + shipping

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>

  return (
    <div className="page">
      <div className="page-header animate-fade-up">
        <h1>Your Cart</h1>
        <p>{cart.items.length} {cart.items.length === 1 ? 'item' : 'items'}</p>
      </div>

      {cart.items.length === 0 ? (
        <div className="empty-state">
          <div className="es-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Looks like you haven't added anything yet.</p>
          <Link to="/products" className="btn btn-primary btn-lg" style={{ marginTop: 8 }}>
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          {/* Items */}
          <div className="cart-items-section">
            <h2>Items ({cart.items.length})</h2>
            {cart.items.map((item, i) => (
              <div className="cart-item" key={item.id} style={{ animationDelay: `${i * 0.06}s` }}>
                <div className="cart-thumb">🛒</div>
                <div className="cart-item-info">
                  <div className="cart-item-name">{item.product_name}</div>
                  <div className="cart-item-meta">
                    ${parseFloat(item.price || 0).toFixed(2)} each · Qty {item.quantity}
                  </div>
                </div>
                <div className="cart-item-total">
                  ${(parseFloat(item.price || 0) * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}

            <div style={{ marginTop: 24, padding: 20, background: 'var(--surface-2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '.85rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 10 }}>
                🏷️ Have a promo code?
              </div>
              <div className="promo-row">
                <input
                  className="promo-input"
                  placeholder="Enter code e.g. SAVE10"
                  value={promo}
                  onChange={(e) => setPromo(e.target.value)}
                  disabled={promoApplied}
                />
                <button
                  className="btn btn-outline btn-sm"
                  onClick={applyPromo}
                  disabled={promoApplied || !promo.trim()}
                >
                  {promoApplied ? '✓ Applied' : 'Apply'}
                </button>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="cart-summary">
            <h3>Order Summary</h3>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            {promoApplied && (
              <div className="summary-row" style={{ color: 'var(--success)' }}>
                <span>Discount (10%)</span>
                <span>− ${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="summary-row">
              <span>Shipping</span>
              <span>{shipping === 0 ? <span style={{ color: 'var(--success)' }}>Free</span> : `$${shipping.toFixed(2)}`}</span>
            </div>
            {subtotal < 50 && subtotal > 0 && (
              <p style={{ fontSize: '.78rem', color: 'var(--text-3)', marginTop: 4 }}>
                Add ${(50 - subtotal).toFixed(2)} more for free shipping
              </p>
            )}
            <div className="summary-total">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            <button
              className="btn btn-primary btn-full btn-lg"
              style={{ marginTop: 24 }}
              onClick={checkout}
              disabled={checkingOut}
            >
              {checkingOut ? '⏳ Placing order…' : '✓ Place Order'}
            </button>
            <Link
              to="/products"
              className="btn btn-ghost btn-full"
              style={{ marginTop: 10, textAlign: 'center' }}
            >
              Continue Shopping
            </Link>

            <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[['🔒','Secure checkout'],['📦','Free shipping over $50'],['↩️','30-day returns']].map(([icon, txt]) => (
                <div key={txt} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '.78rem', color: 'var(--text-3)' }}>
                  <span>{icon}</span>{txt}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
