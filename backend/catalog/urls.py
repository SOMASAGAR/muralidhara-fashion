from django.urls import path

from .views import (
    DepartmentListAPIView,
    CategoryListAPIView,
    ProductListAPIView,
    ProductDetailAPIView,
    CollectionListAPIView,
    CollectionDetailAPIView
)


urlpatterns = [
    path(
        "departments/",
        DepartmentListAPIView.as_view(),
        name="department-list"
    ),

    path(
        "categories/",
        CategoryListAPIView.as_view(),
        name="category-list"
    ),

    path(
        "products/",
        ProductListAPIView.as_view(),
        name="product-list"
    ),

    path(
        "products/<slug:slug>/",
        ProductDetailAPIView.as_view(),
        name="product-detail"
    ),

    path(
        "collections/",
        CollectionListAPIView.as_view(),
        name="collection-list"
    ),

    path(
        "collections/<slug:slug>/",
        CollectionDetailAPIView.as_view(),
        name="collection-detail"
    ),
]