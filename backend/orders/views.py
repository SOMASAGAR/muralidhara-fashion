from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import CheckoutSerializer
from .services import create_order_from_cart


class CheckoutAPIView(APIView):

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