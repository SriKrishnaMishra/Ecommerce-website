from rest_framework import serializers
from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    vendor_name = serializers.CharField(source='vendor.name', read_only=True)

    class Meta:
        model = Product
        fields = (
            'id', 'name', 'slug', 'description', 'price',
            'inventory', 'category', 'vendor', 'vendor_name',
            'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'vendor_name', 'created_at', 'updated_at')
