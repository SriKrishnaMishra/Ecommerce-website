import React, { useEffect, useState } from 'react'
import { apiFetch } from '../api'

export default function Cart() {
  const [cart, setCart] = useState({ items: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch('/api/cart/')
      .then(setCart)
      .catch(() => setCart({ items: [] }))
      .finally(() => setLoading(false))
  }, [])

  async function checkout() {
    try {
      const resp = await fetch('/api/cart/checkout/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
      if (!resp.ok) throw new Error('Checkout failed')
      const data = await resp.json()
      alert('Order created: ' + data.id)
      setCart({ items: [] })
    } catch (err) {
      alert(err.message)
    }
  }

  if (loading) return <div>Loading cart...</div>

  return (
    <div>
      <h2>Your Cart</h2>
      <ul>
        {cart.items.length ? (
          cart.items.map((it) => (
            <li key={it.id}>{it.product_name} × {it.quantity}</li>
          ))
        ) : (
          <li>Cart is empty</li>
        )}
      </ul>
      {cart.items.length > 0 && <button onClick={checkout}>Checkout</button>}
    </div>
  )
}
