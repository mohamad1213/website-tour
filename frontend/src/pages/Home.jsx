import { Link } from 'react-router-dom'
import PackageCard from '../components/PackageCard'
import { ErrorBox, Img, Loader, SectionHeading, Stars, WhatsAppIcon } from '../components/ui'
import { api } from '../api'
import { useMeta } from '../hooks/useMeta'
import { useFetch } from '../hooks/useFetch'
import { useSite } from '../SiteContext'
import TestimonialCard from '../components/TestimonialCard'

export default function Home() {
  const { site, waLink, trackWA } = useSite()
  const { data, loading, error } = useFetch(api.home, [])
  useMeta({
    title: site.meta_title || site.brand_name,
    description: site.meta_description || site.tagline,
    image: site.og_image || site.hero_image,
  })

  const s = site.stats
  const stats = [
    [s.guests_served, 'Tamu dilayani', '+'],
    [s.tours_completed, 'Tur selesai', '+'],
    [s.years_experience, 'Tahun pengalaman', ''],
    [s.average_rating, 'Rating rata-rata', ''],
  ].filter(([v]) => v)

  return (
    <>
      {/* FR-01 Hero & CTA */}
      <section className="hero">
        <Img src={site.hero_image} alt="" eager className="hero-bg" />
        <div className="hero-overlay" />
        <div className="container hero-content">
          <p className="eyebrow eyebrow-light">{site.tagline}</p>
          <h1>{site.hero_title}</h1>
          {site.hero_subtitle && <p className="hero-sub">{site.hero_subtitle}</p>}
          <div className="hero-cta">
            <a
              className="btn btn-wa btn-lg"
              href={waLink(`Halo ${site.brand_name}, saya ingin berkonsultasi tentang rencana perjalanan.`)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWA('hero')}
            >
              <WhatsAppIcon /> Chat via WhatsApp
            </a>
            <Link className="btn btn-light btn-lg" to="/paket">Lihat paket wisata</Link>
          </div>
        </div>
      </section>

      {/* FR-05 statistik */}
      {stats.length > 0 && (
        <section className="stats" aria-label="Statistik">
          <div className="container stats-grid">
            {stats.map(([v, label, suffix]) => (
              <div key={label}>
                <strong>{Number(v).toLocaleString('id-ID')}{suffix}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {loading && <Loader />}
      {error && <div className="container section"><ErrorBox /></div>}

      {data && (
        <>
          {/* FR-03 paket unggulan */}
          {data.featured_packages.length > 0 && (
            <section className="section">
              <div className="container">
                <SectionHeading eyebrow="Paket unggulan" title="Pilih petualangan Anda">
                  Itinerary jelas, harga transparan, dan dapat disesuaikan dengan kebutuhan rombongan Anda.
                </SectionHeading>
                <div className="grid grid-3">
                  {data.featured_packages.map((p) => <PackageCard key={p.id} pkg={p} />)}
                </div>
                <p className="center"><Link className="btn btn-outline" to="/paket">Lihat semua paket</Link></p>
              </div>
            </section>
          )}

          {/* FR-02 profil singkat */}
          {data.guides[0] && (
            <section className="section section-alt">
              <div className="container about-teaser">
                <Img src={data.guides[0].photo} alt={`Foto ${data.guides[0].name}`} className="about-photo" />
                <div>
                  <p className="eyebrow">Kenali pemandu Anda</p>
                  <h2>{data.guides[0].name}</h2>
                  <p className="meta">{data.guides[0].role} · {data.guides[0].years_experience} tahun pengalaman</p>
                  <p>{data.guides[0].bio}</p>
                  {data.guides[0].license_number && (
                    <p className="license">✔ Berlisensi · {data.guides[0].license_issuer} {data.guides[0].license_number}</p>
                  )}
                  <Link className="btn btn-primary" to="/tentang">Profil lengkap</Link>
                </div>
              </div>
            </section>
          )}

          {/* FR-04 cuplikan galeri */}
          {data.gallery_preview.length > 0 && (
            <section className="section">
              <div className="container">
                <SectionHeading eyebrow="Galeri" title="Momen dari perjalanan sebelumnya" />
                <div className="mosaic">
                  {data.gallery_preview.map((ph) => (
                    <Img key={ph.id} src={ph.image} alt={ph.caption || 'Dokumentasi perjalanan'} />
                  ))}
                </div>
                <p className="center"><Link className="btn btn-outline" to="/galeri">Buka galeri</Link></p>
              </div>
            </section>
          )}

          {/* FR-05 testimoni */}
          {data.testimonials.length > 0 && (
            <section className="section section-alt">
              <div className="container">
                <SectionHeading eyebrow="Kata mereka" title="Dipercaya wisatawan dari berbagai kota & negara">
                  Rating rata-rata {s.average_rating} <Stars value={Math.round(s.average_rating)} />
                </SectionHeading>
                <div className="grid grid-3">
                  {data.testimonials.slice(0, 3).map((t) => <TestimonialCard key={t.id} t={t} />)}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {/* CTA custom trip */}
      <section className="cta-band">
        <div className="container">
          <h2>Punya rencana sendiri?</h2>
          <p>Ceritakan destinasi dan tanggal impian Anda, kami rancang itinerary yang pas.</p>
          <Link className="btn btn-light btn-lg" to="/kontak">Ajukan custom trip</Link>
        </div>
      </section>
    </>
  )
}
