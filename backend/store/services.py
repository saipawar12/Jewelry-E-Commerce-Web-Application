"""
Pawar Jewellery - Email Service
All transactional email helpers
"""
from django.core.mail import EmailMultiAlternatives
from django.conf import settings
from django.template.loader import render_to_string
from django.utils.html import strip_tags
from django.utils.dateformat import format as date_format
from django.utils import timezone
import logging

logger = logging.getLogger(__name__)


def send_order_confirmation_email(order):
    """
    Send premium HTML order confirmation email to the customer.
    Called when order is created or payment is verified.
    """
    try:
        user = order.user
        recipient = user.email
        
        if not recipient:
            logger.warning(f"No email found for user {user.id}")
            return False
        
        # Prepare email context
        subtotal = float(order.total_amount) + float(order.discount_amount)
        discount_amount = float(order.discount_amount)
        
        items_data = []
        for item in order.items.select_related('product').all():
            product_image = ""
            if item.product.image:
                product_image = f"{settings.SITE_URL}/{str(item.product.image)}"
            
            items_data.append({
                'product_name': item.product.name,
                'product_image': product_image,
                'quantity': item.quantity,
                'price': f"{float(item.price):.2f}",
                'total': f"{float(item.price) * item.quantity:.2f}",
            })
        
        # Get user full name
        user_name = f"{user.first_name} {user.last_name}".strip() or user.username
        
        context = {
            'order_id': order.id,
            'user_name': user_name,
            'order_date': date_format(order.created_at, 'd M Y, H:i A'),
            'items': items_data,
            'subtotal': f"{subtotal:.2f}",
            'discount_amount': f"{discount_amount:.2f}",
            'total_amount': f"{float(order.total_amount):.2f}",
            'coupon_code': order.coupon.code if order.coupon else None,
            'shipping_name': order.shipping_name,
            'shipping_address_line1': order.shipping_address_line1,
            'shipping_address_line2': order.shipping_address_line2,
            'shipping_city': order.shipping_city,
            'shipping_state': order.shipping_state,
            'shipping_pincode': order.shipping_pincode,
            'shipping_country': order.shipping_country,
            'shipping_phone': order.shipping_phone,
            'tracking_url': f"{settings.SITE_URL}/orders/{order.id}/",
        }
        
        # Render HTML content from template
        html_message = render_to_string('emails/order_confirmation.html', context)
        text_message = f"""
Order Confirmation - Pawar Jewellery

Hello {user_name},

Your order #{order.id} has been successfully placed!

Order Date: {context['order_date']}

Items:
{chr(10).join(f"• {item['product_name']} x{item['quantity']} - ₹{item['total']}" for item in items_data)}

Total Amount: ₹{context['total_amount']}
{f"Discount: -₹{discount_amount:.2f}" if discount_amount > 0 else ""}

Shipping Address:
{order.shipping_name}
{order.shipping_address_line1}
{order.shipping_address_line2 if order.shipping_address_line2 else ""}
{order.shipping_city}, {order.shipping_state} {order.shipping_pincode}
{order.shipping_phone}

Thank you for shopping with us!
Pawar Jewellery Team
        """
        
        # Send email
        subject = f"✨ Order Confirmation - Order #{order.id} | Pawar Jewellery"
        
        email = EmailMultiAlternatives(
            subject=subject,
            body=text_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[recipient]
        )
        email.attach_alternative(html_message, "text/html")
        email.send(fail_silently=False)
        
        logger.info(f"Order confirmation email sent to {recipient} for order #{order.id}")
        return True
        
    except Exception as e:
        logger.error(f"Error sending order confirmation email: {str(e)}")
        return False


def send_order_cancellation_email(order):
    """
    Send order cancellation email to the customer.
    Called when order is cancelled.
    """
    try:
        user = order.user
        recipient = user.email
        
        if not recipient:
            logger.warning(f"No email found for user {user.id}")
            return False
        
        # Get user full name
        user_name = f"{user.first_name} {user.last_name}".strip() or user.username
        
        # Prepare email context
        items_data = []
        for item in order.items.select_related('product').all():
            items_data.append({
                'product_name': item.product.name,
                'quantity': item.quantity,
                'price': f"{float(item.price):.2f}",
            })
        
        context = {
            'order_id': order.id,
            'user_name': user_name,
            'order_date': date_format(order.created_at, 'd M Y, H:i A'),
            'cancelled_date': date_format(order.updated_at, 'd M Y, H:i A'),
            'items': items_data,
            'total_amount': f"{float(order.total_amount):.2f}",
        }
        
        # Send cancellation email
        subject = f"⚠️ Order Cancellation Confirmed - Order #{order.id}"
        
        text_message = f"""
Order Cancellation Confirmation

Hello {user_name},

Your order #{order.id} has been successfully cancelled.

Order Details:
- Order Number: #{order.id}
- Original Order Date: {context['order_date']}
- Cancellation Date: {context['cancelled_date']}
- Items Cancelled: {len(items_data)} items
- Refund Amount: ₹{context['total_amount']}

Items Cancelled:
{chr(10).join(f"• {item['product_name']} x{item['quantity']}" for item in items_data)}

What happens next?
- Your refund will be processed to your original payment method within 5-7 business days
- You will receive a refund confirmation email once the process is complete
- Please check your bank account or payment wallet for the refunded amount

If you have any questions or need further assistance, please contact our support team:
📧 Email: support@pawarjewellery.com
📱 Phone: +91 9876543210
⏰ Hours: Mon-Sun, 10 AM - 6 PM IST

We would love to see you again. Feel free to browse our collection and place a new order anytime.

Thank you for your understanding.

Warm regards,
Pawar Jewellery Team
        """
        
        email = EmailMultiAlternatives(
            subject=subject,
            body=text_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[recipient]
        )
        
        email.send(fail_silently=False)
        
        logger.info(f"Order cancellation email sent to {recipient} for order #{order.id}")
        return True
        
    except Exception as e:
        logger.error(f"Error sending order cancellation email: {str(e)}")
        return False
