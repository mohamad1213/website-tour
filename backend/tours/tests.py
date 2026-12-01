from datetime import date, timedelta

from django.core import mail
from django.test import override_settings
from rest_framework.test import APITestCase

from .models import Inquiry, SiteSetting, TourPackage, lines


class ApiTests(APITestCase):
    def setUp(self):
        SiteSetting.load()
        self.pkg = TourPackage.objects.create(
            name="Paket Uji", destination="Bali", summary="x", price_from=100000,
            highlights="a\nb", includes="- c\n- d",
        )

    def test_lines_helper(self):
        self.assertEqual(lines("- a\n\n• b\n c "), ["a", "b", "c"])

    def test_slug_is_generated_and_unique(self):
        other = TourPackage.objects.create(name="Paket Uji", destination="Bali", summary="x", price_from=1)
        self.assertEqual(self.pkg.slug, "paket-uji")
        self.assertEqual(other.slug, "paket-uji-2")

    def test_package_list_and_detail(self):
        r = self.client.get("/api/packages/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json()[0]["slug"], "paket-uji")
        d = self.client.get("/api/packages/paket-uji/").json()
        self.assertEqual(d["includes"], ["c", "d"])
        self.assertIn("itinerary", d)

    def test_inactive_package_hidden(self):
        TourPackage.objects.filter(pk=self.pkg.pk).update(is_active=False)
        self.assertEqual(self.client.get("/api/packages/").json(), [])

    def test_home_and_site(self):
        self.assertEqual(self.client.get("/api/site/").status_code, 200)
        self.assertEqual(self.client.get("/api/home/").status_code, 200)

    @override_settings(INQUIRY_NOTIFY_EMAIL=["owner@example.com"])
    def test_inquiry_created_and_email_sent(self):
        payload = {
            "name": "Budi", "contact": "081234567890", "package": "paket-uji",
            "travel_date": (date.today() + timedelta(days=10)).isoformat(), "group_size": 3,
        }
        with self.captureOnCommitCallbacks(execute=True):
            r = self.client.post("/api/inquiries/", payload, format="json")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(Inquiry.objects.count(), 1)
        self.assertEqual(len(mail.outbox), 1)

    def test_honeypot_is_silently_dropped(self):
        r = self.client.post("/api/inquiries/", {"name": "Bot", "contact": "081234567890", "website": "http://spam"}, format="json")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(Inquiry.objects.count(), 0)

    def test_inquiry_validation(self):
        r = self.client.post("/api/inquiries/", {"name": "X", "contact": "12"}, format="json")
        self.assertEqual(r.status_code, 400)
        self.assertIn("contact", r.json())
