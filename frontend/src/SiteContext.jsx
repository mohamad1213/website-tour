import { createContext, useContext, useEffect, useMemo } from 'react'
import { api } from './api'
import { useFetch } from './hooks/useFetch'

const SiteContext = createContext(null)
export const useSite = () => useContext(SiteContext)

function loadAnalytics(id) {
  if (!id || document.getElementById('ga-script')) return
  const s = document.createElement('script')
  s.id = 'ga-script'
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  document.head.appendChild(s)
  window.dataLayer = window.dataLayer || []
  window.gtag = function () {
    window.dataLayer.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', id)
}

export function SiteProvider({ children }) {
  const { data: site, loading, error } = useFetch(api.site, [])

  useEffect(() => {
    if (site?.google_analytics_id) loadAnalytics(site.google_analytics_id)
  }, [site])

  const value = useMemo(() => {
    if (!site) return { site: null, loading, error }
    // Deep link WhatsApp (wa.me) dengan teks terisi otomatis - FR-06
    const waLink = (text) => `https://wa.me/${site.whatsapp_number}?text=${encodeURIComponent(text || '')}`
    const packageMessage = (name) =>
      `Halo ${site.brand_name}, saya tertarik dengan paket "${name}". Boleh minta info ketersediaan tanggal dan detail pemesanannya? Terima kasih.`
    const trackWA = (label) => window.gtag?.('event', 'whatsapp_click', { label })
    return { site, loading, error, waLink, packageMessage, trackWA }
  }, [site, loading, error])

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}
