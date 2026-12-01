import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import WhatsAppFloat from './components/WhatsAppFloat'
import { Loader } from './components/ui'
import { useSite } from './SiteContext'
import Home from './pages/Home'

// Halaman selain beranda dimuat on-demand agar bundle awal ringan.
const Packages = lazy(() => import('./pages/Packages'))
const PackageDetail = lazy(() => import('./pages/PackageDetail'))
const About = lazy(() => import('./pages/About'))
const Gallery = lazy(() => import('./pages/Gallery'))
const Faq = lazy(() => import('./pages/Faq'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  const { site, error } = useSite()

  if (error) {
    return (
      <div className="center-screen">
        <h1>Website sedang tidak dapat dimuat</h1>
        <p>Silakan muat ulang halaman beberapa saat lagi.</p>
        <button className="btn btn-primary" onClick={() => window.location.reload()}>Muat ulang</button>
      </div>
    )
  }
  if (!site) return <Loader full />

  return (
    <>
      <ScrollToTop />
      <a className="skip-link" href="#main">Lewati ke konten</a>
      <Navbar />
      <main id="main">
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/paket" element={<Packages />} />
            <Route path="/paket/:slug" element={<PackageDetail />} />
            <Route path="/tentang" element={<About />} />
            <Route path="/galeri" element={<Gallery />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/kontak" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  )
}
