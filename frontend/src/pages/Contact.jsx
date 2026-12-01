import InquiryForm from '../components/InquiryForm'
import { WhatsAppIcon } from '../components/ui'
import { useMeta } from '../hooks/useMeta'
import { useSite } from '../SiteContext'

export default function Contact() {
  const { site, waLink, trackWA } = useSite()
  useMeta({
    title: `Kontak & Custom Trip - ${site.brand_name}`,
    description: 'Hubungi kami via WhatsApp atau isi formulir untuk merancang perjalanan sesuai keinginan Anda.',
  })

  return (
    <div className="container section contact-layout">
      <div>
        <header className="page-head">
          <h1>Kontak & Custom Trip</h1>
          <p className="lead">Ceritakan rencana perjalanan Anda. Kami balas secepatnya.</p>
        </header>
        <a
          className="btn btn-wa btn-lg"
          href={waLink(`Halo ${site.brand_name}, saya ingin berkonsultasi tentang perjalanan.`)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackWA('contact')}
        >
          <WhatsAppIcon /> Chat WhatsApp sekarang
        </a>
        <ul className="contact-list">
          {site.contact_email && <li><strong>Email</strong><a href={`mailto:${site.contact_email}`}>{site.contact_email}</a></li>}
          {site.address && <li><strong>Wilayah</strong>{site.address}</li>}
          {site.instagram_url && <li><strong>Instagram</strong><a href={site.instagram_url} target="_blank" rel="noopener noreferrer">{site.instagram_url.replace(/^https?:\/\/(www\.)?/, '')}</a></li>}
        </ul>
      </div>
      <div className="card form-card">
        <h2 className="h3">Formulir inquiry</h2>
        <InquiryForm custom />
      </div>
    </div>
  )
}
