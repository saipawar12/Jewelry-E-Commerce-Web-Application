"""
Pawar Jewellery - Admin Configuration
"""
from django.contrib import admin
from .models import MetalRate, Category, Product, Order, OrderItem, Payment


@admin.register(MetalRate)
class MetalRateAdmin(admin.ModelAdmin):
    list_display = ['metal', 'rate_per_gram', 'updated_at']
    list_editable = ['rate_per_gram']


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug']
    prepopulated_fields = {'slug': ('name',)}


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ['product', 'quantity', 'price']


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'price', 'weight', 'metal_type', 'category', 'stock', 'is_active', 'is_featured']
    list_filter = ['metal_type', 'category', 'is_active', 'is_featured']
    list_editable = ['price', 'stock', 'is_active', 'is_featured']
    search_fields = ['name', 'description']


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'total_amount', 'status', 'created_at']
    list_filter = ['status']
    list_editable = ['status']
    inlines = [OrderItemInline]


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ['order', 'user', 'amount', 'status', 'razorpay_order_id', 'razorpay_payment_id']
    list_filter = ['status']
    list_editable = ['status']
