from django.test import TestCase
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction

from rest_framework.test import APITestCase
from rest_framework import status

from accounts.models import User
from catalog.models import (
    Department,
    Category,
    Product,
    Size,
    Colour,
    ProductVariant,
)

from .models import Cart, CartItem


# ============================================================
# CART MODEL TESTS
# ============================================================

class CartModelTests(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            email="customer@example.com",
            password="StrongPassword123"
        )

        self.another_user = User.objects.create_user(
            email="another@example.com",
            password="StrongPassword123"
        )

        self.department = Department.objects.create(
            name="Men",
            slug="men"
        )

        self.category = Category.objects.create(
            department=self.department,
            name="T-Shirts",
            slug="t-shirts"
        )

        self.product = Product.objects.create(
            category=self.category,
            name="Classic Cotton T-Shirt",
            slug="classic-cotton-t-shirt",
            description="Premium cotton T-shirt.",
            base_price="799.00"
        )

        self.medium = Size.objects.create(
            name="Medium",
            code="M"
        )

        self.large = Size.objects.create(
            name="Large",
            code="L"
        )

        self.black = Colour.objects.create(
            name="Black",
            hex_code="#000000"
        )

        self.white = Colour.objects.create(
            name="White",
            hex_code="#FFFFFF"
        )

        self.variant_one = ProductVariant.objects.create(
            product=self.product,
            size=self.medium,
            colour=self.black,
            sku="MDF-BLK-M-001",
            price="799.00",
            stock_quantity=10
        )

        self.variant_two = ProductVariant.objects.create(
            product=self.product,
            size=self.large,
            colour=self.white,
            sku="MDF-WHT-L-001",
            price="899.00",
            stock_quantity=15
        )

        self.cart = Cart.objects.create(
            user=self.user
        )

    def test_cart_creation(self):
        self.assertEqual(self.cart.user, self.user)

    def test_one_cart_per_customer(self):
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                Cart.objects.create(user=self.user)

    def test_cart_item_creation(self):
        item = CartItem.objects.create(
            cart=self.cart,
            product_variant=self.variant_one,
            quantity=2
        )

        self.assertEqual(item.cart, self.cart)
        self.assertEqual(item.product_variant, self.variant_one)
        self.assertEqual(item.quantity, 2)

    def test_duplicate_variant_rejected(self):
        CartItem.objects.create(
            cart=self.cart,
            product_variant=self.variant_one,
            quantity=1
        )

        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                CartItem.objects.create(
                    cart=self.cart,
                    product_variant=self.variant_one,
                    quantity=2
                )

    def test_different_variants_allowed(self):
        CartItem.objects.create(
            cart=self.cart,
            product_variant=self.variant_one,
            quantity=1
        )

        CartItem.objects.create(
            cart=self.cart,
            product_variant=self.variant_two,
            quantity=2
        )

        self.assertEqual(self.cart.items.count(), 2)

    def test_quantity_must_be_at_least_one(self):
        item = CartItem(
            cart=self.cart,
            product_variant=self.variant_one,
            quantity=0
        )

        with self.assertRaises(ValidationError):
            item.full_clean()

    def test_customers_have_separate_carts(self):
        another_cart = Cart.objects.create(
            user=self.another_user
        )

        self.assertNotEqual(self.cart.id, another_cart.id)
        self.assertNotEqual(self.cart.user, another_cart.user)


# ============================================================
# CART API TESTS
# ============================================================

class CartAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            email="api_customer@example.com",
            password="StrongPassword123"
        )

        self.another_user = User.objects.create_user(
            email="other_customer@example.com",
            password="StrongPassword123"
        )

        self.department = Department.objects.create(
            name="Women",
            slug="women"
        )

        self.category = Category.objects.create(
            department=self.department,
            name="Casual Wear",
            slug="casual-wear"
        )

        self.product = Product.objects.create(
            category=self.category,
            name="Cotton Top",
            slug="cotton-top",
            description="Premium cotton top.",
            base_price="699.00"
        )

        self.size = Size.objects.create(
            name="Small",
            code="S"
        )

        self.colour = Colour.objects.create(
            name="Pink",
            hex_code="#FFC0CB"
        )

        self.variant = ProductVariant.objects.create(
            product=self.product,
            size=self.size,
            colour=self.colour,
            sku="MDF-PNK-S-001",
            price="699.00",
            stock_quantity=10
        )

        self.cart = Cart.objects.create(user=self.user)

        self.cart_url = "/api/cart/"
        self.add_url = "/api/cart/items/"

    # RETRIEVE CART

    def test_authenticated_customer_can_retrieve_cart(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.cart_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("items", response.data)

    def test_unauthenticated_customer_cannot_retrieve_cart(self):
        response = self.client.get(self.cart_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    # ADD CART ITEM

    def test_customer_can_add_cart_item(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.add_url,
            {
                "variant_id": self.variant.id,
                "quantity": 2
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        item = CartItem.objects.get(cart=self.cart)
        self.assertEqual(item.quantity, 2)

    def test_adding_same_variant_increments_quantity(self):
        self.client.force_authenticate(user=self.user)

        self.client.post(
            self.add_url,
            {
                "variant_id": self.variant.id,
                "quantity": 2
            },
            format="json"
        )

        response = self.client.post(
            self.add_url,
            {
                "variant_id": self.variant.id,
                "quantity": 3
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        item = CartItem.objects.get(cart=self.cart)
        self.assertEqual(item.quantity, 5)

    def test_customer_cannot_add_quantity_above_stock(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.add_url,
            {
                "variant_id": self.variant.id,
                "quantity": 11
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_customer_cannot_add_inactive_product(self):
        self.product.is_active = False
        self.product.save()

        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.add_url,
            {
                "variant_id": self.variant.id,
                "quantity": 1
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_customer_cannot_add_inactive_variant(self):
        self.variant.is_active = False
        self.variant.save()

        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.add_url,
            {
                "variant_id": self.variant.id,
                "quantity": 1
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_customer_cannot_add_out_of_stock_variant(self):
        self.variant.stock_quantity = 0
        self.variant.save()

        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.add_url,
            {
                "variant_id": self.variant.id,
                "quantity": 1
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    # UPDATE CART ITEM

    def test_customer_can_update_cart_item_quantity(self):
        item = CartItem.objects.create(
            cart=self.cart,
            product_variant=self.variant,
            quantity=2
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            f"/api/cart/items/{item.id}/",
            {"quantity": 5},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        item.refresh_from_db()
        self.assertEqual(item.quantity, 5)

    def test_customer_cannot_update_quantity_above_stock(self):
        item = CartItem.objects.create(
            cart=self.cart,
            product_variant=self.variant,
            quantity=2
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            f"/api/cart/items/{item.id}/",
            {"quantity": 11},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        item.refresh_from_db()
        self.assertEqual(item.quantity, 2)

    def test_customer_cannot_access_another_customers_cart_item(self):
        item = CartItem.objects.create(
            cart=self.cart,
            product_variant=self.variant,
            quantity=2
        )

        self.client.force_authenticate(user=self.another_user)

        response = self.client.patch(
            f"/api/cart/items/{item.id}/",
            {"quantity": 3},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    # REMOVE CART ITEM

    def test_customer_can_remove_cart_item(self):
        item = CartItem.objects.create(
            cart=self.cart,
            product_variant=self.variant,
            quantity=2
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.delete(
            f"/api/cart/items/{item.id}/remove/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )

        self.assertFalse(
            CartItem.objects.filter(id=item.id).exists()
        )

    # ADDITIONAL VALIDATION

    def test_customer_cannot_add_inactive_size(self):
        self.size.is_active = False
        self.size.save()

        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.add_url,
            {
                "variant_id": self.variant.id,
                "quantity": 1
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_customer_cannot_add_inactive_colour(self):
        self.colour.is_active = False
        self.colour.save()

        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.add_url,
            {
                "variant_id": self.variant.id,
                "quantity": 1
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_customer_cannot_update_item_with_inactive_variant(self):
        item = CartItem.objects.create(
            cart=self.cart,
            product_variant=self.variant,
            quantity=2
        )

        self.variant.is_active = False
        self.variant.save()

        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            f"/api/cart/items/{item.id}/",
            {"quantity": 3},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        item.refresh_from_db()
        self.assertEqual(item.quantity, 2)

    def test_unauthenticated_customer_cannot_add_item(self):
        response = self.client.post(
            self.add_url,
            {
                "variant_id": self.variant.id,
                "quantity": 1
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_unauthenticated_customer_cannot_delete_item(self):
        item = CartItem.objects.create(
            cart=self.cart,
            product_variant=self.variant,
            quantity=2
        )

        response = self.client.delete(
            f"/api/cart/items/{item.id}/remove/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

        self.assertTrue(
            CartItem.objects.filter(id=item.id).exists()
        )