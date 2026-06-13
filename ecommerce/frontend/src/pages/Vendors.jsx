import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../api'

export default function Vendors() {
  const [vendors, setVendors] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    document.title = 'Vendors | MarketHub'
    apiFetch('/api/vendors/')
      .then(setVendors)
      .catch(() => setVendors([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = vendors.filter((v) =>
    v.name.toLowerCase().includes(search.toLowerCase())
  )

  const colors = [
    'linear-gradient(135deg,#7c3aed,#a855f7)',
    'linear-gradient(135deg,#2563eb,#7c3aed)',
    'linear-gradient(135deg,#059669,#0d9488)',
    'linear-gradient(135deg,#d97706,#f59e0b)',
    'linear-gradient(135deg,#dc2626,#f43f5e)',
    'linear-gradient(135deg,#0891b2,#2563eb)',
  ]

  return (
    <div className="page">
      <div className="page-header animate-fade-up">
        <h1>Our Vendors</h1>
        <p>{vendors.length} verified sellers on MarketHub</p>
      </div>

      <div className="filter-bar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search vendors…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {search && <span className="badge badge-purple">{filtered.length} results</span>}
      </div>

      {loading ? (
        <div className="grid grid-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="skeleton-card">
              <div className="skeleton skeleton-img" style={{ height: 90 }} />
              <div style={{ padding: '0 4px' }}>
                <div className="skeleton skeleton-line" />
                <div className="skeleton skeleton-line short" style={{ marginBottom: 16 }} />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="es-icon">🏪</div>
          <h3>No vendors found</h3>
          <p>Try a different search term.</p>
          <button className="btn btn-ghost" onClick={() => setSearch('')}>Clear search</button>
        </div>
      ) : (
        <div className="grid grid-3">
          {filtered.map((v, i) => (
            <div className="card" key={v.id} style={{ animationDelay: `${i * 0.06}s` }}>
              <div style={{
                height: 90, background: colors[i % colors.length],
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2.5rem',
              }}>🏪</div>
              <div className="card-body">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div className="card-title" style={{ margin: 0 }}>{v.name}</div>
                  <span className={`badge ${v.is_approved ? 'badge-green' : 'badge-amber'}`}>
                    {v.is_approved ? '✓ Verified' : '⏳ Pending'}
                  </span>
                </div>
                {v.description ? (
                  <p style={{ fontSize: '.85rem', color: 'var(--text-2)', lineHeight: 1.55, marginBottom: 0 }}>
                    {v.description.length > 80 ? v.description.slice(0, 80) + '…' : v.description}
                  </p>
                ) : (
                  <p style={{ fontSize: '.85rem', color: 'var(--text-3)', fontStyle: 'italic' }}>No description provided.</p>
                )}
              </div>
              <div className="card-footer">
                <Link
                  to={`/vendors/${v.id}`}
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1, textAlign: 'center' }}
                >
                  Visit Store →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
