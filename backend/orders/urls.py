from django.urls import path

from .views import (
    CheckoutAPIView,
    AdminOrderListAPIView,
    AdminOrderDetailAPIView,
    AdminOrderStatusUpdateAPIView,
    AdminOrderPaymentUpdateAPIView,
    AdminOrderCancelAPIView,
)


app_name = "orders"

urlpatterns = [
    # Customer checkout
    path(
        "checkout/",
        CheckoutAPIView.as_view(),
        name="checkout",
    ),

    # Admin order management
    path(
        "",
        AdminOrderListAPIView.as_view(),
        name="admin-order-list",
    ),
    path(
        "<int:pk>/",
        AdminOrderDetailAPIView.as_view(),
        name="admin-order-detail",
    ),
    path(
        "<int:pk>/status/",
        AdminOrderStatusUpdateAPIView.as_view(),
        name="admin-order-status-update",
    ),
    path(
        "<int:pk>/payment/",
        AdminOrderPaymentUpdateAPIView.as_view(),
        name="admin-order-payment-update",
    ),
    path(
        "<int:pk>/cancel/",
        AdminOrderCancelAPIView.as_view(),
        name="admin-order-cancel",
    ),
]