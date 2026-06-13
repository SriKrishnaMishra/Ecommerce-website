from rest_framework.routers import DefaultRouter
from .views import VendorViewSet
from django.urls import path, include

router = DefaultRouter()
router.register('', VendorViewSet, basename='vendor')

urlpatterns = [
    path('', include(router.urls)),
]
