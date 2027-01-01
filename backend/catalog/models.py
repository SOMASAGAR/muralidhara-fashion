from django.db import models
from django.core.validators import MinValueValidator, RegexValidator
from django.core.exceptions import ValidationError
from decimal import Decimal

# ==========================================
# 1. DEPARTMENT MODEL
# ==========================================

class Department(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


# ==========================================
# 2. CATEGORY MODEL
# ==========================================

class Category(models.Model):
    department = models.ForeignKey(
        Department,
        on_delete=models.PROTECT,
        related_name="categories"
    )

    name = models.CharField(max_length=100)
    slug = models.SlugField()
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]
        constraints = [
            models.UniqueConstraint(
                fields=["department", "name"],
                name="unique_category_name_per_department"
            ),
            models.UniqueConstraint(
                fields=["department", "slug"],
                name="unique_category_slug_per_department"
            ),
        ]

    def __str__(self):
        return f"{self.department.name} - {self.name}"


# ==========================================
# 3. PRODUCT MODEL
# ==========================================

class Product(models.Model):
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="products"
    )

    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    description = models.TextField()

    base_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))]
    )

    brand = models.CharField(max_length=100, blank=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name


# ==========================================
# 4. SIZE MODEL
# ==========================================

class Size(models.Model):
    name = models.CharField(max_length=20, unique=True)
    code = models.CharField(max_length=20, unique=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name

# ==========================================
# 5. COLLECTION MODEL
# ==========================================

class Collection(models.Model):
    name = models.CharField(max_length=150)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)

    cover_image = models.ImageField(
        upload_to="collections/",
        blank=True,
        null=True
    )

    products = models.ManyToManyField(
        Product,
        related_name="collections",
        blank=True
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name

# ==========================================
# 6. COLOUR MODEL
# ==========================================

class Colour(models.Model):
    name = models.CharField(max_length=50, unique=True)

    hex_code = models.CharField(
        max_length=7,
        validators=[
            RegexValidator(
                regex=r"^#[0-9A-Fa-f]{6}$",
                message="Enter a valid hexadecimal colour code."
            )
        ]
    )

    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


# ==========================================
# 7. PRODUCT VARIANT MODEL
# ==========================================

class ProductVariant(models.Model):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="variants"
    )

    size = models.ForeignKey(
        Size,
        on_delete=models.PROTECT,
        related_name="product_variants"
    )

    colour = models.ForeignKey(
        Colour,
        on_delete=models.PROTECT,
        related_name="product_variants"
    )

    sku = models.CharField(max_length=100, unique=True)

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))]
    )

    stock_quantity = models.PositiveIntegerField(default=0)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["product__name", "size__name", "colour__name"]
        constraints = [
            models.UniqueConstraint(
                fields=["product", "size", "colour"],
                name="unique_product_size_colour"
            ),
        ]

    def __str__(self):
        return f"{self.product.name} - {self.size.name} - {self.colour.name}"


# ==========================================
# 8. PRODUCT IMAGE MODEL
# ==========================================

class ProductImage(models.Model):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="images"
    )

    variant = models.ForeignKey(
        ProductVariant,
        on_delete=models.CASCADE,
        related_name="images",
        null=True,
        blank=True
    )

    image = models.ImageField(upload_to="products/")
    alt_text = models.CharField(max_length=200, blank=True)
    is_primary = models.BooleanField(default=False)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["display_order", "id"]

    def clean(self):
        super().clean()

        if self.variant and self.variant.product_id != self.product_id:
            raise ValidationError({
                "variant": "The selected variant must belong to this product."
            })

        if self.is_primary:
            duplicate_images = ProductImage.objects.filter(
                product=self.product,
                is_primary=True
            )

            if self.pk:
                duplicate_images = duplicate_images.exclude(pk=self.pk)

            if self.variant_id:
                duplicate_images = duplicate_images.filter(
                    variant=self.variant
                )
            else:
                duplicate_images = duplicate_images.filter(
                    variant__isnull=True
                )

            if duplicate_images.exists():
                raise ValidationError(
                    "Only one primary image is allowed for this product or variant."
                )

    def __str__(self):
        return f"{self.product.name} - Image {self.id}"