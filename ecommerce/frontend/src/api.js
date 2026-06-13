// Lightweight fetch wrapper that attaches DRF Token from localStorage
export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('authToken')
  const headers = new Headers(options.headers || {})
  headers.set('Accept', 'application/json')
  headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Token ${token}`)

  const resp = await fetch(path, { ...options, headers })
  if (!resp.ok) {
    const errText = await resp.text()
    const e = new Error(`HTTP ${resp.status}: ${errText}`)
    e.status = resp.status
    throw e
  }
  return resp.json()
}
