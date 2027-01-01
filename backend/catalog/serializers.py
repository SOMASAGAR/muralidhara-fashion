from rest_framework import serializers

from .models import (
    Department,
    Category,
    Size,
    Colour,
    Product,
    ProductVariant,
    ProductImage,
    Collection,
)


# ==========================================
# 1. DEPARTMENT SERIALIZER
# ==========================================

class DepartmentSerializer(serializers.ModelSerializer):

    class Meta:
        model = Department
        fields = [
            "id",
            "name",
            "slug",
        ]


# ==========================================
# 2. CATEGORY SERIALIZER
# ==========================================

class CategorySerializer(serializers.ModelSerializer):

    department = DepartmentSerializer(read_only=True)

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "department",
        ]


# ==========================================
# 3. SIZE SERIALIZER
# ==========================================

class SizeSerializer(serializers.ModelSerializer):

    class Meta:
        model = Size
        fields = [
            "id",
            "name",
            "code",
        ]


# ==========================================
# 4. COLOUR SERIALIZER
# ==========================================

class ColourSerializer(serializers.ModelSerializer):

    class Meta:
        model = Colour
        fields = [
            "id",
            "name",
            "hex_code",
        ]


# ==========================================
# 5. PRODUCT IMAGE SERIALIZER
# ==========================================

class ProductImageSerializer(serializers.ModelSerializer):

    image = serializers.ImageField(read_only=True)
    variant_id = serializers.IntegerField(read_only=True)

    class Meta:
        model = ProductImage
        fields = [
            "id",
            "image",
            "variant_id",
            "alt_text",
            "is_primary",
            "display_order",
        ]

# ==========================================
# 6. PRODUCT VARIANT SERIALIZER
# ==========================================

class ProductVariantSerializer(serializers.ModelSerializer):

    size = SizeSerializer(read_only=True)
    colour = ColourSerializer(read_only=True)

    is_available = serializers.SerializerMethodField()

    class Meta:
        model = ProductVariant
        fields = [
            "id",
            "sku",
            "size",
            "colour",
            "price",
            "stock_quantity",
            "is_available",
        ]

    def get_is_available(self, obj):
        return obj.is_active and obj.stock_quantity > 0


# ==========================================
# 7. PRODUCT LIST SERIALIZER
# ==========================================

class ProductListSerializer(serializers.ModelSerializer):

    category = CategorySerializer(read_only=True)

    primary_image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "base_price",
            "brand",
            "category",
            "primary_image",
        ]

    def get_primary_image(self, obj):

        image = obj.images.filter(
            variant__isnull=True,
            is_primary=True
        ).first()

        if image:
            request = self.context.get("request")

            if request:
                return request.build_absolute_uri(image.image.url)

            return image.image.url

        return None


# ==========================================
# 8. PRODUCT DETAIL SERIALIZER
# ==========================================

class ProductDetailSerializer(serializers.ModelSerializer):

    category = CategorySerializer(read_only=True)

    images = ProductImageSerializer(
        many=True,
        read_only=True
    )

    variants = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "base_price",
            "brand",
            "category",
            "images",
            "variants",
        ]

    def get_variants(self, obj):

        active_variants = obj.variants.filter(
            is_active=True
        ).select_related(
            "size",
            "colour"
        )

        return ProductVariantSerializer(
            active_variants,
            many=True
        ).data

# ==========================================
# 9. COLLECTION LIST SERIALIZER
# ==========================================

class CollectionListSerializer(serializers.ModelSerializer):

    class Meta:
        model = Collection
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "cover_image",
        ]


# ==========================================
# 10. COLLECTION DETAIL SERIALIZER
# ==========================================

class CollectionDetailSerializer(serializers.ModelSerializer):

    products = serializers.SerializerMethodField()

    class Meta:
        model = Collection
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "cover_image",
            "products",
        ]

    def get_products(self, obj):

        active_products = obj.products.filter(
            is_active=True,
            category__is_active=True,
            category__department__is_active=True
        ).select_related(
            "category",
            "category__department"
        ).prefetch_related(
            "images"
        )

        return ProductListSerializer(
            active_products,
            many=True,
            context=self.context
        ).data