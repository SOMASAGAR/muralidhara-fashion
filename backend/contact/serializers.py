from rest_framework import serializers

from .models import ContactEnquiry


# ============================================================
# 1. CONTACT ENQUIRY SERIALIZER
# ============================================================

class ContactEnquirySerializer(serializers.ModelSerializer):

    name = serializers.CharField(
        max_length=150,
        trim_whitespace=True
    )

    email = serializers.EmailField(
        trim_whitespace=True
    )

    subject = serializers.CharField(
        max_length=200,
        trim_whitespace=True
    )

    message = serializers.CharField(
        max_length=2000,
        trim_whitespace=True
    )

    class Meta:
        model = ContactEnquiry

        fields = [
            "id",
            "name",
            "email",
            "subject",
            "message",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
        ]

    def validate_name(self, value):

        if not value.strip():
            raise serializers.ValidationError(
                "Name is required."
            )

        return value

    def validate_email(self, value):

        return value.strip().lower()

    def validate_subject(self, value):

        if not value.strip():
            raise serializers.ValidationError(
                "Subject is required."
            )

        return value

    def validate_message(self, value):

        if not value.strip():
            raise serializers.ValidationError(
                "Message is required."
            )

        return value