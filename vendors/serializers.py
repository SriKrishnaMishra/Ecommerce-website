from rest_framework import serializers
from .models import Vendor


class VendorSerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(source='products.count', read_only=True)

    class Meta:
        model = Vendor
        fields = ('id', 'name', 'slug', 'description', 'is_approved', 'product_count', 'created_at')
        read_only_fields = ('id', 'is_approved', 'product_count', 'created_at')
