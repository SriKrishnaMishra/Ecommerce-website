from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Cart, CartItem, Order, OrderItem, Payment
from .serializers import CartSerializer, CartItemSerializer, OrderSerializer
from products.models import Product
from django.db import transaction
from .utils import calculate_shipping_cost
from .tracking import create_tracking
from .permissions import IsOrderAdminOrVendorOrOwner


class CartViewSet(viewsets.GenericViewSet):
    queryset = Cart.objects.all()
    serializer_class = CartSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        cart, _ = Cart.objects.get_or_create(user=self.request.user)
        return cart

    def retrieve(self, request, pk=None):
        cart = self.get_object()
        return Response(CartSerializer(cart).data)

    def list(self, request):
        cart = self.get_object()
        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=['post'])
    def add_item(self, request):
        cart = self.get_object()
        product_id = request.data.get('product')
        quantity = int(request.data.get('quantity', 1))
        try:
            product = Product.objects.get(pk=product_id)
        except Product.DoesNotExist:
            return Response({'detail': 'Product not found'}, status=status.HTTP_400_BAD_REQUEST)
        item, created = CartItem.objects.get_or_create(cart=cart, product=product, defaults={'quantity': quantity, 'price': product.price})
        if not created:
            item.quantity += quantity
            item.save()
        return Response(CartItemSerializer(item).data)

    @action(detail=False, methods=['post'])
    def checkout(self, request):
        cart = self.get_object()
        items = list(cart.items.select_related('product').all())
        if not items:
            return Response({'detail': 'Cart is empty'}, status=400)

        # optional: allow tests to simulate payment failure
        mock_payment_success = request.data.get('mock_payment_success', True)

        # Reserve inventory and create order atomically
        with transaction.atomic():
            # check stock
            insufficient = []
            for ci in items:
                if ci.product.inventory < ci.quantity:
                    insufficient.append({'product': ci.product.id, 'available': ci.product.inventory, 'requested': ci.quantity})
            if insufficient:
                return Response({'detail': 'Insufficient stock', 'items': insufficient}, status=400)

            order = Order.objects.create(user=request.user)
            total = 0
            for ci in items:
                # decrement inventory
                p = ci.product
                p.inventory -= ci.quantity
                p.save()

                OrderItem.objects.create(
                    order=order,
                    product=p,
                    product_name=p.name,
                    quantity=ci.quantity,
                    price=ci.price,
                )
                total += ci.price * ci.quantity

            order.total = total
            # allow shipping info from request
            order.shipping_address = request.data.get('shipping_address', '')
            order.shipping_method = request.data.get('shipping_method', '')
            # calculate shipping cost if not provided
            provided_shipping_cost = request.data.get('shipping_cost', None)
            if provided_shipping_cost is None:
                order.shipping_cost = calculate_shipping_cost(total, order.shipping_method)
            else:
                order.shipping_cost = provided_shipping_cost or 0
            order.save()

            # create payment record
            payment = Payment.objects.create(order=order, amount=order.total, status='pending')

            # simulate payment
            if mock_payment_success in (False, 'false', '0', 0):
                payment.status = 'failed'
                order.status = 'cancelled'
                payment.save()
                order.save()
                # restore inventory
                for oi in order.items.all():
                    try:
                        prod = Product.objects.get(name=oi.product_name)
                        prod.inventory += oi.quantity
                        prod.save()
                    except Product.DoesNotExist:
                        pass
                return Response({'detail': 'Payment failed'}, status=402)
            else:
                payment.status = 'completed'
                order.status = 'processing'
                payment.save()
                # create mock tracking id
                order.tracking_id = create_tracking(order)
                order.save()

            # clear cart items
            cart.items.all().delete()

        return Response(OrderSerializer(order).data, status=201)


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.select_related('user').all()
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated, IsOrderAdminOrVendorOrOwner]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff or user.is_superuser:
            return Order.objects.all()
        qs = Order.objects.filter(user=user)
        vendor = getattr(user, 'vendor_profile', None)
        if vendor is not None:
            vendor_orders = Order.objects.filter(items__product__vendor=vendor).distinct()
            qs = qs | vendor_orders
        return qs.distinct()

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
