from django.urls import path

from .views import (
    WishlistListCreateView,
    WishlistItemDeleteView,
)

urlpatterns = [
    path("", WishlistListCreateView.as_view(), name="wishlist-list-create"),
    path(
        "<int:pk>/",
        WishlistItemDeleteView.as_view(),
        name="wishlist-delete",
    ),
]