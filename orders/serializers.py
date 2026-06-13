from rest_framework import serializers
from .models import Cart, CartItem, Order, OrderItem


class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)

    class Meta:
        model = CartItem
        fields = ('id', 'product', 'product_name', 'quantity', 'price')
        read_only_fields = ('price', 'product_name')


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)

    class Meta:
        model = Cart
        fields = ('id', 'created_at', 'items')


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ('id', 'product', 'product_name', 'quantity', 'price')


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    payment_status = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = (
            'id', 'user', 'total', 'status', 'payment_status',
            'shipping_address', 'shipping_method', 'tracking_id', 'shipping_cost',
            'created_at', 'updated_at', 'items',
        )
        read_only_fields = ('id', 'user', 'total', 'tracking_id', 'created_at', 'updated_at')

    def get_payment_status(self, obj):
        return getattr(getattr(obj, 'payment', None), 'status', None)
