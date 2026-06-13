from rest_framework import viewsets, permissions, filters
from .models import Product
from .serializers import ProductSerializer


class IsVendorOrReadOnly(permissions.BasePermission):
    """Allow read to anyone. Allow write only to the product's vendor owner or admin."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_authenticated

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if request.user.is_staff:
            return True
        vendor = getattr(request.user, 'vendor_profile', None)
        return vendor is not None and obj.vendor_id == vendor.id


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [IsVendorOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description', 'category']
    ordering_fields = ['price', 'created_at', 'name', 'inventory']

    def get_queryset(self):
        qs = Product.objects.select_related('vendor').all()
        vendor = self.request.query_params.get('vendor')
        category = self.request.query_params.get('category')
        in_stock = self.request.query_params.get('in_stock')
        if vendor:
            qs = qs.filter(vendor_id=vendor)
        if category:
            qs = qs.filter(category__iexact=category)
        if in_stock == '1':
            qs = qs.filter(inventory__gt=0)
        return qs

    def perform_create(self, serializer):
        vendor = getattr(self.request.user, 'vendor_profile', None)
        serializer.save(vendor=vendor)
