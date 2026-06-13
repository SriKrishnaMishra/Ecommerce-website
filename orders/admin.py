from django.contrib import admin
from .models import Cart, CartItem, Order, OrderItem

from .models import Payment


class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'created_at')
    inlines = [CartItemInline]


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'status', 'total', 'created_at')
    inlines = [OrderItemInline]
    list_filter = ('status', 'created_at')
    search_fields = ('user__username', 'tracking_id')

    actions = ['mark_processing', 'mark_completed', 'mark_cancelled']

    def mark_processing(self, request, queryset):
        updated = queryset.update(status='processing')
        self.message_user(request, f"Marked {updated} orders as processing")

    def mark_completed(self, request, queryset):
        updated = queryset.update(status='completed')
        self.message_user(request, f"Marked {updated} orders as completed")

    def mark_cancelled(self, request, queryset):
        # mark payments failed if exists
        for order in queryset:
            order.status = 'cancelled'
            order.save()
            try:
                if hasattr(order, 'payment'):
                    order.payment.status = 'failed'
                    order.payment.save()
            except Exception:
                pass
        self.message_user(request, f"Cancelled {queryset.count()} orders and updated payments")


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ('order', 'amount', 'status', 'provider', 'created_at')
    readonly_fields = ('created_at',)
