import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../api'

export default function Vendors() {
  const [vendors, setVendors] = useState([])

  useEffect(() => {
    apiFetch('/api/vendors/')
      .then(setVendors)
      .catch(() => setVendors([]))
  }, [])

  return (
    <div>
      <h2>Vendors</h2>
      <ul>
        {vendors.map((v) => (
          <li key={v.id}>
            <Link to={`/vendors/${v.id}`}>{v.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
