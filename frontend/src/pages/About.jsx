import { api } from '../api'
import { ErrorBox, Img, Loader } from '../components/ui'
import TestimonialCard from '../components/TestimonialCard'
import { useFetch } from '../hooks/useFetch'
import { useMeta } from '../hooks/useMeta'
import { useSite } from '../SiteContext'

export default function About() {
  const { site } = useSite()
  const guides = useFetch(api.guides, [])
  const reviews = useFetch(api.testimonials, [])

  useMeta({
    title: `Tentang Guide - ${site.brand_name}`,
    description: `Kenali tim pemandu ${site.brand_name}: pengalaman, keahlian, bahasa, dan lisensi resmi.`,
  })

  return (
    <div className="container section">
      <header className="page-head">
        <h1>Tentang Tour Guide</h1>
        <p className="lead">Pemandu berlisensi dengan pengalaman nyata di lapangan.</p>
      </header>

      {guides.loading && <Loader />}
      {guides.error && <ErrorBox />}
      {guides.data?.map((g) => (
        <section key={g.id} className="guide">
          <Img src={g.photo} alt={`Foto ${g.name}`} className="about-photo" />
          <div>
            <h2>{g.name}</h2>
            <p className="meta">{g.role} · {g.years_experience} tahun pengalaman</p>
            <p>{g.bio}</p>
            <dl className="facts">
              {g.specialties.length > 0 && (<><dt>Keahlian</dt><dd><ul className="chips">{g.specialties.map((s) => <li key={s}>{s}</li>)}</ul></dd></>)}
              {g.languages.length > 0 && (<><dt>Bahasa</dt><dd>{g.languages.join(', ')}</dd></>)}
              {g.license_number && (<><dt>Lisensi</dt><dd>{g.license_issuer} · {g.license_number}</dd></>)}
              {g.certifications.length > 0 && (<><dt>Sertifikasi</dt><dd><ul>{g.certifications.map((c) => <li key={c}>{c}</li>)}</ul></dd></>)}
            </dl>
          </div>
        </section>
      ))}

      {reviews.data?.length > 0 && (
        <section className="section-sub">
          <h2>Testimoni tamu</h2>
          <div className="grid grid-3">{reviews.data.map((t) => <TestimonialCard key={t.id} t={t} />)}</div>
          {(site.google_review_url || site.tripadvisor_url) && (
            <p className="center">
              {site.google_review_url && <a className="btn btn-outline" href={site.google_review_url} target="_blank" rel="noopener noreferrer">Ulasan di Google</a>}{' '}
              {site.tripadvisor_url && <a className="btn btn-outline" href={site.tripadvisor_url} target="_blank" rel="noopener noreferrer">Ulasan di TripAdvisor</a>}
            </p>
          )}
        </section>
      )}
    </div>
  )
}
