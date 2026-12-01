// Base URL kosong = same-origin (proxy Vite saat dev, Nginx saat produksi).
// Jika API di domain lain, set VITE_API_BASE di frontend/.env
const BASE = import.meta.env.VITE_API_BASE || ''

async function request(path, options) {
  const res = await fetch(`${BASE}/api${path}`, {
    headers: { Accept: 'application/json', ...(options?.body ? { 'Content-Type': 'application/json' } : {}) },
    ...options,
  })
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) {
    const err = new Error(res.status === 429 ? 'Terlalu banyak permintaan. Coba lagi nanti.' : 'Terjadi kesalahan.')
    err.status = res.status
    err.fields = res.status === 400 ? data : null
    throw err
  }
  return data
}

export const api = {
  site: () => request('/site/'),
  home: () => request('/home/'),
  packages: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString()
    return request(`/packages/${qs ? `?${qs}` : ''}`)
  },
  package: (slug) => request(`/packages/${encodeURIComponent(slug)}/`),
  guides: () => request('/guides/'),
  gallery: () => request('/gallery/'),
  testimonials: () => request('/testimonials/'),
  faqs: () => request('/faqs/'),
  sendInquiry: (payload) => request('/inquiries/', { method: 'POST', body: JSON.stringify(payload) }),
}

export const rupiah = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n))
