from rest_framework import serializers
from .models import Cart, CartItem, Order, OrderItem
from products.serializers import ProductSerializer
from products.models import Product


class CartItemSerializer(serializers.ModelSerializer):
    product_detail = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ('id', 'product', 'product_detail', 'quantity', 'price')

    def get_product_detail(self, obj):
        return ProductSerializer(obj.product).data


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)

    class Meta:
        model = Cart
        fields = ('id', 'user', 'created_at', 'items')


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ('id', 'product', 'product_name', 'quantity', 'price')


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)
    payment_status = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ('id', 'user', 'total', 'status', 'created_at', 'items')

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        order = Order.objects.create(**validated_data)
        total = 0
        for it in items_data:
            OrderItem.objects.create(order=order, **it)
            total += it['price'] * it['quantity']
        order.total = total
        order.save()
        return order

    def get_payment_status(self, obj):
        return getattr(obj.payment, 'status', None)
