from django.urls import path

from .views import ContactEnquiryAPIView


urlpatterns = [
    path(
        '',
        ContactEnquiryAPIView.as_view(),
        name='contact-enquiry'
    ),
]