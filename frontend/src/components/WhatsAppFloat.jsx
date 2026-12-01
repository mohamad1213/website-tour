import { useSite } from '../SiteContext'
import { WhatsAppIcon } from './ui'

// Tombol WhatsApp mengambang di semua halaman (FR-06)
export default function WhatsAppFloat() {
  const { site, waLink, trackWA } = useSite()
  return (
    <a
      className="wa-float"
      href={waLink(`Halo ${site.brand_name}, saya ingin bertanya tentang paket wisata.`)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat via WhatsApp"
      onClick={() => trackWA('floating')}
    >
      <WhatsAppIcon size={30} />
    </a>
  )
}
