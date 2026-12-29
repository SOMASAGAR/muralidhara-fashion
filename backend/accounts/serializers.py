import re

from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction

from rest_framework import serializers

from .models import CustomerProfile


User = get_user_model()


class LoginSerializer(serializers.Serializer):

    email = serializers.EmailField()

    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    def validate(self, attrs):

        email = User.objects.normalize_email(
            attrs['email'].strip()
        )

        password = attrs['password']

        user = authenticate(
            request=self.context.get('request'),
            email=email,
            password=password
        )

        if user is None or not user.is_active:
            raise serializers.ValidationError(
                'Invalid email or password.'
            )

        attrs['user'] = user

        return attrs


class RegisterSerializer(serializers.Serializer):

    first_name = serializers.CharField(
        max_length=150,
        trim_whitespace=True
    )

    last_name = serializers.CharField(
        max_length=150,
        trim_whitespace=True
    )

    email = serializers.EmailField()

    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    confirm_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    def validate_email(self, value):

        email = User.objects.normalize_email(value.strip())

        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError(
                'An account with this email already exists.'
            )

        return email

    def validate(self, attrs):

        password = attrs['password']
        confirm_password = attrs['confirm_password']

        if password != confirm_password:
            raise serializers.ValidationError({
                'confirm_password': 'Passwords do not match.'
            })

        user = User(
            email=attrs['email'],
            first_name=attrs['first_name'],
            last_name=attrs['last_name']
        )

        try:
            validate_password(password, user=user)

        except DjangoValidationError as error:
            raise serializers.ValidationError({
                'password': list(error.messages)
            })

        return attrs

    @transaction.atomic
    def create(self, validated_data):

        validated_data.pop('confirm_password')

        password = validated_data.pop('password')

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        CustomerProfile.objects.create(user=user)

        return user


class CustomerProfileSerializer(serializers.Serializer):

    first_name = serializers.CharField(
        max_length=150,
        required=False,
        allow_blank=True,
        trim_whitespace=True
    )

    last_name = serializers.CharField(
        max_length=150,
        required=False,
        allow_blank=True,
        trim_whitespace=True
    )

    email = serializers.EmailField(read_only=True)

    phone_number = serializers.CharField(
        max_length=10,
        required=False,
        allow_blank=True,
        trim_whitespace=True
    )

    address_line_1 = serializers.CharField(
        max_length=255,
        required=False,
        allow_blank=True,
        trim_whitespace=True
    )

    address_line_2 = serializers.CharField(
        max_length=255,
        required=False,
        allow_blank=True,
        trim_whitespace=True
    )

    city = serializers.CharField(
        max_length=100,
        required=False,
        allow_blank=True,
        trim_whitespace=True
    )

    state = serializers.CharField(
        max_length=100,
        required=False,
        allow_blank=True,
        trim_whitespace=True
    )

    postal_code = serializers.CharField(
        max_length=6,
        required=False,
        allow_blank=True,
        trim_whitespace=True
    )

    country = serializers.CharField(
        max_length=100,
        required=False
    )

    def validate_phone_number(self, value):

        if value and not re.fullmatch(r"[6-9][0-9]{9}", value):
            raise serializers.ValidationError(
                "Enter a valid 10-digit Indian mobile number."
            )

        return value

    def validate_postal_code(self, value):

        if value and not re.fullmatch(r"[1-9][0-9]{5}", value):
            raise serializers.ValidationError(
                "Enter a valid 6-digit Indian PIN code."
            )

        return value

    def validate_country(self, value):

        if value.strip().lower() != "india":
            raise serializers.ValidationError(
                "Currently, delivery is available only within India."
            )

        return "India"

    def to_representation(self, instance):

        user = instance.user

        return {
            "first_name": user.first_name,
            "last_name": user.last_name,
            "email": user.email,
            "phone_number": instance.phone_number,
            "address_line_1": instance.address_line_1,
            "address_line_2": instance.address_line_2,
            "city": instance.city,
            "state": instance.state,
            "postal_code": instance.postal_code,
            "country": instance.country,
        }

    @transaction.atomic
    def update(self, instance, validated_data):

        user = instance.user

        user.first_name = validated_data.pop(
            "first_name",
            user.first_name
        )

        user.last_name = validated_data.pop(
            "last_name",
            user.last_name
        )

        user.save(update_fields=["first_name", "last_name"])

        for field, value in validated_data.items():
            setattr(instance, field, value)

        instance.save()

        return instance


class ChangePasswordSerializer(serializers.Serializer):

    current_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    new_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    def validate_current_password(self, value):

        user = self.context["request"].user

        if not user.check_password(value):
            raise serializers.ValidationError(
                "Current password is incorrect."
            )

        return value

    def validate_new_password(self, value):

        user = self.context["request"].user

        try:
            validate_password(value, user=user)

        except DjangoValidationError as error:
            raise serializers.ValidationError(error.messages)

        return value

    def validate(self, attrs):

        if attrs["current_password"] == attrs["new_password"]:
            raise serializers.ValidationError({
                "new_password": "New password must be different from the current password."
            })

        return attrs

    def save(self, **kwargs):

        user = self.context["request"].user

        user.set_password(self.validated_data["new_password"])

        user.save(update_fields=["password"])

        return user