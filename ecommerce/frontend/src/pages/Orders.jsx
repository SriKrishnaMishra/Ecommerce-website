import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../api'

const STATUS_CLASS = {
  processing: 'status-processing',
  shipped: 'status-shipped',
  delivered: 'status-delivered',
  cancelled: 'status-cancelled',
  pending: 'status-pending',
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    document.title = 'My Orders | MarketHub'
    apiFetch('/api/orders/')
      .then((d) => setOrders(Array.isArray(d) ? d : []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>

  return (
    <div className="page">
      <div className="page-header animate-fade-up">
        <h1>My Orders</h1>
        <p>{orders.length} order{orders.length !== 1 ? 's' : ''} placed</p>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 24 }}>
          ⚠️ {error} — Please sign in to view your orders.
          <Link to="/" style={{ marginLeft: 8 }}>Go home</Link>
        </div>
      )}

      {!error && orders.length === 0 ? (
        <div className="empty-state">
          <div className="es-icon">📋</div>
          <h3>No orders yet</h3>
          <p>Once you place an order it will appear here.</p>
          <Link to="/products" className="btn btn-primary" style={{ marginTop: 8 }}>Start Shopping</Link>
        </div>
      ) : (
        orders.map((order, i) => (
          <div className="order-card" key={order.id} style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="order-header">
              <div>
                <div className="order-id">Order #{order.id}</div>
                <div className="order-meta">
                  {order.created_at ? new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : ''}
                  {order.tracking_id && <span style={{ marginLeft: 12 }}>🔍 Tracking: <strong>{order.tracking_id}</strong></span>}
                </div>
              </div>
              <span className={`badge ${STATUS_CLASS[order.status] || 'status-pending'}`}>
                {order.status ? order.status.charAt(0).toUpperCase() + order.status.slice(1) : 'Pending'}
              </span>
            </div>

            {order.items && order.items.length > 0 && (
              <div className="order-items">
                {order.items.map((item) => (
                  <span className="order-item-chip" key={item.id}>
                    {item.product_name} × {item.quantity}
                  </span>
                ))}
              </div>
            )}

            <div className="order-footer">
              <div style={{ fontSize: '.85rem', color: 'var(--text-2)' }}>
                {order.shipping_address && <span>📍 {order.shipping_address}</span>}
              </div>
              <div className="order-total">
                ${parseFloat(order.total || 0).toFixed(2)}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
