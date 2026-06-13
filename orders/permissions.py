from rest_framework import permissions


class IsOrderAdminOrVendorOrOwner(permissions.BasePermission):

    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated

    def has_object_permission(self, request, view, obj):
        if request.user.is_staff or request.user.is_superuser:
            return True

        # Order owner
        if obj.user_id == request.user.id:
            return True

        # Vendor: read-only access to orders containing their products
        if request.method in permissions.SAFE_METHODS:
            vendor = getattr(request.user, 'vendor_profile', None)
            if vendor is not None:
                return obj.items.filter(product__vendor=vendor).exists()

        return False
