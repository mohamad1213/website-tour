from decimal import Decimal

from django.core.validators import MaxValueValidator, MinValueValidator, RegexValidator
from django.db import models
from django.utils.text import slugify

from .imaging import OptimizedImageMixin

digits_only = RegexValidator(r"^\d{8,16}$", "Hanya angka, format internasional tanpa +, contoh: 6281234567890")


def lines(text):
    """Pecah teks multi-baris (satu item per baris) menjadi list."""
    return [ln.strip(" -•\t") for ln in (text or "").splitlines() if ln.strip()]


def csv(text):
    return [p.strip() for p in (text or "").split(",") if p.strip()]


# --------------------------------------------------------------------------
# Pengaturan situs (singleton) - FR-01, FR-05 (statistik), FR-06, FR-07, SEO
# --------------------------------------------------------------------------
class SiteSetting(OptimizedImageMixin, models.Model):
    image_fields = ("hero_image", "og_image")

    brand_name = models.CharField("Nama brand", max_length=100, default="Gimmy Tour Guide")
    tagline = models.CharField(max_length=160, default="Jelajahi Indonesia bersama pemandu lokal terpercaya")
    hero_title = models.CharField("Judul hero", max_length=160, default="Perjalanan tak terlupakan dimulai di sini")
    hero_subtitle = models.TextField("Subjudul hero", blank=True)
    hero_image = models.ImageField("Foto hero", upload_to="site/", blank=True)

    whatsapp_number = models.CharField(
        "Nomor WhatsApp", max_length=16, validators=[digits_only], default="6280000000000",
        help_text="Format internasional tanpa + atau spasi. Contoh: 6281234567890",
    )
    contact_email = models.EmailField("Email penerima inquiry", blank=True)
    address = models.CharField("Alamat / wilayah operasi", max_length=200, blank=True)
    instagram_url = models.URLField(blank=True)
    tripadvisor_url = models.URLField(blank=True)
    google_review_url = models.URLField(blank=True)

    # Statistik social proof (FR-05)
    guests_served = models.PositiveIntegerField("Jumlah tamu dilayani", default=0)
    tours_completed = models.PositiveIntegerField("Jumlah tur selesai", default=0)
    years_experience = models.PositiveIntegerField("Tahun pengalaman", default=0)
    average_rating = models.DecimalField(
        "Rating rata-rata", max_digits=2, decimal_places=1, default=Decimal("5.0"),
        validators=[MinValueValidator(Decimal("1.0")), MaxValueValidator(Decimal("5.0"))],
    )

    terms_conditions = models.TextField("Syarat & ketentuan", blank=True, help_text="Satu butir per baris.")

    # SEO dasar
    meta_title = models.CharField(max_length=70, blank=True)
    meta_description = models.CharField(max_length=170, blank=True)
    og_image = models.ImageField("Gambar Open Graph", upload_to="site/", blank=True)
    google_analytics_id = models.CharField("Google Analytics ID", max_length=30, blank=True, help_text="Contoh: G-XXXXXXXXXX")

    class Meta:
        verbose_name = "Pengaturan situs"
        verbose_name_plural = "Pengaturan situs"

    def __str__(self):
        return self.brand_name

    def save(self, *args, **kwargs):
        self.pk = 1  # singleton
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        pass

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


# --------------------------------------------------------------------------
# FR-02 Profil Tour Guide / Tim
# --------------------------------------------------------------------------
class Guide(OptimizedImageMixin, models.Model):
    image_fields = ("photo",)

    name = models.CharField(max_length=100)
    role = models.CharField("Jabatan", max_length=100, default="Tour Guide")
    photo = models.ImageField(upload_to="guides/", blank=True)
    bio = models.TextField()
    years_experience = models.PositiveIntegerField("Pengalaman (tahun)", default=0)
    specialties = models.CharField("Keahlian", max_length=250, blank=True, help_text="Pisahkan dengan koma: Trekking, Culture, Culinary")
    languages = models.CharField("Bahasa", max_length=200, blank=True, help_text="Pisahkan dengan koma: Indonesia, English, 日本語")
    license_number = models.CharField("Nomor lisensi / sertifikasi", max_length=100, blank=True)
    license_issuer = models.CharField("Penerbit lisensi", max_length=150, blank=True, help_text="Contoh: HPI / Kemenparekraf")
    certifications = models.TextField("Sertifikasi lain", blank=True, help_text="Satu per baris.")
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField("Tampilkan", default=True)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "Tour guide"
        verbose_name_plural = "Tour guide / tim"

    def __str__(self):
        return self.name


