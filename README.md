# Gimmy Tour Guide - Website Company Profile & Katalog Layanan

Implementasi PRD v1.2 dengan **React (Vite)** untuk frontend dan **Django + Django REST Framework** untuk backend / CMS.

```
gimmy-tour/
├── backend/            Django: API, model data, panel admin (CMS), optimasi gambar WebP
│   ├── config/         settings, urls, wsgi
│   └── tours/          models, serializers, views, admin, seed_demo, tests
├── frontend/           React + Vite (mobile-first, SPA dengan react-router)
│   └── src/            pages/, components/, hooks/, SiteContext.jsx, api.js, styles.css
└── deploy/             contoh konfigurasi Nginx + systemd
```

## Menjalankan (development)

Butuh Python 3.11+ dan Node 20+.

**Backend** (terminal 1)
```bash
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py makemigrations tours                   # migrasi belum disertakan, buat sekali di awal
python manage.py migrate
python manage.py createsuperuser                        # akun admin klien
python manage.py seed_demo                              # (opsional) data contoh
python manage.py runserver                              # http://127.0.0.1:8000
```

**Frontend** (terminal 2)
```bash
cd frontend
npm install
npm run dev                                             # http://localhost:5173
```

Vite meneruskan `/api`, `/media`, `/admin` ke Django, jadi tidak perlu mengatur CORS saat development.
Panel admin: <http://127.0.0.1:8000/admin/>. Upload JPG/PNG langsung; server otomatis mengubahnya ke **WebP** dan memperkecil maks. 1920 px.

Tes backend: `python manage.py test`

## Pemetaan PRD → Kode

| Kode | Fitur | Implementasi |
|---|---|---|
| FR-01 | Hero & CTA | `pages/Home.jsx`, field hero di **Pengaturan situs** |
| FR-02 | Profil guide | model `Guide`, `pages/About.jsx` (bio, keahlian, bahasa, lisensi) |
| FR-03 | Katalog & itinerary | `TourPackage` + `ItineraryDay`, `pages/Packages.jsx`, `PackageDetail.jsx` (include/exclude, harga, filter kategori & cari) |
| FR-04 | Galeri | `GalleryCategory`/`GalleryPhoto`, `pages/Gallery.jsx` (filter + lightbox) |
| FR-05 | Testimoni & statistik | `Testimonial` (Google/TripAdvisor/WhatsApp), statistik di **Pengaturan situs** |
| FR-06 | WhatsApp & inquiry | `SiteContext.waLink()` → `wa.me` dengan teks nama paket; tombol mengambang; `InquiryForm` → `/api/inquiries/` → tersimpan + email notifikasi |
| FR-07 | FAQ & S&K | model `FAQ`, `pages/Faq.jsx`, teks S&K di **Pengaturan situs** |
| FR-08 | CMS | Django Admin: harga, paket, itinerary, foto, FAQ, testimoni, inquiry masuk |
| NFR | Performa | gambar WebP otomatis, `loading="lazy"`, code-splitting per halaman, 1 request `/api/home/` untuk beranda |
| NFR | Keamanan | HTTPS/HSTS saat `DEBUG=0`, honeypot + throttle `5/hour` + validasi pada form inquiry |
| SEO | Meta/OG, GA | `hooks/useMeta.js`, default di `index.html`, Google Analytics ID dari admin, `robots.txt` |

## Deploy produksi

1. Server: Python venv + `gunicorn config.wsgi`, Nginx, SSL (Let's Encrypt / `certbot --nginx`).
2. Salin `backend/.env.example` → set environment (secret key, domain, SMTP, `DJANGO_DEBUG=0`).
3. Backend: `pip install -r requirements.txt && python manage.py migrate && python manage.py collectstatic --noinput`.
4. Frontend: `cd frontend && npm ci && npm run build` → hasil di `frontend/dist`.
5. Pakai `deploy/nginx.conf.example` (menyajikan `dist`, mem-proxy `/api` & `/admin`, melayani `/media`) dan `deploy/gunicorn.service.example`.
6. Isi **Pengaturan situs** di admin: nomor WhatsApp (format `62812...`), email penerima inquiry, GA ID, foto hero.

## Catatan & batasan

- **Open Graph per halaman:** karena SPA, tag OG dinamis dibaca Google tetapi *tidak* oleh crawler pratinjau WhatsApp/Facebook. Bagian default di `index.html` tetap tampil saat link dibagikan. Jika pratinjau per paket penting, tambahkan prerender (mis. `vite-plugin-prerender`) atau render meta dari Django.
- **Sitemap:** belum dibuat; tambahkan `django.contrib.sitemaps` atau file statis setelah domain final.
- **Migrasi:** jalankan `makemigrations tours` lalu commit foldernya.
- Teks, harga, dan testimoni pada `seed_demo` hanyalah **contoh**; ganti dengan data asli klien sebelum publikasi.
- Versi paket di `package.json`/`requirements.txt` ditulis sebagai rentang; jalankan `npm install` / `pip install` untuk resolve versi terbaru.
