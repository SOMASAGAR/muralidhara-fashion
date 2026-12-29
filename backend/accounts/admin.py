from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User, CustomerProfile


@admin.register(User)
class UserAdmin(BaseUserAdmin):

    ordering = ('email',)

    list_display = (
        'email',
        'first_name',
        'last_name',
        'is_staff',
        'is_active',
    )

    search_fields = (
        'email',
        'first_name',
        'last_name',
    )

    fieldsets = (
        (None, {
            'fields': ('email', 'password')
        }),
        ('Personal Information', {
            'fields': ('first_name', 'last_name')
        }),
        ('Permissions', {
            'fields': (
                'is_active',
                'is_staff',
                'is_superuser',
                'groups',
                'user_permissions',
            )
        }),
        ('Important Dates', {
            'fields': ('last_login', 'date_joined')
        }),
    )

    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': (
                'email',
                'password1',
                'password2',
                'is_staff',
                'is_active',
            ),
        }),
    )

    filter_horizontal = ('groups', 'user_permissions')


@admin.register(CustomerProfile)
class CustomerProfileAdmin(admin.ModelAdmin):

    list_display = (
        'user',
        'phone_number',
        'city',
        'state',
        'country',
        'updated_at',
    )

    search_fields = (
        'user__email',
        'user__first_name',
        'user__last_name',
        'phone_number',
        'city',
        'postal_code',
    )

    list_filter = (
        'country',
        'state',
    )

    readonly_fields = (
        'created_at',
        'updated_at',
    )

    ordering = ('-updated_at',)