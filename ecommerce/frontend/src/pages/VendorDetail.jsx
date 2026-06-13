import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { apiFetch } from '../api'

export default function VendorDetail() {
  const { id } = useParams()
  const [vendor, setVendor] = useState(null)

  useEffect(() => {
    apiFetch(`/api/vendors/${id}/`)
      .then(setVendor)
      .catch(() => setVendor(null))
  }, [id])

  if (!vendor) return <div>Loading...</div>

  return (
    <div>
      <h2>{vendor.name}</h2>
      <p>Approved: {vendor.is_approved ? 'Yes' : 'No'}</p>
    </div>
  )
}
