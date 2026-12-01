import { useState } from 'react'
import { api } from '../api'
import { useSite } from '../SiteContext'
import { useFetch } from '../hooks/useFetch'
import { WhatsAppIcon } from './ui'

const empty = { name: '', contact: '', email: '', package: '', travel_date: '', group_size: 2, message: '', website: '' }

// Form inquiry / custom trip (FR-06). Field `website` = honeypot anti-spam.
export default function InquiryForm({ defaultPackage = '', custom = false, packageName = '' }) {
  const { site, waLink, trackWA } = useSite()
  const { data: packages } = useFetch(() => api.packages(), [])
  const [form, setForm] = useState({ ...empty, package: defaultPackage })
  const [status, setStatus] = useState('idle') // idle | sending | done | error
  const [errors, setErrors] = useState({})
  const [errorMsg, setErrorMsg] = useState('')

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const isCustom = custom || !form.package

  async function submit(e) {
    e.preventDefault()
    setStatus('sending')
    setErrors({})
    setErrorMsg('')
    try {
      await api.sendInquiry({
        ...form,
        package: form.package || null,
        travel_date: form.travel_date || null,
        group_size: Number(form.group_size) || 1,
        is_custom_trip: isCustom,
      })
      window.gtag?.('event', 'inquiry_submit', { package: form.package || 'custom' })
      setStatus('done')
    } catch (err) {
      setErrors(err.fields || {})
      setErrorMsg(err.fields ? 'Periksa kembali isian yang ditandai.' : err.message)
      setStatus('error')
    }
  }

  if (status === 'done') {
    const text = `Halo ${site.brand_name}, saya ${form.name} baru saja mengisi form inquiry di website${
      form.package ? ` untuk paket "${packageName || form.package}"` : ' untuk custom trip'
    }. Mohon info lebih lanjut.`
    return (
      <div className="form-success" role="status">
        <h3>Terima kasih, {form.name}! 🎉</h3>
        <p>Permintaan Anda sudah kami terima. Kami akan menghubungi Anda secepatnya.</p>
        <p>Ingin respons lebih cepat?</p>
        <a className="btn btn-wa" href={waLink(text)} target="_blank" rel="noopener noreferrer" onClick={() => trackWA('after-inquiry')}>
          <WhatsAppIcon size={18} /> Lanjut chat WhatsApp
        </a>
      </div>
    )
  }

  const fieldError = (k) => errors[k] && <span className="field-error">{[].concat(errors[k]).join(' ')}</span>

  return (
    <form className="form" onSubmit={submit} noValidate>
      {/* Honeypot: disembunyikan dari manusia & screen reader */}
      <div className="hp" aria-hidden="true">
        <label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} /></label>
      </div>

      <div className="form-row">
        <label>
          Nama lengkap *
          <input required maxLength={100} value={form.name} onChange={set('name')} autoComplete="name" aria-invalid={!!errors.name} />
          {fieldError('name')}
        </label>
        <label>
          No. WhatsApp *
          <input required type="tel" inputMode="tel" placeholder="08xx xxxx xxxx" value={form.contact} onChange={set('contact')} autoComplete="tel" aria-invalid={!!errors.contact} />
          {fieldError('contact')}
        </label>
      </div>

      <label>
        Email (opsional)
        <input type="email" value={form.email} onChange={set('email')} autoComplete="email" aria-invalid={!!errors.email} />
        {fieldError('email')}
      </label>

      <div className="form-row">
        <label>
          Paket
          <select value={form.package} onChange={set('package')}>
            <option value="">Custom trip (rancang sendiri)</option>
            {packages?.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </select>
          {fieldError('package')}
        </label>
        <label>
          Rencana tanggal
          <input type="date" min={new Date().toISOString().slice(0, 10)} value={form.travel_date} onChange={set('travel_date')} />
          {fieldError('travel_date')}
        </label>
        <label>
          Jumlah peserta
          <input type="number" min="1" max="500" value={form.group_size} onChange={set('group_size')} />
          {fieldError('group_size')}
        </label>
      </div>

      <label>
        Catatan / permintaan khusus
        <textarea rows="4" maxLength={2000} value={form.message} onChange={set('message')}
          placeholder={isCustom ? 'Ceritakan destinasi, durasi, dan minat perjalanan Anda…' : 'Contoh: ada anak kecil, preferensi makanan, dll.'} />
        {fieldError('message')}
      </label>

      {status === 'error' && <p className="error-box" role="alert">{errorMsg}</p>}

      <button className="btn btn-primary" disabled={status === 'sending'}>
        {status === 'sending' ? 'Mengirim…' : isCustom ? 'Kirim permintaan custom trip' : 'Kirim inquiry'}
      </button>
    </form>
  )
}
