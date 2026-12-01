import { Stars } from './ui'

export default function TestimonialCard({ t }) {
  return (
    <figure className="card testimonial">
      <Stars value={t.rating} />
      <blockquote>“{t.quote}”</blockquote>
      <figcaption>
        <strong>{t.guest_name}</strong>
        <span>
          {[t.origin, t.package_name].filter(Boolean).join(' · ')}
          {t.source !== 'other' && <em className="source"> via {t.source_label}</em>}
        </span>
      </figcaption>
    </figure>
  )
}
