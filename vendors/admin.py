from django.contrib import admin
from .models import Vendor


@admin.register(Vendor)
class VendorAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'is_approved', 'created_at')
    search_fields = ('name',)
    prepopulated_fields = {'slug': ('name',)}

