from django.test import TestCase

from decimal import Decimal

from rest_framework.test import APITestCase
from rest_framework import status

from .serializers import CheckoutSerializer
from .models import Order, OrderItem

from accounts.models import User
from catalog.models import (
    Department,
    Category,
    Product,
    Size,
    Colour,
    ProductVariant,
)
from cart.models import Cart, CartItem


# ==================================================
# 1. CHECKOUT SERIALIZER TESTS
# ==================================================

class CheckoutSerializerTests(TestCase):

    def setUp(self):
        self.valid_data = {
            "customer_name": "Sagar",
            "email": "Sagar@Example.com",
            "phone": "9876543210",
            "shipping_address": {
                "address_line_1": "123 Main Street",
                "address_line_2": "",
                "city": "Tirupati",
                "state": "Andhra Pradesh",
                "postal_code": "517501",
                "country": "India",
            },
            "payment_method": "COD",
        }

    def test_valid_checkout_data(self):
        serializer = CheckoutSerializer(data=self.valid_data)

        self.assertTrue(
            serializer.is_valid(),
            serializer.errors
        )

    def test_email_is_normalized_to_lowercase(self):
        serializer = CheckoutSerializer(data=self.valid_data)

        self.assertTrue(serializer.is_valid())

        self.assertEqual(
            serializer.validated_data["email"],
            "sagar@example.com"
        )

    def test_invalid_phone_number(self):
        data = self.valid_data.copy()
        data["phone"] = "12345"

        serializer = CheckoutSerializer(data=data)

        self.assertFalse(serializer.is_valid())
        self.assertIn("phone", serializer.errors)

    def test_invalid_postal_code(self):
        data = self.valid_data.copy()
        data["shipping_address"] = (
            self.valid_data["shipping_address"].copy()
        )
        data["shipping_address"]["postal_code"] = "1234"

        serializer = CheckoutSerializer(data=data)

        self.assertFalse(serializer.is_valid())
        self.assertIn(
            "shipping_address",
            serializer.errors
        )

    def test_delivery_outside_india_is_rejected(self):
        data = self.valid_data.copy()
        data["shipping_address"] = (
            self.valid_data["shipping_address"].copy()
        )
        data["shipping_address"]["country"] = "USA"

        serializer = CheckoutSerializer(data=data)

        self.assertFalse(serializer.is_valid())
        self.assertIn(
            "shipping_address",
            serializer.errors
        )

    def test_unsupported_payment_method_is_rejected(self):
        data = self.valid_data.copy()
        data["payment_method"] = "ONLINE"

        serializer = CheckoutSerializer(data=data)

        self.assertFalse(serializer.is_valid())
        self.assertIn("payment_method", serializer.errors)

    def test_empty_customer_name_is_rejected(self):
        data = self.valid_data.copy()
        data["customer_name"] = "   "

        serializer = CheckoutSerializer(data=data)

        self.assertFalse(serializer.is_valid())
        self.assertIn("customer_name", serializer.errors)

    def test_invalid_email_is_rejected(self):
        data = self.valid_data.copy()
        data["email"] = "invalid-email"

        serializer = CheckoutSerializer(data=data)

        self.assertFalse(serializer.is_valid())
        self.assertIn("email", serializer.errors)


# ==================================================
# 2. CHECKOUT API INTEGRATION TESTS
# ==================================================

