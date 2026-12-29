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

from rest_framework.exceptions import ValidationError

from .services import (
    create_order_from_cart,
    cancel_order,
    update_order_status,
    mark_order_as_paid,
)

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

# ==================================================
# 3. ORDER CANCELLATION SERVICE TESTS
# ==================================================

class CancellationServiceTests(TestCase):

    def setUp(self):

        self.user = User.objects.create_user(
            email="cancellation@example.com",
            password="TestPassword123!"
        )

        self.department = Department.objects.create(
            name="Men",
            slug="men"
        )

        self.category = Category.objects.create(
            department=self.department,
            name="Casual Wear",
            slug="casual-wear"
        )

        self.product = Product.objects.create(
            category=self.category,
            name="Classic T-Shirt",
            slug="classic-t-shirt",
            description="Premium cotton T-shirt",
            base_price="799.00",
            brand="Muralidhara Fashion"
        )

        self.size = Size.objects.create(
            name="Medium",
            code="M"
        )

        self.colour = Colour.objects.create(
            name="Black",
            hex_code="#000000"
        )

        self.variant = ProductVariant.objects.create(
            product=self.product,
            size=self.size,
            colour=self.colour,
            sku="MDF-CANCEL-TSHIRT-BLK-M",
            price="799.00",
            stock_quantity=10
        )

        self.cart = Cart.objects.create(user=self.user)

        CartItem.objects.create(
            cart=self.cart,
            product_variant=self.variant,
            quantity=2
        )

        self.checkout_data = {
            "customer_name": "Test Customer",
            "email": "cancellation@example.com",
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

        self.order = create_order_from_cart(
            user=self.user,
            checkout_data=self.checkout_data
        )

        self.variant.refresh_from_db()

    def test_pending_order_cancellation_restores_stock(self):

        self.assertEqual(self.variant.stock_quantity, 8)

        cancelled_order = cancel_order(
            order_id=self.order.id,
            cancellation_reason="Customer requested cancellation."
        )

        self.variant.refresh_from_db()
        cancelled_order.refresh_from_db()

        self.assertEqual(self.variant.stock_quantity, 10)

        self.assertEqual(
            cancelled_order.order_status,
            Order.OrderStatus.CANCELLED
        )

        self.assertTrue(cancelled_order.stock_restored)
        self.assertIsNotNone(cancelled_order.cancelled_at)

        self.assertEqual(
            cancelled_order.cancellation_reason,
            "Customer requested cancellation."
        )

    def test_confirmed_order_can_be_cancelled(self):

        self.order.order_status = Order.OrderStatus.CONFIRMED
        self.order.save(update_fields=["order_status"])

        cancel_order(order_id=self.order.id)

        self.order.refresh_from_db()
        self.variant.refresh_from_db()

        self.assertEqual(
            self.order.order_status,
            Order.OrderStatus.CANCELLED
        )

        self.assertEqual(self.variant.stock_quantity, 10)

    def test_processing_order_can_be_cancelled(self):

        self.order.order_status = Order.OrderStatus.PROCESSING
        self.order.save(update_fields=["order_status"])

        cancel_order(order_id=self.order.id)

        self.variant.refresh_from_db()

        self.assertEqual(self.variant.stock_quantity, 10)

    def test_shipped_order_cancellation_is_rejected(self):

        self.order.order_status = Order.OrderStatus.SHIPPED
        self.order.save(update_fields=["order_status"])

        with self.assertRaises(ValidationError):
            cancel_order(order_id=self.order.id)

        self.variant.refresh_from_db()
        self.order.refresh_from_db()

        self.assertEqual(self.variant.stock_quantity, 8)
        self.assertEqual(
            self.order.order_status,
            Order.OrderStatus.SHIPPED
        )

        self.assertFalse(self.order.stock_restored)

    def test_delivered_order_cancellation_is_rejected(self):

        self.order.order_status = Order.OrderStatus.DELIVERED
        self.order.save(update_fields=["order_status"])

        with self.assertRaises(ValidationError):
            cancel_order(order_id=self.order.id)

        self.variant.refresh_from_db()

        self.assertEqual(self.variant.stock_quantity, 8)

    def test_cancelled_order_cannot_restore_stock_twice(self):

        cancel_order(order_id=self.order.id)

        self.variant.refresh_from_db()

        self.assertEqual(self.variant.stock_quantity, 10)

        with self.assertRaises(ValidationError):
            cancel_order(order_id=self.order.id)

        self.variant.refresh_from_db()

        self.assertEqual(self.variant.stock_quantity, 10)

    def test_inactive_variant_can_receive_restored_stock(self):

        self.variant.is_active = False
        self.variant.save(update_fields=["is_active"])

        cancel_order(order_id=self.order.id)

        self.variant.refresh_from_db()

        self.assertEqual(self.variant.stock_quantity, 10)

    def test_missing_variant_prevents_cancellation(self):

        self.variant.delete()

        with self.assertRaises(ValidationError):
            cancel_order(order_id=self.order.id)

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.order_status,
            Order.OrderStatus.PENDING
        )

        self.assertFalse(self.order.stock_restored)

    def test_duplicate_variant_items_restore_combined_quantity(self):

        original_item = self.order.items.first()

        OrderItem.objects.create(
            order=self.order,
            product_variant=self.variant,
            product_name=original_item.product_name,
            sku=original_item.sku,
            size=original_item.size,
            colour=original_item.colour,
            unit_price=original_item.unit_price,
            quantity=3,
            subtotal=Decimal("2397.00")
        )

        cancel_order(order_id=self.order.id)

        self.variant.refresh_from_db()

        # Original quantity 2 + additional quantity 3.
        self.assertEqual(self.variant.stock_quantity, 13)


    # ==================================================
    # 4. ORDER STATUS TRANSITION TESTS
    # ==================================================

    def test_pending_to_confirmed(self):

        order = update_order_status(
            order_id=self.order.id,
            new_status=Order.OrderStatus.CONFIRMED,
        )

        self.assertEqual(
            order.order_status,
            Order.OrderStatus.CONFIRMED,
        )

    def test_confirmed_to_processing(self):

        self.order.order_status = Order.OrderStatus.CONFIRMED
        self.order.save(update_fields=["order_status"])

        order = update_order_status(
            order_id=self.order.id,
            new_status=Order.OrderStatus.PROCESSING,
        )

        self.assertEqual(
            order.order_status,
            Order.OrderStatus.PROCESSING,
        )

    def test_processing_to_shipped(self):

        self.order.order_status = Order.OrderStatus.PROCESSING
        self.order.save(update_fields=["order_status"])

        order = update_order_status(
            order_id=self.order.id,
            new_status=Order.OrderStatus.SHIPPED,
        )

        self.assertEqual(
            order.order_status,
            Order.OrderStatus.SHIPPED,
        )

    def test_shipped_to_delivered(self):

        self.order.order_status = Order.OrderStatus.SHIPPED
        self.order.save(update_fields=["order_status"])

        order = update_order_status(
            order_id=self.order.id,
            new_status=Order.OrderStatus.DELIVERED,
        )

        self.assertEqual(
            order.order_status,
            Order.OrderStatus.DELIVERED,
        )

    def test_skipping_order_status_is_rejected(self):

        with self.assertRaises(ValidationError):
            update_order_status(
                order_id=self.order.id,
                new_status=Order.OrderStatus.SHIPPED,
            )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.order_status,
            Order.OrderStatus.PENDING,
        )

    def test_direct_cancellation_through_status_service_is_rejected(self):

        with self.assertRaises(ValidationError):
            update_order_status(
                order_id=self.order.id,
                new_status=Order.OrderStatus.CANCELLED,
            )

        self.variant.refresh_from_db()

        self.assertEqual(self.variant.stock_quantity, 8)

    def test_delivered_order_cannot_change_status(self):

        self.order.order_status = Order.OrderStatus.DELIVERED
        self.order.save(update_fields=["order_status"])

        with self.assertRaises(ValidationError):
            update_order_status(
                order_id=self.order.id,
                new_status=Order.OrderStatus.PROCESSING,
            )

    def test_cancelled_order_cannot_change_status(self):

        cancel_order(order_id=self.order.id)

        with self.assertRaises(ValidationError):
            update_order_status(
                order_id=self.order.id,
                new_status=Order.OrderStatus.CONFIRMED,
            )


    # ==================================================
    # 5. COD PAYMENT TESTS
    # ==================================================

    def test_unpaid_cod_order_can_be_marked_paid(self):

        order = mark_order_as_paid(
            order_id=self.order.id,
        )

        self.assertEqual(
            order.payment_status,
            Order.PaymentStatus.PAID,
        )

    def test_paid_order_cannot_be_marked_paid_again(self):

        self.order.payment_status = Order.PaymentStatus.PAID
        self.order.save(update_fields=["payment_status"])

        with self.assertRaises(ValidationError):
            mark_order_as_paid(order_id=self.order.id)

    def test_failed_payment_cannot_be_marked_paid(self):

        self.order.payment_status = Order.PaymentStatus.FAILED
        self.order.save(update_fields=["payment_status"])

        with self.assertRaises(ValidationError):
            mark_order_as_paid(order_id=self.order.id)

    def test_refunded_payment_cannot_be_marked_paid(self):

        self.order.payment_status = Order.PaymentStatus.REFUNDED
        self.order.save(update_fields=["payment_status"])

        with self.assertRaises(ValidationError):
            mark_order_as_paid(order_id=self.order.id)

    def test_non_cod_order_cannot_use_cod_payment_service(self):

        self.order.payment_method = "ONLINE"
        self.order.save(update_fields=["payment_method"])

        with self.assertRaises(ValidationError):
            mark_order_as_paid(order_id=self.order.id)

    def test_cancelled_order_cannot_be_marked_paid(self):

        cancel_order(order_id=self.order.id)

        with self.assertRaises(ValidationError):
            mark_order_as_paid(order_id=self.order.id)


    # ==================================================
    # 6. PAID ORDER CANCELLATION PROTECTION
    # ==================================================

    def test_paid_order_cancellation_is_rejected(self):

        self.order.payment_status = Order.PaymentStatus.PAID
        self.order.save(update_fields=["payment_status"])

        with self.assertRaises(ValidationError):
            cancel_order(order_id=self.order.id)

        self.order.refresh_from_db()
        self.variant.refresh_from_db()

        self.assertEqual(
            self.order.order_status,
            Order.OrderStatus.PENDING,
        )

        self.assertFalse(self.order.stock_restored)

        self.assertEqual(
            self.variant.stock_quantity,
            8,
        )


