from django.core.mail import send_mail
from django.conf import settings

from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import ContactEnquirySerializer


# ============================================================
# 1. CONTACT ENQUIRY SUBMISSION
# ============================================================

class ContactEnquiryAPIView(APIView):
    """
    Allows visitors to submit contact enquiries without login.

    Enquiries are validated, saved to the database,
    and an email notification is generated.
    """

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = ContactEnquirySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        enquiry = serializer.save()

        send_mail(
            subject=f"MDF Contact Enquiry: {enquiry.subject}",
            message=(
                f"New contact enquiry received.\n\n"
                f"Name: {enquiry.name}\n"
                f"Email: {enquiry.email}\n"
                f"Subject: {enquiry.subject}\n\n"
                f"Message:\n{enquiry.message}"
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[settings.DEFAULT_FROM_EMAIL],
            fail_silently=False,
        )

        return Response(
            {
                "message": "Your enquiry has been submitted successfully.",
            },
            status=status.HTTP_201_CREATED,
        )