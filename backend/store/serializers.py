"""
Pawar Jewellery - Serializers
Convert Django models to JSON for API responses
"""
from django.contrib.auth.models import User
from rest_framework import serializers
from .models import (
    MetalRate, Category, Product, Order, OrderItem, Payment,
    WishlistItem, Coupon, Subscriber,
)


class MetalRateSerializer(serializers.ModelSerializer):
    class Meta:
        model = MetalRate
        fields = ['metal', 'rate_per_gram', 'updated_at']


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'image']


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'description', 'price', 'weight',
            'metal_type', 'category', 'category_name',
            'image', 'stock', 'is_featured'
        ]


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_image = serializers.ImageField(source='product.image', read_only=True)

    class Meta:
        model = OrderItem
        fields = [
            'id', 'product', 'product_name', 'product_image', 
            'quantity', 'price', 'product_variant', 'seller_name'
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    coupon_code = serializers.CharField(source='coupon.code', read_only=True, default=None)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    payment_method_display = serializers.CharField(source='get_payment_method_display', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    user_name = serializers.SerializerMethodField()
    
    class Meta:
        model = Order
        fields = [
            'id', 'user_email', 'user_name',
            'total_amount', 'discount_amount', 'tax_amount', 'shipping_cost',
            'coupon_code',
            'status', 'status_display', 'payment_method', 'payment_method_display',
            'gst_number', 'business_name',
            'shipping_address', 'shipping_name', 'shipping_email', 'shipping_phone',
            'shipping_address_line1', 'shipping_address_line2',
            'shipping_city', 'shipping_state', 'shipping_pincode', 'shipping_country',
            'items', 'created_at', 'updated_at', 'can_cancel',
        ]
    
    def get_user_name(self, obj):
        """Return full name or username"""
        if obj.user.first_name and obj.user.last_name:
            return f"{obj.user.first_name} {obj.user.last_name}"
        return obj.user.first_name or obj.user.username


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ['id', 'razorpay_order_id', 'razorpay_payment_id', 'amount', 'status']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'password']

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']


# ─── Wishlist ──────────────────────────────────────────────────────────────────

class WishlistItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)

    class Meta:
        model = WishlistItem
        fields = ['id', 'product', 'added_at']


# ─── Coupon ────────────────────────────────────────────────────────────────────

class ApplyCouponSerializer(serializers.Serializer):
    code = serializers.CharField()
    order_amount = serializers.DecimalField(max_digits=12, decimal_places=2)


class CouponResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = ['code', 'discount_type', 'discount_value', 'maximum_discount']


# ─── Newsletter ────────────────────────────────────────────────────────────────

class SubscriberSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subscriber
        fields = ['email']
