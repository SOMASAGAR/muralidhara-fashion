from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase

from .models import CustomerProfile
from .serializers import RegisterSerializer


User = get_user_model()


class CustomerProfileTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            email="customer@example.com",
            password="OldSecurePass!2026",
            first_name="Sagar",
            last_name="Customer",
        )

        self.profile = CustomerProfile.objects.create(
            user=self.user
        )

        self.client.force_authenticate(user=self.user)

        self.profile_url = reverse("profile")

    def test_customer_can_retrieve_profile(self):
        response = self.client.get(self.profile_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["email"], self.user.email)
        self.assertEqual(response.data["first_name"], "Sagar")

    def test_customer_can_update_profile(self):
        payload = {
            "first_name": "Updated",
            "last_name": "Customer",
            "phone_number": "9876543210",
            "address_line_1": "12 Main Road",
            "city": "Tirupati",
            "state": "Andhra Pradesh",
            "postal_code": "517501",
            "country": "India",
        }

        response = self.client.patch(
            self.profile_url,
            payload,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()
        self.profile.refresh_from_db()

        self.assertEqual(self.user.first_name, "Updated")
        self.assertEqual(self.profile.phone_number, "9876543210")
        self.assertEqual(self.profile.city, "Tirupati")
        self.assertEqual(self.profile.postal_code, "517501")

    def test_profile_email_is_read_only(self):
        response = self.client.patch(
            self.profile_url,
            {"email": "changed@example.com"},
            format="json"
        )

        self.user.refresh_from_db()

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(self.user.email, "customer@example.com")

    def test_invalid_phone_number_is_rejected(self):
        response = self.client.patch(
            self.profile_url,
            {"phone_number": "1234567890"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_invalid_postal_code_is_rejected(self):
        response = self.client.patch(
            self.profile_url,
            {"postal_code": "12345"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_non_indian_country_is_rejected(self):
        response = self.client.patch(
            self.profile_url,
            {"country": "United States"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_unauthenticated_customer_cannot_access_profile(self):
        self.client.force_authenticate(user=None)

        response = self.client.get(self.profile_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_missing_profile_is_created_automatically(self):
        self.profile.delete()

        response = self.client.get(self.profile_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(
            CustomerProfile.objects.filter(user=self.user).exists()
        )


class CustomerRegistrationProfileTests(APITestCase):

    def test_registration_serializer_creates_user_and_profile(self):
        serializer = RegisterSerializer(data={
            "first_name": "Test",
            "last_name": "Customer",
            "email": "newcustomer@example.com",
            "password": "StrongPass!2026",
            "confirm_password": "StrongPass!2026",
        })

        self.assertTrue(serializer.is_valid(), serializer.errors)

        user = serializer.save()

        self.assertTrue(User.objects.filter(pk=user.pk).exists())
        self.assertTrue(
            CustomerProfile.objects.filter(user=user).exists()
        )


class ChangePasswordTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            email="password@example.com",
            password="OldSecurePass!2026",
        )

        self.client.force_authenticate(user=self.user)

        self.password_url = reverse("change-password")

    def test_customer_can_change_password(self):
        response = self.client.post(
            self.password_url,
            {
                "current_password": "OldSecurePass!2026",
                "new_password": "NewSecurePass!2027",
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()

        self.assertTrue(
            self.user.check_password("NewSecurePass!2027")
        )

    def test_incorrect_current_password_is_rejected(self):
        response = self.client.post(
            self.password_url,
            {
                "current_password": "WrongPassword!2026",
                "new_password": "NewSecurePass!2027",
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_same_password_is_rejected(self):
        response = self.client.post(
            self.password_url,
            {
                "current_password": "OldSecurePass!2026",
                "new_password": "OldSecurePass!2026",
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_unauthenticated_customer_cannot_change_password(self):
        self.client.force_authenticate(user=None)

        response = self.client.post(
            self.password_url,
            {
                "current_password": "OldSecurePass!2026",
                "new_password": "NewSecurePass!2027",
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )