import re

from rest_framework import serializers

from .models import Order, OrderItem


# ============================================================
# 1. SHIPPING ADDRESS SERIALIZER
# ============================================================

class ShippingAddressSerializer(serializers.Serializer):

    address_line_1 = serializers.CharField(
        max_length=255,
        trim_whitespace=True
    )

    address_line_2 = serializers.CharField(
        max_length=255,
        required=False,
        allow_blank=True,
        default=""
    )

    city = serializers.CharField(
        max_length=100,
        trim_whitespace=True
    )

    state = serializers.CharField(
        max_length=100,
        trim_whitespace=True
    )

    postal_code = serializers.CharField(
        max_length=10,
        trim_whitespace=True
    )

    country = serializers.CharField(
        max_length=100,
        default="India"
    )

    def validate_postal_code(self, value):

        if not re.fullmatch(r"[1-9][0-9]{5}", value):
            raise serializers.ValidationError(
                "Enter a valid 6-digit Indian PIN code."
            )

        return value

    def validate_country(self, value):

        if value.strip().lower() != "india":
            raise serializers.ValidationError(
                "Currently, delivery is available only within India."
            )

        return "India"


# ============================================================
# 2. CHECKOUT SERIALIZER
# ============================================================

class CheckoutSerializer(serializers.Serializer):

    customer_name = serializers.CharField(
        max_length=200,
        trim_whitespace=True
    )

    email = serializers.EmailField()

    phone = serializers.CharField(
        max_length=15,
        trim_whitespace=True
    )

    shipping_address = ShippingAddressSerializer()

    payment_method = serializers.ChoiceField(
        choices=["COD"]
    )

    def validate_customer_name(self, value):

        if not value.strip():
            raise serializers.ValidationError(
                "Customer name is required."
            )

        return value

    def validate_phone(self, value):

        if not re.fullmatch(r"[6-9][0-9]{9}", value):
            raise serializers.ValidationError(
                "Enter a valid 10-digit Indian mobile number."
            )

        return value

    def validate_email(self, value):

        return value.strip().lower()


# ============================================================
# 3. ORDER ITEM SERIALIZER
# ============================================================

class OrderItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = OrderItem

        fields = [
            "id",
            "product_variant",
            "product_name",
            "sku",
            "size",
            "colour",
            "unit_price",
            "quantity",
            "subtotal",
            "created_at",
        ]

        read_only_fields = fields


# ============================================================
# 4. ORDER LIST SERIALIZER
# ============================================================

class OrderListSerializer(serializers.ModelSerializer):

    items_count = serializers.SerializerMethodField()

    class Meta:
        model = Order

        fields = [
            "id",
            "order_number",
            "customer_name",
            "email",
            "phone",
            "subtotal",
            "shipping_fee",
            "gst_amount",
            "other_tax_amount",
            "total_amount",
            "payment_method",
            "payment_status",
            "order_status",
            "items_count",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields

    def get_items_count(self, obj):

        return obj.items.count()


# ============================================================
# 5. ADMIN ORDER DETAIL SERIALIZER
# ============================================================

class OrderDetailSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order

        fields = [
            "id",
            "order_number",
            "customer_name",
            "email",
            "phone",
            "address_line_1",
            "address_line_2",
            "city",
            "state",
            "postal_code",
            "country",
            "subtotal",
            "shipping_fee",
            "gst_amount",
            "other_tax_amount",
            "total_amount",
            "payment_method",
            "payment_status",
            "order_status",
            "stock_restored",
            "cancelled_at",
            "cancellation_reason",
            "items",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields


# ============================================================
# 6. CUSTOMER ORDER DETAIL SERIALIZER
# ============================================================

class CustomerOrderDetailSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order

        fields = [
            "id",
            "order_number",
            "customer_name",
            "email",
            "phone",
            "address_line_1",
            "address_line_2",
            "city",
            "state",
            "postal_code",
            "country",
            "subtotal",
            "shipping_fee",
            "gst_amount",
            "other_tax_amount",
            "total_amount",
            "payment_method",
            "payment_status",
            "order_status",
            "items",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields


# ============================================================
# 7. ORDER STATUS UPDATE SERIALIZER
# ============================================================

class OrderStatusUpdateSerializer(serializers.Serializer):

    order_status = serializers.ChoiceField(
        choices=Order.OrderStatus.choices
    )

    def validate_order_status(self, value):

        if value == Order.OrderStatus.CANCELLED:
            raise serializers.ValidationError(
                "Use the order cancellation endpoint to cancel an order."
            )

        return value


# ============================================================
# 8. COD PAYMENT UPDATE SERIALIZER
# ============================================================

class OrderPaymentUpdateSerializer(serializers.Serializer):

    payment_status = serializers.ChoiceField(
        choices=[
            Order.PaymentStatus.PAID,
        ]
    )


# ============================================================
# 9. ORDER CANCELLATION SERIALIZER
# ============================================================

class OrderCancellationSerializer(serializers.Serializer):

    cancellation_reason = serializers.CharField(
        max_length=1000,
        required=False,
        allow_blank=True,
        default="",
        trim_whitespace=True,
    )