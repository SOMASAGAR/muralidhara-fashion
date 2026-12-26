from rest_framework import serializers

from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):

    product_name = serializers.CharField(
        source="product_variant.product.name",
        read_only=True
    )

    product_slug = serializers.CharField(
        source="product_variant.product.slug",
        read_only=True
    )

    brand = serializers.CharField(
        source="product_variant.product.brand",
        read_only=True
    )

    sku = serializers.CharField(
        source="product_variant.sku",
        read_only=True
    )

    size = serializers.CharField(
        source="product_variant.size.name",
        read_only=True
    )

    colour = serializers.CharField(
        source="product_variant.colour.name",
        read_only=True
    )

    colour_hex = serializers.CharField(
        source="product_variant.colour.hex_code",
        read_only=True
    )

    unit_price = serializers.DecimalField(
        source="product_variant.price",
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    stock_quantity = serializers.IntegerField(
        source="product_variant.stock_quantity",
        read_only=True
    )

    subtotal = serializers.SerializerMethodField()

    primary_image = serializers.SerializerMethodField()

    class Meta:
        model = CartItem

        fields = [
            "id",
            "product_name",
            "product_slug",
            "brand",
            "sku",
            "size",
            "colour",
            "colour_hex",
            "unit_price",
            "quantity",
            "stock_quantity",
            "subtotal",
            "primary_image",
        ]

        read_only_fields = fields

    def get_subtotal(self, obj):
        return obj.product_variant.price * obj.quantity

    def get_primary_image(self, obj):

        variant = obj.product_variant
        product = variant.product

        image = variant.images.filter(
            is_primary=True
        ).first()

        if not image:
            image = product.images.filter(
                variant__isnull=True,
                is_primary=True
            ).first()

        if not image:
            return None

        request = self.context.get("request")

        if request:
            return request.build_absolute_uri(image.image.url)

        return image.image.url


class CartSerializer(serializers.ModelSerializer):

    items = CartItemSerializer(
        many=True,
        read_only=True
    )

    total_items = serializers.SerializerMethodField()

    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = Cart

        fields = [
            "id",
            "items",
            "total_items",
            "subtotal",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields

    def get_total_items(self, obj):
        return sum(
            item.quantity for item in obj.items.all()
        )

    def get_subtotal(self, obj):
        return sum(
            (
                item.product_variant.price * item.quantity
                for item in obj.items.all()
            ),
            start=0
        )


class AddCartItemSerializer(serializers.Serializer):

    variant_id = serializers.IntegerField(
        min_value=1
    )

    quantity = serializers.IntegerField(
        min_value=1,
        default=1
    )


class UpdateCartItemSerializer(serializers.Serializer):

    quantity = serializers.IntegerField(
        min_value=1
    )