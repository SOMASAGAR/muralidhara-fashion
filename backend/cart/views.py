from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Cart, CartItem
from .serializers import (
    CartSerializer,
    CartItemSerializer,
    AddCartItemSerializer,
    UpdateCartItemSerializer,
)

from catalog.models import ProductVariant


def get_cart_queryset():
    return Cart.objects.prefetch_related(
        "items__product_variant__product__images",
        "items__product_variant__images",
        "items__product_variant__size",
        "items__product_variant__colour",
    )


def is_variant_available(variant):
    product = variant.product

    return all([
        variant.is_active,
        product.is_active,
        product.category.is_active,
        product.category.department.is_active,
        variant.size.is_active,
        variant.colour.is_active,
    ])


class CartDetailAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        cart = get_cart_queryset().get(pk=cart.pk)

        serializer = CartSerializer(
            cart,
            context={"request": request}
        )

        return Response(serializer.data)


class AddCartItemAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = AddCartItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        variant_id = serializer.validated_data["variant_id"]
        quantity = serializer.validated_data["quantity"]

        with transaction.atomic():

            cart, created = Cart.objects.get_or_create(
                user=request.user
            )

            cart = Cart.objects.select_for_update().get(
                pk=cart.pk
            )

            variant = get_object_or_404(
                ProductVariant.objects.select_for_update().select_related(
                    "product",
                    "product__category",
                    "product__category__department",
                    "size",
                    "colour",
                ),
                pk=variant_id,
            )

            if not is_variant_available(variant):
                return Response(
                    {
                        "detail": (
                            "This product or selected variant "
                            "is currently unavailable."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if variant.stock_quantity < 1:
                return Response(
                    {
                        "detail": "This product variant is out of stock."
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            cart_item = CartItem.objects.filter(
                cart=cart,
                product_variant=variant,
            ).first()

            new_quantity = quantity

            if cart_item:
                new_quantity += cart_item.quantity

            if new_quantity > variant.stock_quantity:
                return Response(
                    {
                        "detail": (
                            f"Only {variant.stock_quantity} units "
                            "are currently available."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if cart_item:
                cart_item.quantity = new_quantity
                cart_item.save(
                    update_fields=["quantity", "updated_at"]
                )
            else:
                CartItem.objects.create(
                    cart=cart,
                    product_variant=variant,
                    quantity=quantity,
                )

        cart = get_cart_queryset().get(pk=cart.pk)

        return Response(
            CartSerializer(
                cart,
                context={"request": request}
            ).data,
            status=status.HTTP_200_OK,
        )


class UpdateCartItemAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, item_id):
        serializer = UpdateCartItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        quantity = serializer.validated_data["quantity"]

        with transaction.atomic():

            cart_item = get_object_or_404(
                CartItem.objects.select_for_update().select_related(
                    "cart",
                    "product_variant",
                    "product_variant__product",
                    "product_variant__product__category",
                    "product_variant__product__category__department",
                    "product_variant__size",
                    "product_variant__colour",
                ),
                pk=item_id,
                cart__user=request.user,
            )

            variant = ProductVariant.objects.select_for_update().get(
                pk=cart_item.product_variant_id
            )

            if not is_variant_available(variant):
                return Response(
                    {
                        "detail": (
                            "This product or selected variant "
                            "is currently unavailable."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if quantity > variant.stock_quantity:
                return Response(
                    {
                        "detail": (
                            f"Only {variant.stock_quantity} units "
                            "are currently available."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            cart_item.quantity = quantity
            cart_item.save(
                update_fields=["quantity", "updated_at"]
            )

        cart_item = (
            CartItem.objects
            .select_related(
                "product_variant__product",
                "product_variant__size",
                "product_variant__colour",
            )
            .prefetch_related(
                "product_variant__images",
                "product_variant__product__images",
            )
            .get(pk=item_id)
        )

        return Response(
            CartItemSerializer(
                cart_item,
                context={"request": request}
            ).data,
            status=status.HTTP_200_OK,
        )


class RemoveCartItemAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, item_id):

        with transaction.atomic():

            cart_item = get_object_or_404(
                CartItem.objects.select_for_update(),
                pk=item_id,
                cart__user=request.user,
            )

            cart_item.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )