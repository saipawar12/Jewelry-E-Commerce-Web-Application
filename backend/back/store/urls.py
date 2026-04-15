"""
Pawar Jewellery - Store URL patterns
"""
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

urlpatterns = [
    # Metal Rates
    path('rates/', views.metal_rates, name='metal-rates'),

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

    # Orders
    path('orders/', views.orders, name='orders'),

    # Payment
    path('payment/create/', views.create_razorpay_order, name='create-payment'),
    path('payment/verify/', views.verify_payment, name='verify-payment'),
]