# --------------------------------------------------------------------------
# FR-03 Katalog Paket & Itinerary
# --------------------------------------------------------------------------
class TourPackage(OptimizedImageMixin, models.Model):
    image_fields = ("cover_image",)

    class Category(models.TextChoices):
        TREKKING = "trekking", "Trekking & Petualangan"
        CULTURE = "culture", "Budaya & Sejarah"
        CULINARY = "culinary", "Kuliner"
        NATURE = "nature", "Alam & Pantai"
        CITY = "city", "City Tour"
        OTHER = "other", "Lainnya"

    name = models.CharField("Nama paket", max_length=150)
    slug = models.SlugField(max_length=170, unique=True, blank=True, help_text="Otomatis dari nama jika dikosongkan.")
    category = models.CharField(max_length=20, choices=Category.choices, default=Category.NATURE)
    destination = models.CharField("Destinasi utama", max_length=150)
    summary = models.CharField("Ringkasan singkat", max_length=220)
    description = models.TextField("Deskripsi lengkap", blank=True)
    duration_days = models.PositiveIntegerField("Durasi (hari)", default=1, validators=[MinValueValidator(1)])
    duration_nights = models.PositiveIntegerField("Durasi (malam)", default=0)
    price_from = models.DecimalField("Harga mulai (Rp)", max_digits=12, decimal_places=0, help_text="Estimasi harga per orang.")
    price_note = models.CharField("Catatan harga", max_length=120, blank=True, default="per orang, min. 2 peserta")
    cover_image = models.ImageField(upload_to="packages/", blank=True)
    highlights = models.TextField(help_text="Satu highlight per baris.", blank=True)
    includes = models.TextField("Termasuk (include)", help_text="Satu per baris.", blank=True)
    excludes = models.TextField("Tidak termasuk (exclude)", help_text="Satu per baris.", blank=True)
    is_featured = models.BooleanField("Tampilkan di beranda", default=False)
    is_active = models.BooleanField("Tampilkan", default=True)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order", "-created_at"]
        verbose_name = "Paket wisata"
        verbose_name_plural = "Paket wisata"

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.name)[:160] or "paket"
            slug, n = base, 2
            while TourPackage.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug, n = f"{base}-{n}", n + 1
            self.slug = slug
        super().save(*args, **kwargs)

    @property
    def duration_label(self):
        if self.duration_days <= 1 and not self.duration_nights:
            return "1 Hari"
        if self.duration_nights:
            return f"{self.duration_days} Hari {self.duration_nights} Malam"
        return f"{self.duration_days} Hari"


class ItineraryDay(models.Model):
    package = models.ForeignKey(TourPackage, related_name="itinerary", on_delete=models.CASCADE)
    day_number = models.PositiveIntegerField("Hari ke-", default=1)
    title = models.CharField(max_length=150)
    description = models.TextField()

    class Meta:
        ordering = ["day_number", "id"]
        verbose_name = "Itinerary"
        verbose_name_plural = "Itinerary per hari"

    def __str__(self):
        return f"{self.package.name} - Hari {self.day_number}"


