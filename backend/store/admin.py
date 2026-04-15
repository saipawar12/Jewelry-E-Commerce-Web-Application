"""
Pawar Jewellery - Admin
"""
from django.contrib import admin
from .models import (
    MetalRate, Category, Product, Order, OrderItem, Payment,
    WishlistItem, Coupon, CouponUsage, Subscriber,
)


@admin.register(MetalRate)
class MetalRateAdmin(admin.ModelAdmin):
    list_display = ['metal', 'rate_per_gram', 'updated_at']


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug']
    prepopulated_fields = {}  # Avoid conflict; use save override if needed


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'metal_type', 'price', 'stock', 'is_active', 'is_featured']
    list_filter = ['metal_type', 'is_active', 'is_featured']
    search_fields = ['name']


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ['product', 'quantity', 'price']


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'total_amount', 'discount_amount', 'status', 'created_at']
    list_filter = ['status']
    readonly_fields = ['created_at', 'updated_at']
    inlines = [OrderItemInline]


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'order', 'amount', 'status', 'created_at']
    list_filter = ['status']


@admin.register(WishlistItem)
class WishlistItemAdmin(admin.ModelAdmin):
    list_display = ['user', 'product', 'added_at']
    list_filter = ['user']


class CouponUsageInline(admin.TabularInline):
    model = CouponUsage
    extra = 0
    readonly_fields = ['user', 'used_at']


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = ['code', 'discount_type', 'discount_value', 'is_active', 'valid_from', 'valid_to', 'times_used', 'usage_limit']
    list_filter = ['is_active', 'discount_type']
    search_fields = ['code']
    inlines = [CouponUsageInline]


@admin.register(Subscriber)
class SubscriberAdmin(admin.ModelAdmin):
    list_display = ['email', 'subscribed_at', 'is_active']
    list_filter = ['is_active']
    search_fields = ['email']
