import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../api'

export default function Products() {
  const [products, setProducts] = useState([])

  useEffect(() => {
    apiFetch('/api/products/')
      .then(setProducts)
      .catch(() => setProducts([]))
  }, [])

  return (
    <div>
      <h2>Products</h2>
      <ul>
        {products.map((p) => (
          <li key={p.id}>
            <Link to={`/products/${p.id}`}>{p.name}</Link> — ${p.price}
          </li>
        ))}
      </ul>
    </div>
  )
}
