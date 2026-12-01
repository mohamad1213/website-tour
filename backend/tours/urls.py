from django.urls import include, path
from rest_framework.routers import SimpleRouter

from . import views

router = SimpleRouter()
router.register("packages", views.PackageViewSet, basename="package")

urlpatterns = [
    path("site/", views.SiteSettingView.as_view()),
    path("home/", views.HomeView.as_view()),
    path("guides/", views.GuideListView.as_view()),
    path("gallery/", views.GalleryView.as_view()),
    path("testimonials/", views.TestimonialListView.as_view()),
    path("faqs/", views.FAQListView.as_view()),
    path("inquiries/", views.InquiryCreateView.as_view()),
    path("", include(router.urls)),
]
