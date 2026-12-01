import { Link, useParams } from 'react-router-dom'
import InquiryForm from '../components/InquiryForm'
import { ErrorBox, Img, Loader, WhatsAppIcon } from '../components/ui'
import { api, rupiah } from '../api'
import { useFetch } from '../hooks/useFetch'
import { useMeta } from '../hooks/useMeta'
import { useSite } from '../SiteContext'
import NotFound from './NotFound'

export default function PackageDetail() {
  const { slug } = useParams()
  const { site, waLink, packageMessage, trackWA } = useSite()
  const { data: pkg, loading, error } = useFetch(() => api.package(slug), [slug])

  useMeta({
    title: pkg ? `${pkg.name} - ${site.brand_name}` : undefined,
    description: pkg?.summary,
    image: pkg?.cover_image,
  })

  if (loading) return <Loader />
  if (error?.status === 404) return <NotFound />
  if (error || !pkg) return <div className="container section"><ErrorBox /></div>

  // Itinerary dikelompokkan per hari
  const days = pkg.itinerary.reduce((acc, it) => {
    ;(acc[it.day_number] ||= []).push(it)
    return acc
  }, {})

  return (
    <article>
      <div className="detail-hero">
        <Img src={pkg.cover_image} alt={pkg.name} eager className="hero-bg" />
        <div className="hero-overlay" />
        <div className="container detail-hero-content">
          <p className="breadcrumb"><Link to="/paket">Paket Wisata</Link> / {pkg.category_label}</p>
          <h1>{pkg.name}</h1>
          <p className="meta-light">{pkg.destination} · {pkg.duration_label}</p>
        </div>
      </div>

      <div className="container detail-layout section">
        <div className="detail-main">
          <p className="lead">{pkg.summary}</p>
          {pkg.description && <p>{pkg.description}</p>}

          {pkg.highlights.length > 0 && (
            <section>
              <h2>Highlights</h2>
              <ul className="check-list">{pkg.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
            </section>
          )}

          {pkg.itinerary.length > 0 && (
            <section>
              <h2>Itinerary</h2>
              <ol className="timeline">
                {Object.entries(days).map(([day, items]) => (
                  <li key={day}>
                    <span className="day-pill">Hari {day}</span>
                    {items.map((it) => (
                      <div key={it.title} className="timeline-item">
                        <h3>{it.title}</h3>
                        <p>{it.description}</p>
                      </div>
                    ))}
                  </li>
                ))}
              </ol>
            </section>
          )}

          {(pkg.includes.length > 0 || pkg.excludes.length > 0) && (
            <section className="inc-exc">
              {pkg.includes.length > 0 && (
                <div>
                  <h2>Termasuk</h2>
                  <ul className="check-list">{pkg.includes.map((i) => <li key={i}>{i}</li>)}</ul>
                </div>
              )}
              {pkg.excludes.length > 0 && (
                <div>
                  <h2>Tidak termasuk</h2>
                  <ul className="cross-list">{pkg.excludes.map((i) => <li key={i}>{i}</li>)}</ul>
                </div>
              )}
            </section>
          )}

          {pkg.images.length > 0 && (
            <section>
              <h2>Foto perjalanan</h2>
              <div className="mosaic">
                {pkg.images.map((im) => <Img key={im.id} src={im.image} alt={im.caption || pkg.name} />)}
              </div>
            </section>
          )}
        </div>

        <aside className="booking-box">
          <p className="price">
            <small>Mulai dari</small>
            <strong>{rupiah(pkg.price_from)}</strong>
            {pkg.price_note && <small>{pkg.price_note}</small>}
          </p>
          <a
            className="btn btn-wa btn-block btn-lg"
            href={waLink(packageMessage(pkg.name))}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWA(`detail:${pkg.slug}`)}
          >
            <WhatsAppIcon /> Pesan via WhatsApp
          </a>
          <p className="small">Pesan otomatis akan memuat nama paket.</p>
          <hr />
          <h2 className="h3">Atau kirim inquiry</h2>
          <InquiryForm defaultPackage={pkg.slug} packageName={pkg.name} />
        </aside>
      </div>
    </article>
  )
}