class CheckoutAPITests(APITestCase):

    def setUp(self):

        # Create customer
        self.user = User.objects.create_user(
            email="customer@example.com",
            password="TestPassword123!"
        )

        self.client.force_authenticate(user=self.user)

        # Create department
        self.department = Department.objects.create(
            name="Men",
            slug="men"
        )

        # Create category
        self.category = Category.objects.create(
            department=self.department,
            name="Casual Wear",
            slug="casual-wear"
        )

        # Create product
        self.product = Product.objects.create(
            category=self.category,
            name="Classic T-Shirt",
            slug="classic-t-shirt",
            description="Premium cotton T-shirt",
            base_price="799.00",
            brand="Muralidhara Fashion"
        )

        # Create size
        self.size = Size.objects.create(
            name="Medium",
            code="M"
        )

        # Create colour
        self.colour = Colour.objects.create(
            name="Black",
            hex_code="#000000"
        )

        # Create product variant
        self.variant = ProductVariant.objects.create(
            product=self.product,
            size=self.size,
            colour=self.colour,
            sku="MDF-MEN-TSHIRT-BLK-M",
            price="799.00",
            stock_quantity=10
        )

        # Create cart
        self.cart = Cart.objects.create(
            user=self.user
        )

        # Add cart item
        self.cart_item = CartItem.objects.create(
            cart=self.cart,
            product_variant=self.variant,
            quantity=2
        )

        self.checkout_url = "/api/orders/checkout/"

        self.checkout_data = {
            "customer_name": "Test Customer",
            "email": "customer@example.com",
            "phone": "9876543210",
            "shipping_address": {
                "address_line_1": "123 Main Street",
                "address_line_2": "",
                "city": "Tirupati",
                "state": "Andhra Pradesh",
                "postal_code": "517501",
                "country": "India"
            },
            "payment_method": "COD"
        }

    def test_successful_checkout(self):

        response = self.client.post(
            self.checkout_url,
            self.checkout_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(Order.objects.count(), 1)
        self.assertEqual(OrderItem.objects.count(), 1)

        order = Order.objects.first()

        self.assertEqual(order.payment_method, "COD")
        self.assertEqual(order.payment_status, "UNPAID")
        self.assertEqual(order.order_status, "PENDING")

        self.assertEqual(
            order.total_amount,
            Decimal("1598.00")
        )

    def test_inventory_is_deducted_after_checkout(self):

        response = self.client.post(
            self.checkout_url,
            self.checkout_data,
            format="json"
        )

        self.assertEqual(response.status_code, 201)

        self.variant.refresh_from_db()

        self.assertEqual(
            self.variant.stock_quantity,
            8
        )

    def test_cart_is_cleared_after_checkout(self):

        response = self.client.post(
            self.checkout_url,
            self.checkout_data,
            format="json"
        )

        self.assertEqual(response.status_code, 201)

        self.assertEqual(
            CartItem.objects.filter(
                cart=self.cart
            ).count(),
            0
        )

    def test_empty_cart_checkout_is_rejected(self):

        CartItem.objects.filter(
            cart=self.cart
        ).delete()

        response = self.client.post(
            self.checkout_url,
            self.checkout_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(Order.objects.count(), 0)

    def test_insufficient_stock_checkout_is_rejected(self):

        self.variant.stock_quantity = 1
        self.variant.save()

        response = self.client.post(
            self.checkout_url,
            self.checkout_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(Order.objects.count(), 0)

        self.variant.refresh_from_db()

        self.assertEqual(
            self.variant.stock_quantity,
            1
        )

        self.assertEqual(
            CartItem.objects.filter(cart=self.cart).count(),
            1
        )

    def test_unauthenticated_checkout_is_rejected(self):

        self.client.force_authenticate(user=None)

        response = self.client.post(
            self.checkout_url,
            self.checkout_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

        self.assertEqual(Order.objects.count(), 0)

    def test_inactive_variant_checkout_is_rejected(self):

        self.variant.is_active = False
        self.variant.save()

        response = self.client.post(
            self.checkout_url,
            self.checkout_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(Order.objects.count(), 0)

        self.variant.refresh_from_db()

        self.assertEqual(
            self.variant.stock_quantity,
            10
        )

    def test_order_item_preserves_purchase_details(self):

        response = self.client.post(
            self.checkout_url,
            self.checkout_data,
            format="json"
        )

        self.assertEqual(response.status_code, 201)

        order_item = OrderItem.objects.first()

        self.assertEqual(
            order_item.product_name,
            "Classic T-Shirt"
        )

        self.assertEqual(
            order_item.sku,
            "MDF-MEN-TSHIRT-BLK-M"
        )

        self.assertEqual(order_item.quantity, 2)
        self.assertEqual(order_item.unit_price, 799.00)
        self.assertEqual(order_item.subtotal, 1598.00)