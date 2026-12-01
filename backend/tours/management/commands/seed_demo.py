"""Isi data contoh agar website langsung terlihat lengkap saat development.

    python manage.py seed_demo

Aman dijalankan berulang (idempotent). Semua teks/harga hanyalah CONTOH -
ganti lewat panel /admin/ dengan data asli klien. Foto diunggah klien via admin.
"""
from decimal import Decimal

from django.core.management.base import BaseCommand

from tours.models import (
    FAQ, Guide, GalleryCategory, ItineraryDay, SiteSetting, Testimonial, TourPackage,
)

PACKAGES = [
    dict(
        name="Sunrise Trekking Gunung Batur", category="trekking", destination="Kintamani, Bali",
        summary="Mendaki dini hari untuk menyaksikan matahari terbit di atas danau dan kaldera.",
        description="Trekking ringan sekitar 2 jam menuju puncak, ditemani guide berlisensi. Cocok untuk pemula dan keluarga dengan anak usia 10 tahun ke atas.",
        duration_days=1, duration_nights=0, price_from=450000, is_featured=True,
        highlights="Sunrise di puncak Batur\nSarapan di puncak\nPemandangan Danau Batur\nOpsional: mandi air panas",
        includes="Guide berlisensi\nJemput & antar hotel\nSarapan\nSenter & air mineral\nAsuransi perjalanan",
        excludes="Tiket pesawat\nTip guide\nPengeluaran pribadi",
        itinerary=[
            (1, "Jemput & menuju basecamp", "Penjemputan dini hari sekitar pukul 02.00 dari hotel, perjalanan ±1,5 jam menuju basecamp."),
            (1, "Pendakian ke puncak", "Trekking sekitar 2 jam, istirahat singkat di pos untuk menikmati langit fajar."),
            (1, "Sunrise & sarapan", "Menikmati matahari terbit, sarapan, lalu turun dan kembali ke hotel."),
        ],
    ),
    dict(
        name="Ubud Culture & Heritage Day Tour", category="culture", destination="Ubud, Bali",
        summary="Menyelami seni, pura, dan kehidupan desa Bali bersama pemandu lokal.",
        description="Satu hari penuh mengunjungi pusat seni dan tradisi Ubud, termasuk kunjungan ke perajin dan pura bersejarah.",
        duration_days=1, duration_nights=0, price_from=650000, is_featured=True,
        highlights="Pura Tirta Empul\nDesa kerajinan perak & kayu\nTegalalang Rice Terrace\nPasar seni Ubud",
        includes="Guide berlisensi\nTransport AC\nTiket masuk objek wisata\nAir mineral",
        excludes="Makan siang\nTip guide",
        itinerary=[
            (1, "Desa kerajinan", "Mengunjungi perajin perak, kayu, dan batik sambil belajar prosesnya."),
            (1, "Pura Tirta Empul", "Mengenal ritual pembersihan diri (melukat) dan arsitektur pura."),
            (1, "Tegalalang & Pasar Ubud", "Menikmati terasering sawah dan berbelanja oleh-oleh khas."),
        ],
    ),
    dict(
        name="Jelajah Kuliner Jogja 2D1N", category="culinary", destination="Yogyakarta",
        summary="Cicipi gudeg, bakpia, kopi joss, dan jajanan legendaris dengan pemandu lokal.",
        description="Dua hari mengeksplorasi kuliner khas Yogyakarta, dipadukan dengan kunjungan situs budaya.",
        duration_days=2, duration_nights=1, price_from=1250000, is_featured=True,
        highlights="Sarapan gudeg Wijilan\nMalioboro malam hari\nKopi joss Tugu\nCandi Prambanan",
        includes="Guide berlisensi\nHotel 1 malam\nTransport\nSeluruh makan sesuai itinerary\nTiket masuk",
        excludes="Tiket ke Yogyakarta\nBelanja pribadi",
        itinerary=[
            (1, "Kota Lama & Malioboro", "Wisata kuliner siang hingga malam dan keliling kawasan Malioboro."),
            (2, "Sarapan gudeg & Prambanan", "Sarapan gudeg, kunjungan Candi Prambanan, lalu antar ke bandara/stasiun."),
        ],
    ),
    dict(
        name="Private Trip Labuan Bajo 3D2N", category="nature", destination="Labuan Bajo, NTT",
        summary="Berlayar menuju Pulau Komodo, Padar, dan pantai pink bersama tim berpengalaman.",
        description="Paket private untuk keluarga atau rombongan kecil, termasuk kapal dan crew.",
        duration_days=3, duration_nights=2, price_from=3800000, is_featured=False,
        highlights="Pulau Komodo\nTrekking Padar\nPink Beach\nSnorkeling Manta Point",
        includes="Kapal & crew\nGuide berlisensi\nMakan 3x sehari\nPeralatan snorkeling\nTiket taman nasional",
        excludes="Tiket pesawat\nHotel sebelum/sesudah trip\nTip crew",
        itinerary=[
            (1, "Padar & Pink Beach", "Berlayar, trekking sunrise/sunset Padar, dan bersantai di Pink Beach."),
            (2, "Komodo & Manta Point", "Bertemu komodo di habitatnya, lanjut snorkeling di Manta Point."),
            (3, "Kembali ke Labuan Bajo", "Sarapan di kapal dan kembali ke dermaga."),
        ],
    ),
]


