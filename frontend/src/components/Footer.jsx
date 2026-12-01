import { Link } from 'react-router-dom'
import { useSite } from '../SiteContext'

export default function Footer() {
  const { site, waLink } = useSite()
  const social = [
    ['Instagram', site.instagram_url],
    ['TripAdvisor', site.tripadvisor_url],
    ['Google Review', site.google_review_url],
  ].filter(([, url]) => url)

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <p className="brand brand-light">{site.brand_name}</p>
          <p className="muted-light">{site.tagline}</p>
          {site.address && <p className="muted-light">{site.address}</p>}
        </div>
        <nav aria-label="Tautan footer">
          <p className="footer-title">Jelajahi</p>
          <Link to="/paket">Paket Wisata</Link>
          <Link to="/tentang">Tentang Guide</Link>
          <Link to="/galeri">Galeri</Link>
          <Link to="/faq">FAQ & Syarat Ketentuan</Link>
        </nav>
        <div>
          <p className="footer-title">Hubungi kami</p>
          <a href={waLink('Halo, saya ingin bertanya.')} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          {site.contact_email && <a href={`mailto:${site.contact_email}`}>{site.contact_email}</a>}
          {social.map(([label, url]) => (
            <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label}</a>
          ))}
        </div>
      </div>
      <div className="container footer-bottom">
        © {new Date().getFullYear()} {site.brand_name}. Seluruh hak cipta dilindungi.
      </div>
    </footer>
  )
}
