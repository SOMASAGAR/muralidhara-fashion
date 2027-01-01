from django.contrib import admin
from .models import (
    Department,
    Category,
    Product,
    Collection,
    Size,
    Colour,
    ProductVariant,
    ProductImage,
)


# ==========================================
# 1. PRODUCT VARIANT INLINE
# ==========================================

class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 1
    fields = (
        "size",
        "colour",
        "sku",
        "price",
        "stock_quantity",
        "is_active",
    )


# ==========================================
# 2. PRODUCT IMAGE INLINE
# ==========================================

class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1
    fields = (
        "variant",
        "image",
        "alt_text",
        "is_primary",
        "display_order",
    )


# ==========================================
# 3. DEPARTMENT ADMIN
# ==========================================

@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "is_active")
    search_fields = ("name",)
    list_filter = ("is_active",)
    prepopulated_fields = {"slug": ("name",)}


# ==========================================
# 4. CATEGORY ADMIN
# ==========================================

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "department", "slug", "is_active")
    search_fields = ("name", "department__name")
    list_filter = ("department", "is_active")
    prepopulated_fields = {"slug": ("name",)}


# ==========================================
# 5. PRODUCT ADMIN
# ==========================================

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "category",
        "base_price",
        "brand",
        "is_active",
        "created_at",
    )

    search_fields = ("name", "brand", "category__name")
    list_filter = ("category__department", "category", "is_active")
    prepopulated_fields = {"slug": ("name",)}

    readonly_fields = ("created_at", "updated_at")

    inlines = [ProductVariantInline, ProductImageInline]


# ==========================================
# 6. SIZE ADMIN
# ==========================================

@admin.register(Size)
class SizeAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "is_active")
    search_fields = ("name", "code")
    list_filter = ("is_active",)

# ==========================================
# 7. COLLECTION ADMIN
# ==========================================

@admin.register(Collection)
class CollectionAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "slug",
        "is_active",
        "created_at",
    )

    search_fields = ("name", "description")
    list_filter = ("is_active",)

    prepopulated_fields = {
        "slug": ("name",)
    }

    filter_horizontal = ("products",)

    readonly_fields = (
        "created_at",
        "updated_at",
    )

# ==========================================
# 8. COLOUR ADMIN
# ==========================================

@admin.register(Colour)
class ColourAdmin(admin.ModelAdmin):
    list_display = ("name", "hex_code", "is_active")
    search_fields = ("name",)
    list_filter = ("is_active",)


# ==========================================
# 9. PRODUCT VARIANT ADMIN
# ==========================================

@admin.register(ProductVariant)
class ProductVariantAdmin(admin.ModelAdmin):
    list_display = (
        "sku",
        "product",
        "size",
        "colour",
        "price",
        "stock_quantity",
        "is_active",
    )

    search_fields = ("sku", "product__name")
    list_filter = ("is_active", "size", "colour")


# ==========================================
# 10. PRODUCT IMAGE ADMIN
# ==========================================

@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = (
        "product",
        "variant",
        "is_primary",
        "display_order",
    )

    search_fields = ("product__name", "alt_text")
    list_filter = ("is_primary",)