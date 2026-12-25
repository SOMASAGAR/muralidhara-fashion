from decimal import Decimal

from rest_framework.test import APITestCase
from rest_framework import status

from .models import (
    Department,
    Category,
    Product,
    Size,
    Colour,
    ProductVariant,
)


class CatalogueAPITests(APITestCase):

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
            base_price=Decimal("799.00"),
            brand="Muralidhara Fashion",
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

        # Active variant
        self.variant = ProductVariant.objects.create(
            product=self.product,
            size=self.size,
            colour=self.colour,
            sku="MDF-API-TEST-001",
            price=Decimal("799.00"),
            stock_quantity=10,
            is_active=True,
        )

    # ==========================================
    # 1. PUBLIC DEPARTMENT API
    # ==========================================

    def test_anonymous_user_can_list_departments(self):

        response = self.client.get(
            "/api/catalog/departments/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 1)

    # ==========================================
    # 2. PUBLIC CATEGORY API
    # ==========================================

    def test_anonymous_user_can_list_categories(self):

        response = self.client.get(
            "/api/catalog/categories/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 1)

    # ==========================================
    # 3. PRODUCT LIST API
    # ==========================================

    def test_product_list_returns_active_products(self):

        response = self.client.get(
            "/api/catalog/products/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 1)

        self.assertEqual(
            response.data[0]["name"],
            "Classic Cotton T-Shirt"
        )

    # ==========================================
    # 4. DEPARTMENT FILTER
    # ==========================================

    def test_product_filter_by_department(self):

        response = self.client.get(
            "/api/catalog/products/?department=men"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 1)

    # ==========================================
    # 5. CATEGORY FILTER
    # ==========================================

    def test_product_filter_by_category(self):

        response = self.client.get(
            "/api/catalog/products/?category=t-shirts"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 1)

    # ==========================================
    # 6. PRODUCT SEARCH
    # ==========================================

    def test_product_search(self):

        response = self.client.get(
            "/api/catalog/products/?search=cotton"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 1)

    # ==========================================
    # 7. PRODUCT DETAIL API
    # ==========================================

    def test_product_detail_returns_variant_data(self):

        response = self.client.get(
            "/api/catalog/products/classic-cotton-t-shirt/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["name"],
            "Classic Cotton T-Shirt"
        )

        self.assertEqual(
            response.data["variants"][0]["sku"],
            "MDF-API-TEST-001"
        )

        self.assertTrue(
            response.data["variants"][0]["is_available"]
        )

    # ==========================================
    # 8. INVALID PRODUCT SLUG
    # ==========================================

    def test_invalid_product_slug_returns_404(self):

        response = self.client.get(
            "/api/catalog/products/unknown-product/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    # ==========================================
    # 9. INACTIVE PRODUCT EXCLUSION
    # ==========================================

    def test_inactive_product_is_excluded(self):

        self.product.is_active = False
        self.product.save()

        response = self.client.get(
            "/api/catalog/products/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 0)

    # ==========================================
    # 10. INACTIVE VARIANT EXCLUSION
    # ==========================================

    def test_inactive_variant_is_excluded_from_detail(self):

        self.variant.is_active = False
        self.variant.save()

        response = self.client.get(
            "/api/catalog/products/classic-cotton-t-shirt/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            len(response.data["variants"]),
            0
        )

    # ==========================================
    # 11. ZERO STOCK AVAILABILITY
    # ==========================================

    def test_zero_stock_variant_is_unavailable(self):

        self.variant.stock_quantity = 0
        self.variant.save()

        response = self.client.get(
            "/api/catalog/products/classic-cotton-t-shirt/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertFalse(
            response.data["variants"][0]["is_available"]
        )