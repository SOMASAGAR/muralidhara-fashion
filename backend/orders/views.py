from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Order

from .serializers import (
    CheckoutSerializer,
    OrderListSerializer,
    OrderDetailSerializer,
    CustomerOrderDetailSerializer,
    OrderStatusUpdateSerializer,
    OrderPaymentUpdateSerializer,
    OrderCancellationSerializer,
)

from .services import (
    create_order_from_cart,
    update_order_status,
    mark_order_as_paid,
    cancel_order,
)


# ============================================================
# 1. CUSTOMER CHECKOUT
# ============================================================

class CheckoutAPIView(APIView):
    """
    Allows authenticated customers to place orders.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        order = create_order_from_cart(
            user=request.user,
            checkout_data=serializer.validated_data,
        )

        return Response(
            {
                "message": "Your order has been placed successfully.",
                "order": {
                    "order_number": order.order_number,
                    "payment_method": order.payment_method,
                    "payment_status": order.payment_status,
                    "order_status": order.order_status,
                    "subtotal": str(order.subtotal),
                    "shipping_fee": str(order.shipping_fee),
                    "total_amount": str(order.total_amount),
                    "created_at": order.created_at,
                },
            },
            status=status.HTTP_201_CREATED,
        )


# ============================================================
# 2. CUSTOMER ORDER HISTORY
# ============================================================

class CustomerOrderListAPIView(APIView):
    """
    Allows customers to view only their own order history.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):

        orders = (
            Order.objects
            .filter(user=request.user)
            .select_related("user")
            .prefetch_related("items")
            .order_by("-created_at")
        )

        serializer = OrderListSerializer(
            orders,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


# ============================================================
# 3. CUSTOMER ORDER DETAIL
# ============================================================

class CustomerOrderDetailAPIView(APIView):
    """
    Allows customers to view an individual order
    only when it belongs to their account.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request, pk):

        order = get_object_or_404(
            Order.objects
            .filter(user=request.user)
            .prefetch_related("items"),
            pk=pk,
        )

        serializer = CustomerOrderDetailSerializer(order)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


# ============================================================
# 4. ADMIN ORDER LIST
# ============================================================

class AdminOrderListAPIView(APIView):
    """
    Allows staff members to view all customer orders.
    """

    permission_classes = [IsAdminUser]

    def get(self, request):

        orders = (
            Order.objects
            .select_related("user")
            .prefetch_related("items")
            .order_by("-created_at")
        )

        serializer = OrderListSerializer(orders, many=True)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


# ============================================================
# 5. ADMIN ORDER DETAIL
# ============================================================

class AdminOrderDetailAPIView(APIView):
    """
    Allows staff members to view an individual order.
    """

    permission_classes = [IsAdminUser]

    def get(self, request, pk):

        order = get_object_or_404(
            Order.objects
            .select_related("user")
            .prefetch_related("items"),
            pk=pk,
        )

        serializer = OrderDetailSerializer(order)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


# ============================================================
# 6. ADMIN ORDER STATUS UPDATE
# ============================================================

class AdminOrderStatusUpdateAPIView(APIView):
    """
    Allows staff members to update an order's fulfilment status.
    """

    permission_classes = [IsAdminUser]

    def patch(self, request, pk):

        serializer = OrderStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        order = update_order_status(
            order_id=pk,
            new_status=serializer.validated_data["order_status"],
        )

        return Response(
            {
                "message": "Order status updated successfully.",
                "order": OrderDetailSerializer(order).data,
            },
            status=status.HTTP_200_OK,
        )


# ============================================================
# 7. ADMIN ORDER PAYMENT UPDATE
# ============================================================

class AdminOrderPaymentUpdateAPIView(APIView):
    """
    Allows staff members to mark eligible COD orders as paid.
    """

    permission_classes = [IsAdminUser]

    def patch(self, request, pk):

        serializer = OrderPaymentUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        order = mark_order_as_paid(order_id=pk)

        return Response(
            {
                "message": "Payment status updated successfully.",
                "order": OrderDetailSerializer(order).data,
            },
            status=status.HTTP_200_OK,
        )


# ============================================================
# 8. ADMIN ORDER CANCELLATION
# ============================================================

class AdminOrderCancelAPIView(APIView):
    """
    Allows staff members to cancel eligible orders.

    Inventory restoration is handled by the cancellation service.
    """

    permission_classes = [IsAdminUser]

    def post(self, request, pk):

        serializer = OrderCancellationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        order = cancel_order(
            order_id=pk,
            cancellation_reason=serializer.validated_data.get(
                "cancellation_reason", ""
            ),
        )

        return Response(
            {
                "message": "Order cancelled successfully.",
                "order": OrderDetailSerializer(order).data,
            },
            status=status.HTTP_200_OK,
        )