from django.urls import path

from .views import (
    CartDetailAPIView,
    AddCartItemAPIView,
    UpdateCartItemAPIView,
    RemoveCartItemAPIView,
)

urlpatterns = [
    path("", CartDetailAPIView.as_view(), name="cart-detail"),
    path("items/", AddCartItemAPIView.as_view(), name="cart-add-item"),
    path(
        "items/<int:item_id>/",
        UpdateCartItemAPIView.as_view(),
        name="cart-update-item",
    ),
    path(
        "items/<int:item_id>/remove/",
        RemoveCartItemAPIView.as_view(),
        name="cart-remove-item",
    ),
]