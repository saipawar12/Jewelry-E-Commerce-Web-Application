"""
Pawar Jewellery - Main URL Configuration
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

admin.site.site_header = "Pawar Jewellery Admin"
admin.site.site_title = "Pawar Jewellery"
admin.site.index_title = "Welcome to Pawar Jewellery Admin Panel"

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('store.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
