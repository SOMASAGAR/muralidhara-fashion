from django.test import TestCase
from django.db import IntegrityError, transaction

from rest_framework.test import APITestCase
from rest_framework import status

from accounts.models import User
from catalog.models import Department, Category, Product

from .models import WishlistItem


# ============================================================
# WISHLIST MODEL TESTS
# ============================================================

class WishlistModelTests(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            email="customer@example.com",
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

    def test_wishlist_item_creation(self):
        item = WishlistItem.objects.create(
            user=self.user,
            product=self.product
        )

        self.assertEqual(item.user, self.user)
        self.assertEqual(item.product, self.product)

    def test_duplicate_product_rejected_for_same_customer(self):
        WishlistItem.objects.create(
            user=self.user,
            product=self.product
        )

        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                WishlistItem.objects.create(
                    user=self.user,
                    product=self.product
                )

    def test_different_customers_can_save_same_product(self):
        another_user = User.objects.create_user(
            email="another@example.com",
            password="StrongPassword123"
        )

        WishlistItem.objects.create(
            user=self.user,
            product=self.product
        )

        WishlistItem.objects.create(
            user=another_user,
            product=self.product
        )

        self.assertEqual(WishlistItem.objects.count(), 2)


# ============================================================
# WISHLIST API TESTS
# ============================================================

class WishlistAPITests(APITestCase):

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

        self.wishlist_url = "/api/wishlist/"

    # --------------------------------------------------------
    # RETRIEVE WISHLIST
    # --------------------------------------------------------

    def test_authenticated_customer_can_retrieve_wishlist(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.wishlist_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_unauthenticated_customer_cannot_retrieve_wishlist(self):
        response = self.client.get(self.wishlist_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_customer_can_only_retrieve_own_wishlist(self):
        WishlistItem.objects.create(
            user=self.user,
            product=self.product
        )

        self.client.force_authenticate(user=self.another_user)

        response = self.client.get(self.wishlist_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 0)

    # --------------------------------------------------------
    # ADD WISHLIST ITEM
    # --------------------------------------------------------

    def test_customer_can_add_product_to_wishlist(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.wishlist_url,
            {"product_id": self.product.id},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertTrue(
            WishlistItem.objects.filter(
                user=self.user,
                product=self.product
            ).exists()
        )

    def test_adding_same_product_twice_does_not_create_duplicate(self):
        self.client.force_authenticate(user=self.user)

        first_response = self.client.post(
            self.wishlist_url,
            {"product_id": self.product.id},
            format="json"
        )

        second_response = self.client.post(
            self.wishlist_url,
            {"product_id": self.product.id},
            format="json"
        )

        self.assertEqual(
            first_response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            second_response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            WishlistItem.objects.filter(
                user=self.user,
                product=self.product
            ).count(),
            1
        )

    def test_customer_cannot_add_inactive_product(self):
        self.product.is_active = False
        self.product.save()

        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.wishlist_url,
            {"product_id": self.product.id},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_customer_cannot_add_nonexistent_product(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.wishlist_url,
            {"product_id": 99999},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_unauthenticated_customer_cannot_add_product(self):
        response = self.client.post(
            self.wishlist_url,
            {"product_id": self.product.id},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    # --------------------------------------------------------
    # REMOVE WISHLIST ITEM
    # --------------------------------------------------------

    def test_customer_can_remove_own_wishlist_item(self):
        item = WishlistItem.objects.create(
            user=self.user,
            product=self.product
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.delete(
            f"{self.wishlist_url}{item.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )

        self.assertFalse(
            WishlistItem.objects.filter(id=item.id).exists()
        )

    def test_customer_cannot_remove_another_customers_item(self):
        item = WishlistItem.objects.create(
            user=self.user,
            product=self.product
        )

        self.client.force_authenticate(user=self.another_user)

        response = self.client.delete(
            f"{self.wishlist_url}{item.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

        self.assertTrue(
            WishlistItem.objects.filter(id=item.id).exists()
        )

    def test_unauthenticated_customer_cannot_remove_item(self):
        item = WishlistItem.objects.create(
            user=self.user,
            product=self.product
        )

        response = self.client.delete(
            f"{self.wishlist_url}{item.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

        self.assertTrue(
            WishlistItem.objects.filter(id=item.id).exists()
        )