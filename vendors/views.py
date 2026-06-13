from rest_framework import viewsets, permissions, filters
from .models import Vendor
from .serializers import VendorSerializer


class IsVendorOwnerOrReadOnly(permissions.BasePermission):
    """Read-only for everyone. Write only for the vendor's own user or admin."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_authenticated

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if request.user.is_staff:
            return True
        return obj.user_id == request.user.id


class VendorViewSet(viewsets.ModelViewSet):
    serializer_class = VendorSerializer
    permission_classes = [IsVendorOwnerOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description']
    ordering_fields = ['created_at', 'name']

    def get_queryset(self):
        qs = Vendor.objects.prefetch_related('products').all()
        approved = self.request.query_params.get('approved')
        if approved == '1':
            qs = qs.filter(is_approved=True)
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
