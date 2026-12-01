import { useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import { ErrorBox, Img, Loader } from '../components/ui'
import { useFetch } from '../hooks/useFetch'
import { useMeta } from '../hooks/useMeta'
import { useSite } from '../SiteContext'

export default function Gallery() {
  const { site } = useSite()
  const { data, loading, error } = useFetch(api.gallery, [])
  const [cat, setCat] = useState('all')
  const [index, setIndex] = useState(null) // lightbox

  useMeta({
    title: `Galeri - ${site.brand_name}`,
    description: `Dokumentasi perjalanan bersama tamu ${site.brand_name} di berbagai destinasi.`,
  })

  const photos = useMemo(() => {
    if (!data) return []
    return data
      .filter((c) => cat === 'all' || c.slug === cat)
      .flatMap((c) => c.photos.map((p) => ({ ...p, category: c.name })))
  }, [data, cat])

  useEffect(() => {
    if (index === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') setIndex(null)
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % photos.length)
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + photos.length) % photos.length)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [index, photos.length])

  const current = index !== null ? photos[index] : null

  return (
    <div className="container section">
      <header className="page-head">
        <h1>Galeri</h1>
        <p className="lead">Dokumentasi perjalanan bersama tamu sebelumnya.</p>
      </header>

      {loading && <Loader />}
      {error && <ErrorBox />}
      {data && data.length === 0 && <p className="empty">Galeri akan segera diisi.</p>}

      {data?.length > 0 && (
        <>
          <div className="tabs" role="tablist" aria-label="Kategori galeri">
            <button role="tab" aria-selected={cat === 'all'} className={cat === 'all' ? 'is-active' : ''} onClick={() => setCat('all')}>Semua</button>
            {data.map((c) => (
              <button key={c.id} role="tab" aria-selected={cat === c.slug} className={cat === c.slug ? 'is-active' : ''} onClick={() => setCat(c.slug)}>{c.name}</button>
            ))}
          </div>
          <div className="mosaic mosaic-lg">
            {photos.map((p, i) => (
              <button key={p.id} className="mosaic-item" onClick={() => setIndex(i)} aria-label={`Perbesar foto: ${p.caption || p.category}`}>
                <Img src={p.image} alt={p.caption || p.category} />
              </button>
            ))}
          </div>
        </>
      )}

      {current && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Pratinjau foto" onClick={() => setIndex(null)}>
          <button className="lb-close" aria-label="Tutup" onClick={() => setIndex(null)}>×</button>
          <button className="lb-nav lb-prev" aria-label="Foto sebelumnya" onClick={(e) => { e.stopPropagation(); setIndex((index - 1 + photos.length) % photos.length) }}>‹</button>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={current.image} alt={current.caption || current.category} />
            <figcaption>{current.caption} <span>{current.category}</span></figcaption>
          </figure>
          <button className="lb-nav lb-next" aria-label="Foto berikutnya" onClick={(e) => { e.stopPropagation(); setIndex((index + 1) % photos.length) }}>›</button>
        </div>
      )}
    </div>
  )
}
