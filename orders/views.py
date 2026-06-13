from django.db import transaction
from django.db.models import F
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from products.models import Product
from .models import Cart, CartItem, Order, OrderItem, Payment
from .serializers import CartSerializer, CartItemSerializer, OrderSerializer
from .permissions import IsOrderAdminOrVendorOrOwner
from .utils import calculate_shipping_cost
from .tracking import create_tracking


class CartViewSet(viewsets.GenericViewSet):
    serializer_class = CartSerializer
    permission_classes = [permissions.IsAuthenticated]

    def _get_cart(self):
        cart, _ = Cart.objects.get_or_create(user=self.request.user)
        return cart

    def list(self, request):
        return Response(CartSerializer(self._get_cart()).data)

    @action(detail=False, methods=['post'])
    def add_item(self, request):
        cart = self._get_cart()
        product_id = request.data.get('product')
        quantity = max(1, int(request.data.get('quantity', 1)))

        try:
            product = Product.objects.get(pk=product_id)
        except Product.DoesNotExist:
            return Response({'detail': 'Product not found.'}, status=status.HTTP_404_NOT_FOUND)

        if product.inventory < quantity:
            return Response({'detail': 'Not enough stock.'}, status=status.HTTP_400_BAD_REQUEST)

        item, created = CartItem.objects.get_or_create(
            cart=cart, product=product,
            defaults={'quantity': quantity, 'price': product.price},
        )
        if not created:
            item.quantity += quantity
            item.save()

        return Response(CartItemSerializer(item).data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'])
    def remove_item(self, request):
        cart = self._get_cart()
        item_id = request.data.get('item_id')
        deleted, _ = CartItem.objects.filter(cart=cart, id=item_id).delete()
        if not deleted:
            return Response({'detail': 'Item not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(CartSerializer(self._get_cart()).data)

    @action(detail=False, methods=['post'])
    def update_item(self, request):
        cart = self._get_cart()
        item_id = request.data.get('item_id')
        quantity = max(1, int(request.data.get('quantity', 1)))
        try:
            item = CartItem.objects.select_related('product').get(cart=cart, id=item_id)
        except CartItem.DoesNotExist:
            return Response({'detail': 'Item not found.'}, status=status.HTTP_404_NOT_FOUND)
        if item.product.inventory < quantity:
            return Response({'detail': 'Not enough stock.'}, status=status.HTTP_400_BAD_REQUEST)
        item.quantity = quantity
        item.save()
        return Response(CartSerializer(self._get_cart()).data)

    @action(detail=False, methods=['post'])
    def checkout(self, request):
        cart = self._get_cart()
        items = list(cart.items.select_related('product').all())

        if not items:
            return Response({'detail': 'Cart is empty.'}, status=status.HTTP_400_BAD_REQUEST)

        mock_payment_success = request.data.get('mock_payment_success', True)

        with transaction.atomic():
            insufficient = [
                {
                    'product': ci.product.id,
                    'available': ci.product.inventory,
                    'requested': ci.quantity,
                }
                for ci in items if ci.product.inventory < ci.quantity
            ]
            if insufficient:
                return Response(
                    {'detail': 'Insufficient stock.', 'items': insufficient},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            order = Order.objects.create(
                user=request.user,
                shipping_address=request.data.get('shipping_address', ''),
                shipping_method=request.data.get('shipping_method', 'standard'),
            )

            total = 0
            for ci in items:
                ci.product.inventory -= ci.quantity
                ci.product.save(update_fields=['inventory'])
                OrderItem.objects.create(
                    order=order,
                    product=ci.product,
                    product_name=ci.product.name,
                    quantity=ci.quantity,
                    price=ci.price,
                )
                total += ci.price * ci.quantity

            order.total = total
            order.shipping_cost = calculate_shipping_cost(total, order.shipping_method)
            order.save(update_fields=['total', 'shipping_cost'])

            payment = Payment.objects.create(order=order, amount=order.total)

            if mock_payment_success in (False, 'false', '0', 0):
                payment.status = 'failed'
                payment.save()
                order.status = 'cancelled'
                order.save(update_fields=['status'])
                # Restore inventory safely using F() expression
                for oi in order.items.filter(product__isnull=False):
                    Product.objects.filter(pk=oi.product_id).update(
                        inventory=F('inventory') + oi.quantity
                    )
                return Response(
                    {'detail': 'Payment failed.'},
                    status=status.HTTP_402_PAYMENT_REQUIRED,
                )

            payment.status = 'completed'
            payment.save()
            order.status = 'processing'
            order.tracking_id = create_tracking(order)
            order.save(update_fields=['status', 'tracking_id'])
            cart.items.all().delete()

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated, IsOrderAdminOrVendorOrOwner]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff or user.is_superuser:
            return (
                Order.objects
                .prefetch_related('items')
                .select_related('payment')
                .all()
            )
        qs = Order.objects.filter(user=user)
        vendor = getattr(user, 'vendor_profile', None)
        if vendor is not None:
            vendor_orders = Order.objects.filter(
                items__product__vendor=vendor
            ).distinct()
            qs = (qs | vendor_orders).distinct()
        return qs.prefetch_related('items').select_related('payment')
