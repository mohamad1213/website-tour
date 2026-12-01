import { useState } from 'react'
import { Link } from 'react-router-dom'
import PackageCard from '../components/PackageCard'
import { ErrorBox, Loader } from '../components/ui'
import { api } from '../api'
import { useFetch } from '../hooks/useFetch'
import { useMeta } from '../hooks/useMeta'
import { useSite } from '../SiteContext'

const CATEGORIES = [
  ['', 'Semua'],
  ['trekking', 'Trekking'],
  ['culture', 'Budaya'],
  ['culinary', 'Kuliner'],
  ['nature', 'Alam & Pantai'],
  ['city', 'City Tour'],
]

export default function Packages() {
  const { site } = useSite()
  const [category, setCategory] = useState('')
  const [q, setQ] = useState('')
  const { data, loading, error } = useFetch(() => api.packages({ category, q: q.trim() }), [category, q])

  useMeta({
    title: `Paket Wisata - ${site.brand_name}`,
    description: `Daftar paket wisata ${site.brand_name} lengkap dengan itinerary, fasilitas, dan estimasi harga.`,
  })

  return (
    <div className="container section">
      <header className="page-head">
        <h1>Paket Wisata</h1>
        <p className="lead">Pilih paket yang sesuai, atau hubungi kami untuk menyesuaikannya.</p>
      </header>

      <div className="filters">
        <div className="tabs" role="tablist" aria-label="Kategori paket">
          {CATEGORIES.map(([v, label]) => (
            <button key={v} role="tab" aria-selected={category === v} className={category === v ? 'is-active' : ''} onClick={() => setCategory(v)}>
              {label}
            </button>
          ))}
        </div>
        <input type="search" placeholder="Cari destinasi atau nama paket…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari paket" />
      </div>

      {loading && <Loader />}
      {error && <ErrorBox />}
      {data && data.length === 0 && <p className="empty">Belum ada paket yang cocok. Coba kategori lain atau <Link to="/kontak">ajukan custom trip</Link>.</p>}
      {data && <div className="grid grid-3">{data.map((p) => <PackageCard key={p.id} pkg={p} />)}</div>}
    </div>
  )
}
