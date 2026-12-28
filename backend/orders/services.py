from collections import defaultdict
from decimal import Decimal

from django.db import transaction, connection
from django.utils import timezone

from rest_framework.exceptions import ValidationError

from cart.models import Cart, CartItem
from catalog.models import ProductVariant

from .models import Order, OrderItem


# ============================================================
# 1. CHECKOUT SERVICE
# ============================================================

@transaction.atomic
def create_order_from_cart(*, user, checkout_data):

    # Lock the customer's cart.
    try:
        cart = Cart.objects.select_for_update().get(user=user)
    except Cart.DoesNotExist:
        raise ValidationError({
            "cart": "Your shopping cart does not exist."
        })

    # Lock cart items.
    cart_items = list(
        CartItem.objects.select_for_update()
        .filter(cart=cart)
        .order_by("product_variant_id")
    )

    if not cart_items:
        raise ValidationError({
            "cart": "Your shopping cart is empty."
        })

    # Lock product variants in consistent order.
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

    # Validate products and calculate totals.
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

    # Calculate final order amounts.
    shipping_fee = Decimal("0.00")
    gst_amount = Decimal("0.00")
    other_tax_amount = Decimal("0.00")

    total_amount = (
        subtotal
        + shipping_fee
        + gst_amount
        + other_tax_amount
    )

    address = checkout_data["shipping_address"]

    # Create the order.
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

    # Create purchase-time snapshots.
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

    # Deduct stock.
    for data in order_items_data:
        variant = data["variant"]
        variant.stock_quantity -= data["quantity"]

        variant.save(update_fields=["stock_quantity"])

    # Clear cart after successful order creation.
    CartItem.objects.filter(cart=cart).delete()

    return order


# ============================================================
# 2. ORDER STATUS TRANSITION SERVICE
# ============================================================

ORDER_STATUS_TRANSITIONS = {
    Order.OrderStatus.PENDING: [
        Order.OrderStatus.CONFIRMED,
    ],

    Order.OrderStatus.CONFIRMED: [
        Order.OrderStatus.PROCESSING,
    ],

    Order.OrderStatus.PROCESSING: [
        Order.OrderStatus.SHIPPED,
    ],

    Order.OrderStatus.SHIPPED: [
        Order.OrderStatus.DELIVERED,
    ],

    Order.OrderStatus.DELIVERED: [],

    Order.OrderStatus.CANCELLED: [],
}


@transaction.atomic
def update_order_status(*, order_id, new_status):

    # Lock the order before checking its current status.
    try:
        order = Order.objects.select_for_update().get(pk=order_id)
    except Order.DoesNotExist:
        raise ValidationError({
            "order": "Order not found."
        })

    # Cancellation must use cancel_order().
    if new_status == Order.OrderStatus.CANCELLED:
        raise ValidationError({
            "order_status": (
                "Use the cancellation service to cancel an order."
            )
        })

    allowed_statuses = ORDER_STATUS_TRANSITIONS.get(
        order.order_status,
        [],
    )

    if new_status not in allowed_statuses:
        raise ValidationError({
            "order_status": (
                f"Transition from {order.order_status} "
                f"to {new_status} is not permitted."
            )
        })

    order.order_status = new_status

    order.save(update_fields=[
        "order_status",
        "updated_at",
    ])

    return order


# ============================================================
# 3. COD PAYMENT STATUS SERVICE
# ============================================================

@transaction.atomic
def mark_order_as_paid(*, order_id):

    # Lock the order before updating payment status.
    try:
        order = Order.objects.select_for_update().get(pk=order_id)
    except Order.DoesNotExist:
        raise ValidationError({
            "order": "Order not found."
        })

    if order.payment_method != "COD":
        raise ValidationError({
            "payment_method": (
                "This payment operation is only available for COD orders."
            )
        })

    if order.payment_status != Order.PaymentStatus.UNPAID:
        raise ValidationError({
            "payment_status": (
                f"Payment status {order.payment_status} "
                "cannot be changed to PAID."
            )
        })

    if order.order_status == Order.OrderStatus.CANCELLED:
        raise ValidationError({
            "order_status": (
                "Payment cannot be recorded for a cancelled order."
            )
        })

    order.payment_status = Order.PaymentStatus.PAID

    order.save(update_fields=[
        "payment_status",
        "updated_at",
    ])

    return order


