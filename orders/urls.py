from rest_framework.routers import DefaultRouter
from .views import CartViewSet, OrderViewSet
from django.urls import path, include

router = DefaultRouter()
router.register('cart', CartViewSet, basename='cart')
router.register('orders', OrderViewSet, basename='order')

urlpatterns = [
    path('', include(router.urls)),
]
