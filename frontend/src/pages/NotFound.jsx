import { Link } from 'react-router-dom'
import { useMeta } from '../hooks/useMeta'

export default function NotFound() {
  useMeta({ title: 'Halaman tidak ditemukan' })
  return (
    <div className="container section center">
      <h1>404</h1>
      <p className="lead">Halaman yang Anda cari tidak ditemukan.</p>
      <Link className="btn btn-primary" to="/">Kembali ke beranda</Link>
    </div>
  )
}
