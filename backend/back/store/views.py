"""
Pawar Jewellery - Views
All API views for the jewellery store
"""
import razorpay
from django.conf import settings
from django.contrib.auth.models import User
from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import MetalRate, Category, Product, Order, OrderItem, Payment
from .serializers import (
    MetalRateSerializer, CategorySerializer, ProductSerializer,
    OrderSerializer, PaymentSerializer, RegisterSerializer, UserSerializer
)


# --- Metal Rates ---

@api_view(['GET'])
@permission_classes([AllowAny])
def metal_rates(request):
    """Get all metal rates (Gold, Silver, Platinum)"""
    rates = MetalRate.objects.all()
    serializer = MetalRateSerializer(rates, many=True)
    return Response(serializer.data)


# --- Categories ---

@api_view(['GET'])
@permission_classes([AllowAny])
def categories(request):
    """Get all product categories"""
    cats = Category.objects.all()
    serializer = CategorySerializer(cats, many=True, context={'request': request})
    return Response(serializer.data)


# --- Products ---

@api_view(['GET'])
@permission_classes([AllowAny])
def products(request):
    """
    Get all products.
    Filter by: ?metal_type=gold  or  ?category=1  or  ?featured=true
    """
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
    """Get a single product by ID"""
    try:
        product = Product.objects.get(pk=pk, is_active=True)
    except Product.DoesNotExist:
        return Response({'error': 'Product not found'}, status=404)

    serializer = ProductSerializer(product, context={'request': request})
    return Response(serializer.data)


# --- Auth ---

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """Register a new user"""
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
    """Get current user profile"""
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


# --- Orders ---

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def orders(request):
    """List user's orders or create a new order"""
    if request.method == 'GET':
        user_orders = Order.objects.filter(user=request.user).order_by('-created_at')
        serializer = OrderSerializer(user_orders, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        data = request.data
        items_data = data.get('items', [])

        if not items_data:
            return Response({'error': 'No items in order'}, status=400)

        # Calculate total
        total = 0
        order_items = []
        for item in items_data:
            try:
                product = Product.objects.get(pk=item['product_id'])
                price = product.price
                qty = item.get('quantity', 1)
                total += float(price) * qty
                order_items.append({'product': product, 'price': price, 'quantity': qty})
            except Product.DoesNotExist:
                return Response({'error': f"Product {item['product_id']} not found"}, status=400)

        # Create order
        order = Order.objects.create(
            user=request.user,
            total_amount=total,
            shipping_address=data.get('shipping_address', ''),
        )

        for item in order_items:
            OrderItem.objects.create(
                order=order,
                product=item['product'],
                quantity=item['quantity'],
                price=item['price'],
            )

        return Response(OrderSerializer(order).data, status=201)


# --- Razorpay Payment ---

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_razorpay_order(request):
    """Create Razorpay order for payment"""
    order_id = request.data.get('order_id')

    try:
        order = Order.objects.get(pk=order_id, user=request.user)
    except Order.DoesNotExist:
        return Response({'error': 'Order not found'}, status=404)

    # Amount in paise (1 INR = 100 paise)
    amount_paise = int(float(order.total_amount) * 100)

    try:
        client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
        rz_order = client.order.create({
            'amount': amount_paise,
            'currency': 'INR',
            'receipt': f'order_{order.id}',
        })

        # Save payment record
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
    """Mark payment as successful after Razorpay callback"""
    razorpay_payment_id = request.data.get('razorpay_payment_id')
    razorpay_order_id = request.data.get('razorpay_order_id')

    try:
        payment = Payment.objects.get(razorpay_order_id=razorpay_order_id, user=request.user)
        payment.razorpay_payment_id = razorpay_payment_id
        payment.status = 'paid'
        payment.save()

        # Update order status
        payment.order.status = 'confirmed'
        payment.order.save()

        return Response({'message': 'Payment successful', 'status': 'paid'})
    except Payment.DoesNotExist:
        return Response({'error': 'Payment not found'}, status=404)
