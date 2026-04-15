"""
Pawar Jewellery - Views
All API views for the jewellery store
"""
import razorpay
from django.conf import settings
from django.contrib.auth.models import User
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import (
    MetalRate, Category, Product, Order, OrderItem, Payment,
    WishlistItem, Coupon, CouponUsage, Subscriber,
)
from .serializers import (
    MetalRateSerializer, CategorySerializer, ProductSerializer,
    OrderSerializer, PaymentSerializer, RegisterSerializer, UserSerializer,
    WishlistItemSerializer, SubscriberSerializer,
)
from .services import send_order_confirmation_email, send_order_cancellation_email


# ─────────────────────────────────────────────────────────────────────────────
# Metal Rates
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([AllowAny])
def metal_rates(request):
    """
    GET /api/metal-rates/
    Returns gold (per 10g), silver (per kg), updated_at.
    """
    rates_qs = MetalRate.objects.all()
    data = {}
    updated_at = None

    for rate in rates_qs:
        if rate.metal == 'gold':
            data['gold'] = float(rate.rate_per_gram) * 10          # per 10 grams
        elif rate.metal == 'silver':
            data['silver'] = float(rate.rate_per_gram) * 1000      # per kg
        elif rate.metal == 'platinum':
            data['platinum'] = float(rate.rate_per_gram)           # per gram
        if updated_at is None or rate.updated_at > updated_at:
            updated_at = rate.updated_at

    if updated_at:
        data['updated_at'] = updated_at.isoformat()

    return Response(data)


# ─────────────────────────────────────────────────────────────────────────────
# Categories
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([AllowAny])
def categories(request):
    cats = Category.objects.all()
    serializer = CategorySerializer(cats, many=True, context={'request': request})
    return Response(serializer.data)


# ─────────────────────────────────────────────────────────────────────────────
# Products
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([AllowAny])
def products(request):
    qs = Product.objects.filter(is_active=True)
    metal = request.query_params.get('metal_type')
    category = request.query_params.get('category')
    featured = request.query_params.get('featured')
    search = request.query_params.get('search')
    if metal:
        qs = qs.filter(metal_type=metal)
    if category:
        qs = qs.filter(category__slug=category)
    if featured == 'true':
        qs = qs.filter(is_featured=True)
    if search:
        qs = qs.filter(name__icontains=search)
    serializer = ProductSerializer(qs, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def product_detail(request, pk):
    try:
        product = Product.objects.get(pk=pk, is_active=True)
    except Product.DoesNotExist:
        return Response({'error': 'Product not found'}, status=404)
    serializer = ProductSerializer(product, context={'request': request})
    return Response(serializer.data)


# ─────────────────────────────────────────────────────────────────────────────
# Auth
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=201)
    return Response(serializer.errors, status=400)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile(request):
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


