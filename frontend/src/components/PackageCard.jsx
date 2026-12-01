import { Link } from 'react-router-dom'
import { rupiah } from '../api'
import { useSite } from '../SiteContext'
import { Img, WhatsAppIcon } from './ui'

export default function PackageCard({ pkg }) {
  const { waLink, packageMessage, trackWA } = useSite()
  return (
    <article className="card package-card">
      <Link to={`/paket/${pkg.slug}`} className="card-media" tabIndex={-1} aria-hidden="true">
        <Img src={pkg.cover_image} alt="" />
        <span className="badge">{pkg.category_label}</span>
      </Link>
      <div className="card-body">
        <p className="meta">{pkg.destination} · {pkg.duration_label}</p>
        <h3><Link to={`/paket/${pkg.slug}`}>{pkg.name}</Link></h3>
        <p>{pkg.summary}</p>
        {pkg.highlights?.length > 0 && (
          <ul className="chips">
            {pkg.highlights.slice(0, 3).map((h) => <li key={h}>{h}</li>)}
          </ul>
        )}
        <div className="card-foot">
          <p className="price">
            <small>Mulai dari</small>
            <strong>{rupiah(pkg.price_from)}</strong>
          </p>
          <div className="card-actions">
            <Link className="btn btn-outline btn-sm" to={`/paket/${pkg.slug}`}>Detail</Link>
            <a
              className="btn btn-wa btn-sm"
              href={waLink(packageMessage(pkg.name))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Pesan paket ${pkg.name} via WhatsApp`}
              onClick={() => trackWA(`package:${pkg.slug}`)}
            >
              <WhatsAppIcon size={16} /> Pesan
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}
