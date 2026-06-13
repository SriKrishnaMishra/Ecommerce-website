from rest_framework import serializers
from .models import Vendor


class VendorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vendor
        fields = ('id', 'name', 'slug', 'description', 'is_approved', 'created_at', 'user')
        read_only_fields = ('id', 'created_at')