# ─────────────────────────────────────────────────────────────────────────────
# Wishlist
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def wishlist_list(request):
    """GET /api/wishlist/ — list all wishlist items for the logged-in user"""
    items = WishlistItem.objects.filter(user=request.user).select_related('product')
    serializer = WishlistItemSerializer(items, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def wishlist_add(request):
    """POST /api/wishlist/add/ — { product_id: <int> }"""
    product_id = request.data.get('product_id')
    if not product_id:
        return Response({'error': 'product_id is required'}, status=400)
    try:
        product = Product.objects.get(pk=product_id, is_active=True)
    except Product.DoesNotExist:
        return Response({'error': 'Product not found'}, status=404)

    item, created = WishlistItem.objects.get_or_create(user=request.user, product=product)
    if not created:
        return Response({'message': 'Already in wishlist'}, status=200)
    return Response(WishlistItemSerializer(item, context={'request': request}).data, status=201)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def wishlist_remove(request):
    """DELETE /api/wishlist/remove/ — { product_id: <int> }"""
    product_id = request.data.get('product_id')
    deleted, _ = WishlistItem.objects.filter(user=request.user, product_id=product_id).delete()
    if deleted:
        return Response({'message': 'Removed from wishlist'})
    return Response({'error': 'Not in wishlist'}, status=404)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def wishlist_move_to_cart(request):
    """
    POST /api/cart/add-from-wishlist/
    Body: { product_id: <int> }
    Removes from wishlist and returns the product data so the frontend can
    add it to the local cart state.
    """
    product_id = request.data.get('product_id')
    if not product_id:
        return Response({'error': 'product_id is required'}, status=400)
    try:
        product = Product.objects.get(pk=product_id, is_active=True)
    except Product.DoesNotExist:
        return Response({'error': 'Product not found'}, status=404)

    WishlistItem.objects.filter(user=request.user, product=product).delete()
    return Response({
        'message': 'Moved to cart',
        'product': ProductSerializer(product, context={'request': request}).data,
    })


# ─────────────────────────────────────────────────────────────────────────────
# Coupon
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def apply_coupon(request):
    """
    POST /api/apply-coupon/
    Body: { code: "SAVE10", order_amount: 5000 }
    Returns discount info or validation error.
    """
    code = request.data.get('code', '').strip().upper()
    order_amount = request.data.get('order_amount')

    if not code or order_amount is None:
        return Response({'error': 'code and order_amount are required'}, status=400)

    try:
        order_amount = float(order_amount)
    except (TypeError, ValueError):
        return Response({'error': 'Invalid order_amount'}, status=400)

    try:
        coupon = Coupon.objects.get(code=code)
    except Coupon.DoesNotExist:
        return Response({'error': 'Invalid coupon code'}, status=400)

    # Validate
    if not coupon.is_valid():
        return Response({'error': 'This coupon is expired or inactive'}, status=400)

    if order_amount < float(coupon.minimum_order_amount):
        return Response({
            'error': f'Minimum order amount is ₹{coupon.minimum_order_amount:,.0f}'
        }, status=400)

    if coupon.usage_limit is not None and coupon.times_used >= coupon.usage_limit:
        return Response({'error': 'Coupon usage limit reached'}, status=400)

    if coupon.single_use_per_user:
        already_used = CouponUsage.objects.filter(coupon=coupon, user=request.user).exists()
        if already_used:
            return Response({'error': 'You have already used this coupon'}, status=400)

    discount = coupon.compute_discount(order_amount)

    return Response({
        'valid': True,
        'code': coupon.code,
        'discount_type': coupon.discount_type,
        'discount_value': float(coupon.discount_value),
        'maximum_discount': float(coupon.maximum_discount) if coupon.maximum_discount else None,
        'discount_amount': discount,
        'final_amount': round(order_amount - discount, 2),
    })


# ─────────────────────────────────────────────────────────────────────────────
# Orders
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def orders(request):
    if request.method == 'GET':
        user_orders = Order.objects.filter(user=request.user).prefetch_related('items__product').order_by('-created_at')
        serializer = OrderSerializer(user_orders, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        data = request.data
        items_data = data.get('items', [])

        if not items_data:
            return Response({'error': 'No items in order'}, status=400)

        # Validate products & calculate subtotal
        total = 0
        order_items = []
        for item in items_data:
            try:
                product = Product.objects.get(pk=item['product_id'], is_active=True)
                price = product.price
                qty = item.get('quantity', 1)
                total += float(price) * qty
                order_items.append({'product': product, 'price': price, 'quantity': qty})
            except Product.DoesNotExist:
                return Response({'error': f"Product {item['product_id']} not found"}, status=400)

        # Handle coupon
        coupon_obj = None
        discount_amount = 0
        coupon_code = data.get('coupon_code', '').strip().upper()

        if coupon_code:
            try:
                coupon_obj = Coupon.objects.get(code=coupon_code)
                if coupon_obj.is_valid() and total >= float(coupon_obj.minimum_order_amount):
                    # Check usage
                    if coupon_obj.usage_limit is None or coupon_obj.times_used < coupon_obj.usage_limit:
                        if not (coupon_obj.single_use_per_user and CouponUsage.objects.filter(coupon=coupon_obj, user=request.user).exists()):
                            discount_amount = coupon_obj.compute_discount(total)
                            coupon_obj.times_used += 1
                            coupon_obj.save(update_fields=['times_used'])
                            CouponUsage.objects.get_or_create(coupon=coupon_obj, user=request.user)
                        else:
                            coupon_obj = None
                    else:
                        coupon_obj = None
                else:
                    coupon_obj = None
            except Coupon.DoesNotExist:
                coupon_obj = None

        final_total = total - discount_amount

        order = Order.objects.create(
            user=request.user,
            total_amount=round(final_total, 2),
            discount_amount=round(discount_amount, 2),
            coupon=coupon_obj,
            shipping_address=data.get('shipping_address', ''),
            # Structured address fields
            shipping_name=data.get('shipping_name', request.user.get_full_name() or request.user.username),
            shipping_email=data.get('shipping_email', request.user.email),
            shipping_phone=data.get('shipping_phone', ''),
            shipping_address_line1=data.get('shipping_address_line1', ''),
            shipping_address_line2=data.get('shipping_address_line2', ''),
            shipping_city=data.get('shipping_city', ''),
            shipping_state=data.get('shipping_state', ''),
            shipping_pincode=data.get('shipping_pincode', ''),
            shipping_country=data.get('shipping_country', 'India'),
        )

        for item in order_items:
            OrderItem.objects.create(
                order=order,
                product=item['product'],
                quantity=item['quantity'],
                price=item['price'],
            )

        # Send order confirmation email asynchronously would be ideal,
        # but for now, we'll send it synchronously
        try:
            send_order_confirmation_email(order)
        except Exception as e:
            # Email sending failure shouldn't block order creation
            print(f"Email sending failed: {str(e)}")

        return Response(OrderSerializer(order).data, status=201)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_detail(request, pk):
    """GET /api/orders/<pk>/ — single order detail"""
    try:
        order = Order.objects.prefetch_related('items__product').get(pk=pk, user=request.user)
    except Order.DoesNotExist:
        return Response({'error': 'Order not found'}, status=404)
    return Response(OrderSerializer(order).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cancel_order(request, pk):
    """POST /api/orders/<pk>/cancel/ — cancel if not yet shipped"""
    try:
        order = Order.objects.get(pk=pk, user=request.user)
    except Order.DoesNotExist:
        return Response({'error': 'Order not found'}, status=404)

    if not order.can_cancel:
        return Response(
            {'error': f'Order cannot be cancelled. Current status: {order.get_status_display()}'},
            status=400
        )

    order.status = 'cancelled'
    order.save(update_fields=['status', 'updated_at'])
    
    # Send cancellation email
    try:
        send_order_cancellation_email(order)
    except Exception as e:
        print(f"Email sending failed: {str(e)}")
    
    return Response({'message': 'Order cancelled successfully', 'status': 'cancelled'})


# ─────────────────────────────────────────────────────────────────────────────
# Razorpay Payment
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_razorpay_order(request):
    order_id = request.data.get('order_id')
    try:
        order = Order.objects.get(pk=order_id, user=request.user)
    except Order.DoesNotExist:
        return Response({'error': 'Order not found'}, status=404)

    amount_paise = int(float(order.total_amount) * 100)

    try:
        client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
        rz_order = client.order.create({
            'amount': amount_paise,
            'currency': 'INR',
            'receipt': f'order_{order.id}',
        })

        payment, _ = Payment.objects.get_or_create(
            order=order,
            defaults={
                'user': request.user,
                'razorpay_order_id': rz_order['id'],
                'amount': order.total_amount,
            }
        )
        if not payment.razorpay_order_id:
            payment.razorpay_order_id = rz_order['id']
            payment.save()

        return Response({
            'razorpay_order_id': rz_order['id'],
            'amount': amount_paise,
            'currency': 'INR',
            'key': settings.RAZORPAY_KEY_ID,
        })

    except Exception as e:
        return Response({'error': str(e)}, status=500)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def verify_payment(request):
    razorpay_payment_id = request.data.get('razorpay_payment_id')
    razorpay_order_id = request.data.get('razorpay_order_id')

    try:
        payment = Payment.objects.get(razorpay_order_id=razorpay_order_id, user=request.user)
        payment.razorpay_payment_id = razorpay_payment_id
        payment.status = 'paid'
        payment.save()

        payment.order.status = 'confirmed'
        payment.order.save(update_fields=['status', 'updated_at'])

        # Send confirmation email
        try:
            send_order_confirmation_email(payment.order)
        except Exception as e:
            print(f"Email sending failed: {str(e)}")

        return Response({'message': 'Payment successful', 'status': 'paid'})
    except Payment.DoesNotExist:
        return Response({'error': 'Payment not found'}, status=404)


# ─────────────────────────────────────────────────────────────────────────────
# Newsletter Subscribe
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([AllowAny])
def subscribe(request):
    """POST /api/subscribe/ — { email: "..." }"""
    serializer = SubscriberSerializer(data=request.data)
    if serializer.is_valid():
        email = serializer.validated_data['email']
        _, created = Subscriber.objects.get_or_create(email=email)
        if created:
            return Response({'message': 'Subscribed successfully!'}, status=201)
        return Response({'message': 'You are already subscribed.'}, status=200)
    return Response(serializer.errors, status=400)