# ==================================================
# 7. ADMIN ORDER MANAGEMENT API TESTS
# ==================================================

class AdminOrderAPITests(APITestCase):

    def setUp(self):

        # Customer account
        self.customer = User.objects.create_user(
            email="admin-api-customer@example.com",
            password="TestPassword123!",
        )

        # Staff account (not superuser)
        self.staff = User.objects.create_user(
            email="admin-api-staff@example.com",
            password="TestPassword123!",
            is_staff=True,
            is_superuser=False,
        )

        # Product setup
        self.department = Department.objects.create(
            name="Men",
            slug="admin-api-men",
        )

        self.category = Category.objects.create(
            department=self.department,
            name="Casual Wear",
            slug="admin-api-casual-wear",
        )

        self.product = Product.objects.create(
            category=self.category,
            name="Admin API T-Shirt",
            slug="admin-api-t-shirt",
            description="Premium cotton T-shirt",
            base_price="799.00",
            brand="Muralidhara Fashion",
        )

        self.size = Size.objects.create(
            name="Medium",
            code="M",
        )

        self.colour = Colour.objects.create(
            name="Black",
            hex_code="#000000",
        )

        self.variant = ProductVariant.objects.create(
            product=self.product,
            size=self.size,
            colour=self.colour,
            sku="MDF-ADMIN-API-TSHIRT-BLK-M",
            price="799.00",
            stock_quantity=10,
        )

        # Customer cart
        self.cart = Cart.objects.create(
            user=self.customer,
        )

        CartItem.objects.create(
            cart=self.cart,
            product_variant=self.variant,
            quantity=2,
        )

        # Checkout data
        self.checkout_data = {
            "customer_name": "Admin API Customer",
            "email": "admin-api-customer@example.com",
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

        # Create order through the actual checkout service
        self.order = create_order_from_cart(
            user=self.customer,
            checkout_data=self.checkout_data,
        )

        self.variant.refresh_from_db()

        # API endpoints
        self.order_list_url = "/api/orders/"
        self.order_detail_url = f"/api/orders/{self.order.id}/"
        self.order_status_url = (
            f"/api/orders/{self.order.id}/status/"
        )
        self.order_payment_url = (
            f"/api/orders/{self.order.id}/payment/"
        )
        self.order_cancel_url = (
            f"/api/orders/{self.order.id}/cancel/"
        )

    # ----------------------------------------------
    # PERMISSION TESTS
    # ----------------------------------------------

    def test_unauthenticated_user_cannot_access_order_list(self):

        self.client.force_authenticate(user=None)

        response = self.client.get(self.order_list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_customer_cannot_access_order_list(self):

        self.client.force_authenticate(user=self.customer)

        response = self.client.get(self.order_list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_customer_cannot_access_order_details(self):

        self.client.force_authenticate(user=self.customer)

        response = self.client.get(self.order_detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_customer_cannot_update_order_status(self):

        self.client.force_authenticate(user=self.customer)

        response = self.client.patch(
            self.order_status_url,
            {"order_status": "CONFIRMED"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_customer_cannot_update_payment_status(self):

        self.client.force_authenticate(user=self.customer)

        response = self.client.patch(
            self.order_payment_url,
            {"payment_status": "PAID"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_customer_cannot_cancel_order(self):

        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            self.order_cancel_url,
            {"cancellation_reason": "Customer request"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

    # ----------------------------------------------
    # ORDER LIST AND DETAIL TESTS
    # ----------------------------------------------

    def test_staff_can_list_orders(self):

        self.client.force_authenticate(user=self.staff)

        response = self.client.get(self.order_list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(len(response.data), 1)

    def test_staff_can_view_order_details(self):

        self.client.force_authenticate(user=self.staff)

        response = self.client.get(self.order_detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["id"],
            self.order.id,
        )

    def test_staff_cannot_view_nonexistent_order(self):

        self.client.force_authenticate(user=self.staff)

        response = self.client.get("/api/orders/999999/")

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    # ----------------------------------------------
    # ORDER STATUS API TESTS
    # ----------------------------------------------

    def test_staff_can_confirm_pending_order(self):

        self.client.force_authenticate(user=self.staff)

        response = self.client.patch(
            self.order_status_url,
            {"order_status": "CONFIRMED"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.order_status,
            Order.OrderStatus.CONFIRMED,
        )

    def test_staff_cannot_skip_order_status(self):

        self.client.force_authenticate(user=self.staff)

        response = self.client.patch(
            self.order_status_url,
            {"order_status": "SHIPPED"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.order_status,
            Order.OrderStatus.PENDING,
        )

    def test_staff_cannot_cancel_through_status_endpoint(self):

        self.client.force_authenticate(user=self.staff)

        response = self.client.patch(
            self.order_status_url,
            {"order_status": "CANCELLED"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.order_status,
            Order.OrderStatus.PENDING,
        )

    # ----------------------------------------------
    # COD PAYMENT API TESTS
    # ----------------------------------------------

    def test_staff_can_mark_cod_order_as_paid(self):

        self.client.force_authenticate(user=self.staff)

        response = self.client.patch(
            self.order_payment_url,
            {"payment_status": "PAID"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.payment_status,
            Order.PaymentStatus.PAID,
        )

    def test_staff_cannot_submit_unpaid_payment_status(self):

        self.client.force_authenticate(user=self.staff)

        response = self.client.patch(
            self.order_payment_url,
            {"payment_status": "UNPAID"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.payment_status,
            Order.PaymentStatus.UNPAID,
        )

    # ----------------------------------------------
    # ORDER CANCELLATION API TESTS
    # ----------------------------------------------

    def test_staff_can_cancel_eligible_order(self):

        self.client.force_authenticate(user=self.staff)

        response = self.client.post(
            self.order_cancel_url,
            {
                "cancellation_reason": "Customer requested cancellation.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()
        self.variant.refresh_from_db()

        self.assertEqual(
            self.order.order_status,
            Order.OrderStatus.CANCELLED,
        )

        self.assertTrue(self.order.stock_restored)

        self.assertEqual(
            self.variant.stock_quantity,
            10,
        )

    def test_repeated_admin_cancellation_does_not_restore_stock_twice(self):

        self.client.force_authenticate(user=self.staff)

        first_response = self.client.post(
            self.order_cancel_url,
            {},
            format="json",
        )

        self.assertEqual(
            first_response.status_code,
            status.HTTP_200_OK,
        )

        second_response = self.client.post(
            self.order_cancel_url,
            {},
            format="json",
        )

        self.assertEqual(
            second_response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.variant.refresh_from_db()

        self.assertEqual(
            self.variant.stock_quantity,
            10,
        )

# ==================================================
# 8. CUSTOMER ORDER HISTORY API TESTS
# ==================================================

class CustomerOrderHistoryAPITests(APITestCase):

    def setUp(self):
        # Create two separate customers
        self.customer = User.objects.create_user(
            email="history-customer@example.com",
            password="TestPassword123!"
        )

        self.other_customer = User.objects.create_user(
            email="other-customer@example.com",
            password="TestPassword123!"
        )

        # Create catalogue data
        self.department = Department.objects.create(
            name="Men",
            slug="history-men"
        )

        self.category = Category.objects.create(
            department=self.department,
            name="Casual Wear",
            slug="history-casual-wear"
        )

        self.product = Product.objects.create(
            category=self.category,
            name="History Test T-Shirt",
            slug="history-test-t-shirt",
            description="Customer order history test product",
            base_price="799.00",
            brand="Muralidhara Fashion"
        )

        self.size = Size.objects.create(
            name="Medium",
            code="M"
        )

        self.colour = Colour.objects.create(
            name="Black",
            hex_code="#000000"
        )

        self.variant = ProductVariant.objects.create(
            product=self.product,
            size=self.size,
            colour=self.colour,
            sku="MDF-HISTORY-TSHIRT-BLK-M",
            price="799.00",
            stock_quantity=20
        )

        self.checkout_data = {
            "customer_name": "History Test Customer",
            "email": "history-customer@example.com",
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

        # Create an order for the first customer
        self.customer_cart = Cart.objects.create(
            user=self.customer
        )

        CartItem.objects.create(
            cart=self.customer_cart,
            product_variant=self.variant,
            quantity=1
        )

        self.customer_order = create_order_from_cart(
            user=self.customer,
            checkout_data=self.checkout_data
        )

        # Create an order for the second customer
        self.other_cart = Cart.objects.create(
            user=self.other_customer
        )

        CartItem.objects.create(
            cart=self.other_cart,
            product_variant=self.variant,
            quantity=1
        )

        other_checkout_data = self.checkout_data.copy()
        other_checkout_data["email"] = "other-customer@example.com"

        self.other_order = create_order_from_cart(
            user=self.other_customer,
            checkout_data=other_checkout_data
        )

        self.order_list_url = "/api/orders/my-orders/"

        self.order_detail_url = (
            f"/api/orders/my-orders/{self.customer_order.id}/"
        )

    def test_customer_can_view_own_order_history(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.get(self.order_list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 1)

        self.assertEqual(
            response.data[0]["id"],
            self.customer_order.id
        )

    def test_customer_cannot_see_other_customers_orders(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.get(self.order_list_url)

        returned_order_ids = [
            order["id"] for order in response.data
        ]

        self.assertIn(
            self.customer_order.id,
            returned_order_ids
        )

        self.assertNotIn(
            self.other_order.id,
            returned_order_ids
        )

    def test_customer_can_view_own_order_details(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.get(self.order_detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["id"],
            self.customer_order.id
        )

        self.assertEqual(
            response.data["order_number"],
            self.customer_order.order_number
        )

    def test_customer_cannot_view_another_customers_order(self):
        self.client.force_authenticate(user=self.customer)

        other_order_url = (
            f"/api/orders/my-orders/{self.other_order.id}/"
        )

        response = self.client.get(other_order_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_unauthenticated_user_cannot_view_order_history(self):
        self.client.force_authenticate(user=None)

        response = self.client.get(self.order_list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_unauthenticated_user_cannot_view_order_details(self):
        self.client.force_authenticate(user=None)

        response = self.client.get(self.order_detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_customer_response_does_not_expose_internal_admin_fields(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.get(self.order_detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertNotIn("stock_restored", response.data)
        self.assertNotIn("cancelled_at", response.data)
        self.assertNotIn("cancellation_reason", response.data)

    def test_customer_order_contains_purchase_items(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.get(self.order_detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data["items"]), 1)

        self.assertEqual(
            response.data["items"][0]["product_name"],
            "History Test T-Shirt"
        )