# ============================================================
# 4. ORDER CANCELLATION SERVICE
# ============================================================

@transaction.atomic
def cancel_order(*, order_id, cancellation_reason=""):

    # Lock the order.
    try:
        order = Order.objects.select_for_update().get(pk=order_id)
    except Order.DoesNotExist:
        raise ValidationError({
            "order": "Order not found."
        })

    # Paid orders cannot be cancelled in V1.
    if order.payment_status == Order.PaymentStatus.PAID:
        raise ValidationError({
            "payment_status": (
                "Paid orders cannot be cancelled in V1. "
                "A refund workflow is not available."
            )
        })

    # Only these statuses are eligible for cancellation.
    cancellable_statuses = [
        Order.OrderStatus.PENDING,
        Order.OrderStatus.CONFIRMED,
        Order.OrderStatus.PROCESSING,
    ]

    if order.order_status not in cancellable_statuses:
        raise ValidationError({
            "order_status": (
                f"Orders with status {order.order_status} "
                "cannot be cancelled."
            )
        })

    # Prevent duplicate stock restoration.
    if order.stock_restored:
        raise ValidationError({
            "stock": "Stock has already been restored for this order."
        })

    # Lock order items.
    order_items = list(
        OrderItem.objects.select_for_update()
        .filter(order=order)
        .order_by("product_variant_id", "id")
    )

    if not order_items:
        raise ValidationError({
            "order_items": "This order has no items to restore."
        })

    # Validate variant references and aggregate quantities.
    variant_quantities = defaultdict(int)

    for item in order_items:

        if item.product_variant_id is None:
            raise ValidationError({
                "stock": (
                    f"Cannot restore stock for {item.product_name}. "
                    "Its original product variant no longer exists."
                )
            })

        if item.quantity < 1:
            raise ValidationError({
                "stock": (
                    f"Invalid quantity recorded for {item.product_name}."
                )
            })

        variant_quantities[item.product_variant_id] += item.quantity

    # Lock all variants in consistent order.
    variant_ids = sorted(variant_quantities.keys())

    variants = {
        variant.pk: variant
        for variant in (
            ProductVariant.objects.select_for_update()
            .filter(pk__in=variant_ids)
            .order_by("pk")
        )
    }

    # Verify every referenced variant exists.
    missing_variant_ids = [
        variant_id
        for variant_id in variant_ids
        if variant_id not in variants
    ]

    if missing_variant_ids:
        raise ValidationError({
            "stock": (
                "One or more original product variants no longer exist. "
                "Inventory restoration cannot continue."
            )
        })

    # Validate stock limits before changing inventory.
    _, maximum_stock = connection.ops.integer_field_range(
        "PositiveIntegerField"
    )

    for variant_id, quantity in variant_quantities.items():

        variant = variants[variant_id]
        new_stock = variant.stock_quantity + quantity

        if maximum_stock is not None and new_stock > maximum_stock:
            raise ValidationError({
                "stock": (
                    f"Restoring stock for SKU {variant.sku} "
                    "would exceed the supported inventory limit."
                )
            })

    # Restore stock.
    for variant_id, quantity in variant_quantities.items():

        variant = variants[variant_id]
        variant.stock_quantity += quantity

        variant.save(update_fields=["stock_quantity"])

    # Update cancellation records.
    order.order_status = Order.OrderStatus.CANCELLED
    order.stock_restored = True
    order.cancelled_at = timezone.now()
    order.cancellation_reason = (
        cancellation_reason.strip()
        if cancellation_reason
        else ""
    )

    order.save(update_fields=[
        "order_status",
        "stock_restored",
        "cancelled_at",
        "cancellation_reason",
        "updated_at",
    ])

    return order