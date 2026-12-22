from django.contrib.auth import authenticate
from django.contrib.auth import get_user_model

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