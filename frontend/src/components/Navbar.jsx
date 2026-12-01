import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useSite } from '../SiteContext'
import { WhatsAppIcon } from './ui'

const links = [
  ['/', 'Beranda'],
  ['/paket', 'Paket Wisata'],
  ['/tentang', 'Tentang Guide'],
  ['/galeri', 'Galeri'],
  ['/faq', 'FAQ'],
  ['/kontak', 'Kontak'],
]

export default function Navbar() {
  const { site, waLink, trackWA } = useSite()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" aria-label={`${site.brand_name} - beranda`}>
          <span className="brand-mark" aria-hidden="true">▲</span>
          {site.brand_name}
        </Link>

        <button
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="nav-menu"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <span /><span /><span />
        </button>

        <nav id="nav-menu" className={`nav-menu ${open ? 'is-open' : ''}`} aria-label="Navigasi utama">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>
          ))}
          <a
            className="btn btn-wa btn-sm"
            href={waLink(`Halo ${site.brand_name}, saya ingin bertanya tentang paket wisata.`)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWA('navbar')}
          >
            <WhatsAppIcon size={18} /> Chat WhatsApp
          </a>
        </nav>
      </div>
    </header>
  )
}
