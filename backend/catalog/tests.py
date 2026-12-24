from django.test import TestCase
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from decimal import Decimal


from .models import (
    Department,
    Category,
    Product,
    Size,
    Colour,
    ProductVariant,
    ProductImage,
)


class CatalogueModelTests(TestCase):

    def setUp(self):
        # Department
        self.department = Department.objects.create(
            name="Men",
            slug="men",
        )

        # Category
        self.category = Category.objects.create(
            department=self.department,
            name="T-Shirts",
            slug="t-shirts",
        )

        # Product
        self.product = Product.objects.create(
            category=self.category,
            name="Classic Cotton T-Shirt",
            slug="classic-cotton-t-shirt",
            description="Premium cotton T-shirt.",
            base_price="799.00",
        )

        # Size
        self.size = Size.objects.create(
            name="Medium",
            code="M",
        )

        # Colour
        self.colour = Colour.objects.create(
            name="Black",
            hex_code="#000000",
        )

    def test_department_creation(self):
        self.assertEqual(self.department.name, "Men")

    def test_category_belongs_to_department(self):
        self.assertEqual(self.category.department, self.department)

    def test_product_belongs_to_category(self):
        self.assertEqual(self.product.category, self.category)

    def test_product_variant_creation(self):
        variant = ProductVariant.objects.create(
            product=self.product,
            size=self.size,
            colour=self.colour,
            sku="MDF-M-TSHIRT-BLK",
            price="899.00",
            stock_quantity=25,
        )

        self.assertEqual(variant.product, self.product)
        self.assertEqual(variant.stock_quantity, 25)
        self.assertEqual(Decimal(str(variant.price)),Decimal("899.00"))

    def test_duplicate_sku_rejected(self):
        ProductVariant.objects.create(
            product=self.product,
            size=self.size,
            colour=self.colour,
            sku="MDF-DUPLICATE",
            price="899.00",
        )

        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                ProductVariant.objects.create(
                    product=self.product,
                    size=self.size,
                    colour=self.colour,
                    sku="MDF-DUPLICATE",
                    price="899.00",
                )

    def test_duplicate_product_size_colour_rejected(self):
        ProductVariant.objects.create(
            product=self.product,
            size=self.size,
            colour=self.colour,
            sku="MDF-VARIANT-001",
            price="899.00",
        )

        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                ProductVariant.objects.create(
                    product=self.product,
                    size=self.size,
                    colour=self.colour,
                    sku="MDF-VARIANT-002",
                    price="899.00",
                )

    def test_invalid_colour_hex_rejected(self):
        colour = Colour(
            name="Invalid Colour",
            hex_code="NOT-A-HEX",
        )

        with self.assertRaises(ValidationError):
            colour.full_clean()

    def test_product_image_rejects_variant_from_another_product(self):
        another_product = Product.objects.create(
            category=self.category,
            name="Another T-Shirt",
            slug="another-t-shirt",
            description="Another product.",
            base_price="999.00",
        )

        variant = ProductVariant.objects.create(
            product=another_product,
            size=self.size,
            colour=self.colour,
            sku="MDF-OTHER-001",
            price="999.00",
        )

        image = ProductImage(
            product=self.product,
            variant=variant,
            image="products/test.jpg",
        )

        with self.assertRaises(ValidationError):
            image.full_clean()