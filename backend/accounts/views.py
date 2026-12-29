from django.conf import settings
from django.middleware.csrf import get_token, CsrfViewMiddleware
from django.views.decorators.csrf import ensure_csrf_cookie

from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.tokens import RefreshToken

from .models import CustomerProfile

from .serializers import (
    LoginSerializer,
    RegisterSerializer,
    CustomerProfileSerializer,
    ChangePasswordSerializer,
)

def enforce_csrf(request):
    """
    Explicitly validate CSRF for cookie-based authentication endpoints.
    """

    middleware = CsrfViewMiddleware(lambda request: None)

    django_request = request._request

    return middleware.process_view(
        django_request,
        lambda request: None,
        (),
        {}
    )


def set_refresh_cookie(response, refresh_token):
    """
    Set the refresh token in a secure HttpOnly cookie.
    """

    response.set_cookie(
        key=settings.JWT_AUTH_COOKIE,
        value=refresh_token,
        max_age=int(
            settings.SIMPLE_JWT['REFRESH_TOKEN_LIFETIME'].total_seconds()
        ),
        httponly=settings.JWT_AUTH_COOKIE_HTTP_ONLY,
        secure=settings.JWT_AUTH_COOKIE_SECURE,
        samesite=settings.JWT_AUTH_COOKIE_SAMESITE,
        path=settings.JWT_AUTH_COOKIE_PATH,
    )


def delete_refresh_cookie(response):
    """
    Delete the refresh token cookie.
    """

    response.delete_cookie(
        key=settings.JWT_AUTH_COOKIE,
        path=settings.JWT_AUTH_COOKIE_PATH,
        samesite=settings.JWT_AUTH_COOKIE_SAMESITE,
    )


@api_view(['GET'])
@permission_classes([AllowAny])
@ensure_csrf_cookie
def csrf_view(request):
    return Response({
        'csrfToken': get_token(request)
    })


# Customer Registration
@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):

    csrf_failure = enforce_csrf(request)

    if csrf_failure:
        return csrf_failure

    serializer = RegisterSerializer(data=request.data)

    serializer.is_valid(raise_exception=True)

    user = serializer.save()

    return Response(
        {
            'detail': 'Account created successfully.',
            'user': {
                'id': user.id,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'email': user.email,
            }
        },
        status=status.HTTP_201_CREATED
    )


# Customer Login
@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):

    csrf_failure = enforce_csrf(request)

    if csrf_failure:
        return csrf_failure

    serializer = LoginSerializer(
        data=request.data,
        context={'request': request}
    )

    serializer.is_valid(raise_exception=True)

    user = serializer.validated_data['user']

    refresh = RefreshToken.for_user(user)

    response = Response({
        'access': str(refresh.access_token),
        'user': {
            'id': user.id,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'is_staff': user.is_staff,
        }
    })

    set_refresh_cookie(response, str(refresh))

    return response


@api_view(['POST'])
@permission_classes([AllowAny])
def refresh_view(request):

    csrf_failure = enforce_csrf(request)

    if csrf_failure:
        return csrf_failure

    raw_refresh = request.COOKIES.get(settings.JWT_AUTH_COOKIE)

    if not raw_refresh:
        return Response(
            {'detail': 'Refresh token missing.'},
            status=status.HTTP_401_UNAUTHORIZED
        )

    serializer = TokenRefreshSerializer(
        data={'refresh': raw_refresh}
    )

    try:
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data

        response = Response({
            'access': data['access']
        })

        if 'refresh' in data:
            set_refresh_cookie(response, data['refresh'])

        return response

    except (TokenError, ValidationError):

        response = Response(
            {'detail': 'Invalid or expired refresh token.'},
            status=status.HTTP_401_UNAUTHORIZED
        )

        delete_refresh_cookie(response)

        return response


@api_view(['POST'])
@permission_classes([AllowAny])
def logout_view(request):

    csrf_failure = enforce_csrf(request)

    if csrf_failure:
        return csrf_failure

    raw_refresh = request.COOKIES.get(settings.JWT_AUTH_COOKIE)

    if raw_refresh:

        try:
            RefreshToken(raw_refresh).blacklist()

        except TokenError:
            pass

    response = Response({
        'detail': 'Logged out successfully.'
    })

    delete_refresh_cookie(response)

    return response


# Current Authenticated User
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_view(request):

    user = request.user

    return Response({
        'id': user.id,
        'email': user.email,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'is_staff': user.is_staff,
    })

# Customer Profile API
@api_view(['GET', 'PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def profile_view(request):

    profile, created = CustomerProfile.objects.get_or_create(
        user=request.user
    )

    if request.method == 'GET':

        serializer = CustomerProfileSerializer(profile)

        return Response(serializer.data)

    serializer = CustomerProfileSerializer(
        profile,
        data=request.data,
        partial=request.method == 'PATCH'
    )

    serializer.is_valid(raise_exception=True)
    serializer.save()

    return Response({
        'detail': 'Profile updated successfully.',
        'profile': serializer.data
    })


# Customer Password Change API
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password_view(request):

    serializer = ChangePasswordSerializer(
        data=request.data,
        context={'request': request}
    )

    serializer.is_valid(raise_exception=True)
    serializer.save()

    return Response({
        'detail': 'Password changed successfully.'
    })