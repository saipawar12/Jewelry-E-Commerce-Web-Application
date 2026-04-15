# Generated migration - Add new Order and OrderItem fields

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('store', '0002_coupon_subscriber_order_discount_amount_order_coupon_and_more'),
    ]

    operations = [
        # Order model updates
        migrations.AddField(
            model_name='order',
            name='tax_amount',
            field=models.DecimalField(decimal_places=2, default=0, max_digits=12, help_text='GST/Tax amount'),
        ),
        migrations.AddField(
            model_name='order',
            name='shipping_cost',
            field=models.DecimalField(decimal_places=2, default=0, max_digits=12),
        ),
        migrations.AddField(
            model_name='order',
            name='payment_method',
            field=models.CharField(
                choices=[
                    ('credit_card', 'Credit Card'),
                    ('debit_card', 'Debit Card'),
                    ('net_banking', 'Net Banking'),
                    ('upi', 'UPI'),
                    ('wallet', 'Wallet'),
                    ('cod', 'Cash on Delivery'),
                ],
                default='credit_card',
                max_length=20,
            ),
        ),
        migrations.AddField(
            model_name='order',
            name='gst_number',
            field=models.CharField(blank=True, default='27XXXXXX0613D1Z0', max_length=50),
        ),
        migrations.AddField(
            model_name='order',
            name='business_name',
            field=models.CharField(blank=True, default='Pawar Jewellery', max_length=200),
        ),
        migrations.AlterField(
            model_name='order',
            name='shipping_address',
            field=models.TextField(blank=True),
        ),
        
        # OrderItem model updates
        migrations.AddField(
            model_name='orderitem',
            name='product_variant',
            field=models.CharField(blank=True, help_text='Size, color, or other variant info', max_length=100),
        ),
        migrations.AddField(
            model_name='orderitem',
            name='seller_name',
            field=models.CharField(blank=True, default='Pawar Jewellery', max_length=200),
        ),
    ]
