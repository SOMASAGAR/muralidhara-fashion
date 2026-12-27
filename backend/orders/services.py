from decimal import Decimal

from django.db import transaction
from rest_framework.exceptions import ValidationError

from cart.models import Cart, CartItem
from catalog.models import ProductVariant

from .models import Order, OrderItem


@transaction.atomic
def create_order_from_cart(*, user, checkout_data):

    # 1. Lock the customer's cart.
    try:
        cart = Cart.objects.select_for_update().get(user=user)
    except Cart.DoesNotExist:
        raise ValidationError({
            "cart": "Your shopping cart does not exist."
        })

    # 2. Lock cart items.
    cart_items = list(
        CartItem.objects.select_for_update()
        .filter(cart=cart)
        .order_by("product_variant_id")
    )

    if not cart_items:
        raise ValidationError({
            "cart": "Your shopping cart is empty."
        })

    # 3. Lock product variants in a consistent order.
    variant_ids = [
        item.product_variant_id for item in cart_items
    ]

    variants = {
        variant.pk: variant
        for variant in (
            ProductVariant.objects.select_for_update()
            .filter(pk__in=variant_ids)
            .select_related(
                "product",
                "product__category",
                "product__category__department",
                "size",
                "colour",
            )
            .order_by("pk")
        )
    }

    subtotal = Decimal("0.00")
    order_items_data = []

    # 4. Validate products and calculate totals.
    for cart_item in cart_items:

        variant = variants.get(cart_item.product_variant_id)

        if variant is None:
            raise ValidationError({
                "cart": "A product in your cart is no longer available."
            })

        product = variant.product

        available = all([
            variant.is_active,
            product.is_active,
            product.category.is_active,
            product.category.department.is_active,
            variant.size.is_active,
            variant.colour.is_active,
        ])

        if not available:
            raise ValidationError({
                "cart": (
                    f"{product.name} is currently unavailable. "
                    "Please update your cart."
                )
            })

        if cart_item.quantity > variant.stock_quantity:
            raise ValidationError({
                "stock": (
                    f"Insufficient stock for {product.name}. "
                    f"Available quantity: {variant.stock_quantity}."
                )
            })

        unit_price = variant.price
        item_subtotal = unit_price * cart_item.quantity

        subtotal += item_subtotal

        order_items_data.append({
            "variant": variant,
            "product_name": product.name,
            "sku": variant.sku,
            "size": variant.size.name,
            "colour": variant.colour.name,
            "unit_price": unit_price,
            "quantity": cart_item.quantity,
            "subtotal": item_subtotal,
        })

    # 5. Calculate final order amounts.
    shipping_fee = Decimal("0.00")
    gst_amount = Decimal("0.00")
    other_tax_amount = Decimal("0.00")

    total_amount = (
        subtotal
        + shipping_fee
        + gst_amount
        + other_tax_amount
    )

    # 6. Extract customer and delivery information.
    address = checkout_data["shipping_address"]

    # 7. Create the order.
    order = Order.objects.create(
        user=user,
        customer_name=checkout_data["customer_name"],
        email=checkout_data["email"],
        phone=checkout_data["phone"],
        address_line_1=address["address_line_1"],
        address_line_2=address.get("address_line_2", ""),
        city=address["city"],
        state=address["state"],
        postal_code=address["postal_code"],
        country=address["country"],
        subtotal=subtotal,
        gst_amount=gst_amount,
        other_tax_amount=other_tax_amount,
        shipping_fee=shipping_fee,
        total_amount=total_amount,
        payment_method="COD",
        payment_status=Order.PaymentStatus.UNPAID,
        order_status=Order.OrderStatus.PENDING,
    )

    # 8. Create purchase-time snapshots.
    order_items = [
        OrderItem(
            order=order,
            product_variant=data["variant"],
            product_name=data["product_name"],
            sku=data["sku"],
            size=data["size"],
            colour=data["colour"],
            unit_price=data["unit_price"],
            quantity=data["quantity"],
            subtotal=data["subtotal"],
        )
        for data in order_items_data
    ]

    OrderItem.objects.bulk_create(order_items)

    # 9. Deduct stock.
    for data in order_items_data:
        variant = data["variant"]
        variant.stock_quantity -= data["quantity"]

        variant.save(update_fields=["stock_quantity"])

    # 10. Clear the cart only after successful order creation.
    CartItem.objects.filter(cart=cart).delete()

    return order