class PackageImage(OptimizedImageMixin, models.Model):
    image_fields = ("image",)

    package = models.ForeignKey(TourPackage, related_name="images", on_delete=models.CASCADE)
    image = models.ImageField(upload_to="packages/")
    caption = models.CharField(max_length=150, blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "Foto paket"
        verbose_name_plural = "Foto tambahan paket"


# --------------------------------------------------------------------------
# FR-04 Galeri dokumentasi
# --------------------------------------------------------------------------
class GalleryCategory(models.Model):
    name = models.CharField("Nama kategori / destinasi", max_length=100)
    slug = models.SlugField(unique=True, blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "name"]
        verbose_name = "Kategori galeri"
        verbose_name_plural = "Kategori galeri"

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class GalleryPhoto(OptimizedImageMixin, models.Model):
    image_fields = ("image",)

    category = models.ForeignKey(GalleryCategory, related_name="photos", on_delete=models.CASCADE)
    image = models.ImageField(upload_to="gallery/")
    caption = models.CharField(max_length=160, blank=True)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order", "-created_at"]
        verbose_name = "Foto galeri"
        verbose_name_plural = "Foto galeri"

    def __str__(self):
        return self.caption or f"Foto #{self.pk}"


# --------------------------------------------------------------------------
# FR-05 Testimoni
# --------------------------------------------------------------------------
class Testimonial(models.Model):
    class Source(models.TextChoices):
        GOOGLE = "google", "Google Review"
        TRIPADVISOR = "tripadvisor", "TripAdvisor"
        WHATSAPP = "whatsapp", "WhatsApp"
        OTHER = "other", "Lainnya"

    guest_name = models.CharField("Nama tamu", max_length=100)
    origin = models.CharField("Asal", max_length=100, blank=True, help_text="Contoh: Jakarta / Belanda")
    source = models.CharField(max_length=20, choices=Source.choices, default=Source.GOOGLE)
    rating = models.PositiveSmallIntegerField(default=5, validators=[MinValueValidator(1), MaxValueValidator(5)])
    quote = models.TextField("Isi testimoni")
    package = models.ForeignKey(TourPackage, null=True, blank=True, on_delete=models.SET_NULL, verbose_name="Paket diikuti")
    trip_date = models.DateField("Tanggal trip", null=True, blank=True)
    is_published = models.BooleanField("Tampilkan", default=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "-id"]
        verbose_name = "Testimoni"
        verbose_name_plural = "Testimoni"

    def __str__(self):
        return f"{self.guest_name} ({self.get_source_display()})"


# --------------------------------------------------------------------------
# FR-07 FAQ
# --------------------------------------------------------------------------
class FAQ(models.Model):
    class Category(models.TextChoices):
        POLICY = "policy", "Pembatalan & Reschedule"
        PAYMENT = "payment", "Pembayaran & DP"
        PACKING = "packing", "Perlengkapan Pribadi"
        GENERAL = "general", "Umum"

    category = models.CharField(max_length=20, choices=Category.choices, default=Category.GENERAL)
    question = models.CharField(max_length=250)
    answer = models.TextField()
    order = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField("Tampilkan", default=True)

    class Meta:
        ordering = ["category", "order", "id"]
        verbose_name = "FAQ"
        verbose_name_plural = "FAQ"

    def __str__(self):
        return self.question


# --------------------------------------------------------------------------
# FR-06 Inquiry / custom trip
# --------------------------------------------------------------------------
class Inquiry(models.Model):
    class Status(models.TextChoices):
        NEW = "new", "Baru"
        CONTACTED = "contacted", "Sudah dihubungi"
        CLOSED = "closed", "Selesai"

    name = models.CharField("Nama", max_length=100)
    contact = models.CharField("No. WhatsApp / telepon", max_length=40)
    email = models.EmailField(blank=True)
    package = models.ForeignKey(TourPackage, null=True, blank=True, on_delete=models.SET_NULL, verbose_name="Paket")
    is_custom_trip = models.BooleanField("Custom trip", default=False)
    travel_date = models.DateField("Rencana tanggal", null=True, blank=True)
    group_size = models.PositiveIntegerField("Jumlah peserta", default=1, validators=[MinValueValidator(1), MaxValueValidator(500)])
    message = models.TextField("Catatan", blank=True)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.NEW)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Inquiry masuk"
        verbose_name_plural = "Inquiry masuk"

    def __str__(self):
        return f"{self.name} - {self.created_at:%d/%m/%Y}"
