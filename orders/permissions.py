from rest_framework import permissions
from products.models import Product


class IsOrderAdminOrVendorOrOwner(permissions.BasePermission):
    """Permission rules:
    - Safe methods: allow for authenticated users.
    - POST (create): allowed for authenticated non-vendor users (customers); vendors cannot create orders.
    - For object-level access: admins and owners may modify; vendors may view orders that include their products but cannot modify them.
    """

    def has_permission(self, request, view):
        # require authentication for all actions
        if not request.user or not request.user.is_authenticated:
            return False

        if request.method in permissions.SAFE_METHODS:
            return True

        # vendors are not allowed to create orders
        if request.method == 'POST' and getattr(request.user, 'vendor_profile', None) is not None:
            return False

        # other methods defer to object-level checks
        return True

    def has_object_permission(self, request, view, obj):
        # Admins can do anything
        if request.user.is_staff or request.user.is_superuser:
            return True

        # Owners can access and modify their orders
        if hasattr(obj, 'user') and obj.user_id == request.user.id:
            return True

        # Vendors: only allow read access to orders that include their products
        vendor = getattr(request.user, 'vendor_profile', None)
        if vendor is None:
            return False

        # If it's a safe method, allow vendor if they have products in the order
        if request.method in permissions.SAFE_METHODS:
            for item in getattr(obj, 'items', []).all():
                if getattr(item, 'product_id', None):
                    try:
                        p = Product.objects.get(pk=item.product_id)
                    except Product.DoesNotExist:
                        continue
                    if p.vendor_id == vendor.id:
                        return True
        # vendors cannot modify orders
        return False
