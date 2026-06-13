import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { apiFetch } from '../api'

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)

  useEffect(() => {
    apiFetch(`/api/products/${id}/`)
      .then(setProduct)
      .catch(() => setProduct(null))
  }, [id])

  if (!product) return <div>Loading...</div>

  return (
    <div>
      <h2>{product.name}</h2>
      <p>{product.description}</p>
      <p>Price: ${product.price}</p>
      <p>Inventory: {product.inventory}</p>
      <div>
        <label>
          Quantity: <input type="number" defaultValue={1} min={1} id="qty" />
        </label>
        <button
          onClick={async () => {
            const qty = parseInt(document.getElementById('qty').value || '1', 10)
            try {
              const resp = await fetch('/api/cart/add_item/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ product: product.id, quantity: qty }),
              })
              if (!resp.ok) throw new Error('Add to cart failed')
              alert('Added to cart')
            } catch (err) {
              alert(err.message)
            }
          }}
        >
          Add to cart
        </button>
      </div>
    </div>
  )
}
