"""
Seed command - creates sample data for Pawar Jewellery
Run: python manage.py seed_data
"""
from django.core.management.base import BaseCommand
from store.models import MetalRate, Category, Product


class Command(BaseCommand):
    help = 'Seed database with sample data'

    def handle(self, *args, **kwargs):
        # Metal Rates
        MetalRate.objects.update_or_create(metal='gold', defaults={'rate_per_gram': 6850.00})
        MetalRate.objects.update_or_create(metal='silver', defaults={'rate_per_gram': 85.50})
        MetalRate.objects.update_or_create(metal='platinum', defaults={'rate_per_gram': 3200.00})
        self.stdout.write(self.style.SUCCESS('✓ Metal rates created'))

        # Categories
        cats = [
            {'name': 'Necklace', 'slug': 'necklace', 'description': 'Elegant necklaces for every occasion'},
            {'name': 'Rings', 'slug': 'rings', 'description': 'Beautiful rings for weddings and everyday wear'},
            {'name': 'Bangles', 'slug': 'bangles', 'description': 'Traditional and modern bangles'},
            {'name': 'Earrings', 'slug': 'earrings', 'description': 'Stunning earrings for every style'},
            {'name': 'Bracelets', 'slug': 'bracelets', 'description': 'Exquisite bracelets'},
            {'name': 'Pendants', 'slug': 'pendants', 'description': 'Delicate pendants'},
        ]
        for cat in cats:
            Category.objects.get_or_create(slug=cat['slug'], defaults=cat)
        self.stdout.write(self.style.SUCCESS('✓ Categories created'))

        self.stdout.write(self.style.SUCCESS('\n✅ Sample data seeded successfully!'))
        self.stdout.write('Note: Add product images via Django Admin to create products.')
