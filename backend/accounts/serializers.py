from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError

from rest_framework import serializers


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

    def create(self, validated_data):

        validated_data.pop('confirm_password')

        password = validated_data.pop('password')

        return User.objects.create_user(
            password=password,
            **validated_data
        )