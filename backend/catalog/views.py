from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import Department, Category, Product
from .serializers import (
    DepartmentSerializer,
    CategorySerializer,
    ProductListSerializer,
    ProductDetailSerializer,
)


# ==========================================
# 1. DEPARTMENT LIST API
# ==========================================

class DepartmentListAPIView(generics.ListAPIView):

    permission_classes = [AllowAny]
    serializer_class = DepartmentSerializer

    def get_queryset(self):
        return Department.objects.filter(
            is_active=True
        ).order_by("name")


# ==========================================
# 2. CATEGORY LIST API
# ==========================================

class CategoryListAPIView(generics.ListAPIView):

    permission_classes = [AllowAny]
    serializer_class = CategorySerializer

    def get_queryset(self):

        queryset = Category.objects.filter(
            is_active=True,
            department__is_active=True
        ).select_related(
            "department"
        )

        department_slug = self.request.query_params.get(
            "department"
        )

        if department_slug:
            queryset = queryset.filter(
                department__slug=department_slug
            )

        return queryset.order_by("name")


# ==========================================
# 3. PRODUCT LIST API
# ==========================================

class ProductListAPIView(generics.ListAPIView):

    permission_classes = [AllowAny]
    serializer_class = ProductListSerializer

    def get_queryset(self):

        queryset = Product.objects.filter(
            is_active=True,
            category__is_active=True,
            category__department__is_active=True
        ).select_related(
            "category",
            "category__department"
        ).prefetch_related(
            "images"
        )

        # Department filter
        department_slug = self.request.query_params.get(
            "department"
        )

        if department_slug:
            queryset = queryset.filter(
                category__department__slug=department_slug
            )

        # Category filter
        category_slug = self.request.query_params.get(
            "category"
        )

        if category_slug:
            queryset = queryset.filter(
                category__slug=category_slug
            )

        # Product name search
        search_query = self.request.query_params.get(
            "search"
        )

        if search_query:
            queryset = queryset.filter(
                name__icontains=search_query
            )

        return queryset.order_by("-created_at")


# ==========================================
# 4. PRODUCT DETAIL API
# ==========================================

class ProductDetailAPIView(generics.RetrieveAPIView):

    permission_classes = [AllowAny]
    serializer_class = ProductDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):

        return Product.objects.filter(
            is_active=True,
            category__is_active=True,
            category__department__is_active=True
        ).select_related(
            "category",
            "category__department"
        ).prefetch_related(
            "images",
            "variants__size",
            "variants__colour"
        )
