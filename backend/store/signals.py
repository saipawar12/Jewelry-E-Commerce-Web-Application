"""
Pawar Jewellery - Signals
Post-save hooks for order confirmation emails etc.
"""
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Order
from .services import send_order_confirmation_email


@receiver(post_save, sender=Order)
def order_post_save(sender, instance, created, **kwargs):
    """Send confirmation email when a new order is created."""
    if created:
        send_order_confirmation_email(instance)
