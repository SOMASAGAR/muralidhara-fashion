import re

from rest_framework import serializers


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