class Command(BaseCommand):
    help = "Isi data contoh (idempotent)."

    def handle(self, *args, **options):
        s = SiteSetting.load()
        s.brand_name = "Gimmy Tour Guide"
        s.tagline = "Pemandu wisata lokal berlisensi untuk perjalanan yang personal"
        s.hero_title = "Jelajahi Indonesia bersama pemandu yang benar-benar kenal tempatnya"
        s.hero_subtitle = "Trip private & open trip dengan itinerary jelas, harga transparan, dan komunikasi langsung via WhatsApp."
        s.whatsapp_number = s.whatsapp_number if s.whatsapp_number != "6280000000000" else "6281234567890"
        s.guests_served, s.tours_completed, s.years_experience = 850, 420, 8
        s.average_rating = Decimal("4.9")
        s.terms_conditions = (
            "DP 50% dibayarkan untuk mengunci tanggal perjalanan.\n"
            "Pelunasan paling lambat H-3 sebelum keberangkatan.\n"
            "Harga dapat berubah pada musim liburan dan hari besar.\n"
            "Itinerary dapat disesuaikan karena cuaca atau kondisi lapangan demi keselamatan."
        )
        s.meta_title = "Gimmy Tour Guide - Pemandu Wisata Lokal Berlisensi"
        s.meta_description = "Paket wisata, itinerary jelas, dan pemandu berlisensi. Pesan langsung via WhatsApp."
        s.save()

        Guide.objects.update_or_create(
            name="Gimmy",
            defaults=dict(
                role="Founder & Lead Tour Guide",
                bio="Pemandu wisata lokal dengan pengalaman lebih dari 8 tahun mendampingi wisatawan domestik dan mancanegara. Fokus pada perjalanan yang aman, informatif, dan personal.",
                years_experience=8,
                specialties="Trekking, Culture, Culinary",
                languages="Indonesia, English",
                license_number="Isi nomor lisensi",
                license_issuer="HPI",
                certifications="First Aid & CPR\nCHSE Certified",
            ),
        )

        for i, p in enumerate(PACKAGES):
            data = {k: v for k, v in p.items() if k != "itinerary"}
            pkg, created = TourPackage.objects.get_or_create(name=p["name"], defaults={**data, "order": i})
            if created:
                for n, title, desc in p["itinerary"]:
                    ItineraryDay.objects.create(package=pkg, day_number=n, title=title, description=desc)

        for i, name in enumerate(["Bali", "Yogyakarta", "Labuan Bajo"]):
            GalleryCategory.objects.get_or_create(name=name, defaults={"order": i})

        if not Testimonial.objects.exists():
            Testimonial.objects.bulk_create([
                Testimonial(guest_name="Contoh Tamu A", origin="Jakarta", source="google", rating=5,
                            quote="Contoh testimoni: guide ramah, tepat waktu, dan sangat menguasai lokasi. Ganti dengan ulasan asli."),
                Testimonial(guest_name="Contoh Tamu B", origin="Belanda", source="tripadvisor", rating=5,
                            quote="Contoh testimoni: great local knowledge and flexible itinerary. Replace with a real review."),
            ])

        if not FAQ.objects.exists():
            FAQ.objects.bulk_create([
                FAQ(category="policy", order=1, question="Bagaimana kebijakan pembatalan dan reschedule?",
                    answer="Reschedule gratis maksimal 1x jika diajukan paling lambat H-7. Pembatalan di bawah H-3 dapat dikenakan biaya sesuai kesepakatan. (Contoh - sesuaikan dengan kebijakan klien.)"),
                FAQ(category="payment", order=1, question="Bagaimana metode pembayaran DP?",
                    answer="DP 50% melalui transfer bank untuk mengunci jadwal, pelunasan paling lambat H-3. Detail rekening dikirim via WhatsApp. (Contoh.)"),
                FAQ(category="packing", order=1, question="Apa yang perlu saya bawa?",
                    answer="Sepatu nyaman, jaket tipis, tabir surya, topi, obat pribadi, dan uang tunai secukupnya. Daftar spesifik dikirim sesuai paket."),
            ])

        self.stdout.write(self.style.SUCCESS("Data contoh berhasil dibuat. Upload foto lewat /admin/."))
