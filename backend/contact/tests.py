from django.test import override_settings
from django.core import mail

from rest_framework.test import APITestCase
from rest_framework import status

from .models import ContactEnquiry


# ============================================================
# 1. CONTACT ENQUIRY API TESTS
# ============================================================

@override_settings(
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend"
)
class ContactEnquiryAPITests(APITestCase):

    def setUp(self):

        self.contact_url = "/api/contact/"

        self.valid_data = {
            "name": "Test Customer",
            "email": "test@example.com",
            "subject": "Contact Form Testing",
            "message": "Testing contact enquiry submission."
        }

    # --------------------------------------------------------
    # SUCCESSFUL SUBMISSION
    # --------------------------------------------------------

    def test_successful_enquiry_submission(self):

        response = self.client.post(
            self.contact_url,
            self.valid_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(ContactEnquiry.objects.count(), 1)

        enquiry = ContactEnquiry.objects.first()

        self.assertEqual(enquiry.name, "Test Customer")
        self.assertEqual(enquiry.email, "test@example.com")
        self.assertEqual(enquiry.subject, "Contact Form Testing")

    # --------------------------------------------------------
    # EMAIL NOTIFICATION
    # --------------------------------------------------------

    def test_email_notification_is_generated(self):

        response = self.client.post(
            self.contact_url,
            self.valid_data,
            format="json"
        )

        self.assertEqual(response.status_code, 201)

        self.assertEqual(len(mail.outbox), 1)

        self.assertEqual(
            mail.outbox[0].subject,
            "MDF Contact Enquiry: Contact Form Testing"
        )

        self.assertIn(
            "Test Customer",
            mail.outbox[0].body
        )

    # --------------------------------------------------------
    # INVALID EMAIL
    # --------------------------------------------------------

    def test_invalid_email_is_rejected(self):

        data = self.valid_data.copy()
        data["email"] = "invalid-email"

        response = self.client.post(
            self.contact_url,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("email", response.data)

        self.assertEqual(ContactEnquiry.objects.count(), 0)

    # --------------------------------------------------------
    # EMPTY REQUIRED FIELDS
    # --------------------------------------------------------

    def test_empty_required_fields_are_rejected(self):

        data = {
            "name": "",
            "email": "",
            "subject": "",
            "message": ""
        }

        response = self.client.post(
            self.contact_url,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        for field in ["name", "email", "subject", "message"]:
            self.assertIn(field, response.data)

        self.assertEqual(ContactEnquiry.objects.count(), 0)

    # --------------------------------------------------------
    # PUBLIC API ACCESS
    # --------------------------------------------------------

    def test_unauthenticated_user_can_submit_enquiry(self):

        self.client.force_authenticate(user=None)

        response = self.client.post(
            self.contact_url,
            self.valid_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(ContactEnquiry.objects.count(), 1)