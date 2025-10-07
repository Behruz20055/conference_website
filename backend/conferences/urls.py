from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CategoryViewSet, ConferenceTypeViewSet, ConferenceViewSet,
    ConferenceRegistrationViewSet, PartnerViewSet, CertificateViewSet,
    CollectionViewSet, ArticleViewSet, CertificateGeneratorView,
    statistics_view, ConferenceVenueViewSet, ConferenceMaterialViewSet
)

router = DefaultRouter()
router.register(r'categories', CategoryViewSet)
router.register(r'conference-types', ConferenceTypeViewSet)
router.register(r'conferences', ConferenceViewSet)
router.register(r'registrations', ConferenceRegistrationViewSet)
router.register(r'partners', PartnerViewSet)
router.register(r'certificates', CertificateViewSet)
router.register(r'collections', CollectionViewSet)
router.register(r'articles', ArticleViewSet)
router.register(r'venues', ConferenceVenueViewSet)
router.register(r'materials', ConferenceMaterialViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('conferences/<str:slug>/venues/', ConferenceVenueViewSet.as_view({'get': 'list'}), name='conference-venues'),
    path('conferences/<str:slug>/materials/', ConferenceMaterialViewSet.as_view({'get': 'list'}), name='conference-materials'),
    path('generate-certificate/', CertificateGeneratorView.as_view(), name='generate_certificate'),
    path('statistics/', statistics_view, name='statistics'),
]