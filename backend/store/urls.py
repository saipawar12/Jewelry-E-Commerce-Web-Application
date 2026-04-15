"""
Pawar Jewellery - Store URL patterns
"""
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

urlpatterns = [
    # Metal Rates
    path('rates/', views.metal_rates, name='metal-rates'),
    path('metal-rates/', views.metal_rates, name='metal-rates-alt'),   # alias for spec

    # Categories
    path('categories/', views.categories, name='categories'),

    # Products
    path('products/', views.products, name='products'),
    path('products/<int:pk>/', views.product_detail, name='product-detail'),

    # Auth
    path('auth/register/', views.register, name='register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('auth/profile/', views.profile, name='profile'),

    # Wishlist
    path('wishlist/', views.wishlist_list, name='wishlist-list'),
    path('wishlist/add/', views.wishlist_add, name='wishlist-add'),
    path('wishlist/remove/', views.wishlist_remove, name='wishlist-remove'),
    path('cart/add-from-wishlist/', views.wishlist_move_to_cart, name='wishlist-to-cart'),

    # Coupon
    path('apply-coupon/', views.apply_coupon, name='apply-coupon'),

    # Orders
    path('orders/', views.orders, name='orders'),
    path('orders/<int:pk>/', views.order_detail, name='order-detail'),
    path('orders/<int:pk>/cancel/', views.cancel_order, name='cancel-order'),

    # Payment
    path('payment/create/', views.create_razorpay_order, name='create-payment'),
    path('payment/verify/', views.verify_payment, name='verify-payment'),

    # Newsletter
    path('subscribe/', views.subscribe, name='subscribe'),
]
