import { api } from '../api'
import { ErrorBox, Loader } from '../components/ui'
import { useFetch } from '../hooks/useFetch'
import { useMeta } from '../hooks/useMeta'
import { useSite } from '../SiteContext'

export default function Faq() {
  const { site } = useSite()
  const { data, loading, error } = useFetch(api.faqs, [])

  useMeta({
    title: `FAQ & Syarat Ketentuan - ${site.brand_name}`,
    description: 'Pertanyaan umum: pembatalan & reschedule, pembayaran DP, dan perlengkapan pribadi.',
  })

  const groups = (data || []).reduce((acc, f) => {
    ;(acc[f.category_label] ||= []).push(f)
    return acc
  }, {})

  return (
    <div className="container section narrow">
      <header className="page-head">
        <h1>FAQ & Syarat Ketentuan</h1>
        <p className="lead">Jawaban untuk pertanyaan yang paling sering diajukan.</p>
      </header>

      {loading && <Loader />}
      {error && <ErrorBox />}

      {Object.entries(groups).map(([label, items]) => (
        <section key={label}>
          <h2 className="h3">{label}</h2>
          {items.map((f) => (
            <details key={f.id} className="accordion">
              <summary>{f.question}</summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </section>
      ))}

      {site.terms.length > 0 && (
        <section>
          <h2 className="h3">Syarat & Ketentuan</h2>
          <ol className="terms">{site.terms.map((t) => <li key={t}>{t}</li>)}</ol>
        </section>
      )}
    </div>
  )
}
