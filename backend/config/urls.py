"""
URL configuration for Muralidhara Fashion.
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static


urlpatterns = [
    # Django Admin
    path('admin/', admin.site.urls),

    # Custom Authentication APIs
    path('api/auth/', include('accounts.urls')),

    # Catalog APIs
    path('api/catalog/', include('catalog.urls')),

    # Cart APIs
    path('api/cart/', include('cart.urls')),

    # Wishlist APIs
    path('api/wishlist/', include('wishlist.urls')),

    # Orders APIs
    path('api/orders/', include('orders.urls')),

    # Contact APIs
    path('api/contact/', include('contact.urls')),
]


# Serve uploaded media files during development only
if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )