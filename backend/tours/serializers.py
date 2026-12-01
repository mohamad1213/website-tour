from rest_framework import serializers

from .models import (
    FAQ, Guide, GalleryCategory, GalleryPhoto, Inquiry, ItineraryDay, PackageImage,
    SiteSetting, Testimonial, TourPackage, csv, lines,
)


class SiteSettingSerializer(serializers.ModelSerializer):
    stats = serializers.SerializerMethodField()
    terms = serializers.SerializerMethodField()

    class Meta:
        model = SiteSetting
        fields = [
            "brand_name", "tagline", "hero_title", "hero_subtitle", "hero_image",
            "whatsapp_number", "contact_email", "address",
            "instagram_url", "tripadvisor_url", "google_review_url",
            "stats", "terms", "meta_title", "meta_description", "og_image", "google_analytics_id",
        ]

    def get_stats(self, obj):
        return {
            "guests_served": obj.guests_served,
            "tours_completed": obj.tours_completed,
            "years_experience": obj.years_experience,
            "average_rating": float(obj.average_rating),
        }

    def get_terms(self, obj):
        return lines(obj.terms_conditions)


class GuideSerializer(serializers.ModelSerializer):
    specialties = serializers.SerializerMethodField()
    languages = serializers.SerializerMethodField()
    certifications = serializers.SerializerMethodField()

    class Meta:
        model = Guide
        fields = [
            "id", "name", "role", "photo", "bio", "years_experience", "specialties",
            "languages", "license_number", "license_issuer", "certifications",
        ]

    def get_specialties(self, obj):
        return csv(obj.specialties)

    def get_languages(self, obj):
        return csv(obj.languages)

    def get_certifications(self, obj):
        return lines(obj.certifications)


class ItinerarySerializer(serializers.ModelSerializer):
    class Meta:
        model = ItineraryDay
        fields = ["day_number", "title", "description"]


class PackageImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = PackageImage
        fields = ["id", "image", "caption"]


class PackageListSerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(source="get_category_display", read_only=True)
    duration_label = serializers.CharField(read_only=True)
    highlights = serializers.SerializerMethodField()

    class Meta:
        model = TourPackage
        fields = [
            "id", "slug", "name", "summary", "destination", "category", "category_label",
            "duration_days", "duration_nights", "duration_label", "price_from", "price_note",
            "cover_image", "highlights", "is_featured",
        ]

    def get_highlights(self, obj):
        return lines(obj.highlights)[:4]


class PackageDetailSerializer(PackageListSerializer):
    itinerary = ItinerarySerializer(many=True, read_only=True)
    images = PackageImageSerializer(many=True, read_only=True)
    includes = serializers.SerializerMethodField()
    excludes = serializers.SerializerMethodField()

    class Meta(PackageListSerializer.Meta):
        fields = PackageListSerializer.Meta.fields + ["description", "includes", "excludes", "itinerary", "images"]

    def get_highlights(self, obj):  # detail: tampilkan semua highlight
        return lines(obj.highlights)

    def get_includes(self, obj):
        return lines(obj.includes)

    def get_excludes(self, obj):
        return lines(obj.excludes)


class GalleryPhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = GalleryPhoto
        fields = ["id", "image", "caption"]


class GalleryCategorySerializer(serializers.ModelSerializer):
    photos = GalleryPhotoSerializer(many=True, read_only=True)

    class Meta:
        model = GalleryCategory
        fields = ["id", "name", "slug", "photos"]


class TestimonialSerializer(serializers.ModelSerializer):
    source_label = serializers.CharField(source="get_source_display", read_only=True)
    package_name = serializers.CharField(source="package.name", read_only=True, default=None)

    class Meta:
        model = Testimonial
        fields = ["id", "guest_name", "origin", "source", "source_label", "rating", "quote", "package_name", "trip_date"]


class FAQSerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(source="get_category_display", read_only=True)

    class Meta:
        model = FAQ
        fields = ["id", "category", "category_label", "question", "answer"]


class InquirySerializer(serializers.ModelSerializer):
    package = serializers.SlugRelatedField(
        slug_field="slug", queryset=TourPackage.objects.filter(is_active=True), required=False, allow_null=True
    )
    # Honeypot: manusia tidak melihat field ini, bot biasanya mengisinya.
    website = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = Inquiry
        fields = ["name", "contact", "email", "package", "is_custom_trip", "travel_date", "group_size", "message", "website"]

    def validate_contact(self, value):
        digits = "".join(c for c in value if c.isdigit())
        if len(digits) < 8:
            raise serializers.ValidationError("Masukkan nomor WhatsApp/telepon yang valid.")
        return value.strip()

    def validate_message(self, value):
        if len(value) > 2000:
            raise serializers.ValidationError("Catatan terlalu panjang (maks. 2000 karakter).")
        if value.lower().count("http") > 2:
            raise serializers.ValidationError("Terlalu banyak tautan.")
        return value

    def validate_travel_date(self, value):
        from django.utils import timezone

        if value and value < timezone.localdate():
            raise serializers.ValidationError("Tanggal rencana tidak boleh di masa lalu.")
        return value
