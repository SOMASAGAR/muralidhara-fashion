from django.db import models


class ContactEnquiry(models.Model):

    # Customer Information
    name = models.CharField(max_length=150)

    email = models.EmailField()

    # Enquiry Information
    subject = models.CharField(max_length=200)

    message = models.TextField(max_length=2000)

    # Timestamp
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Contact Enquiry"
        verbose_name_plural = "Contact Enquiries"

    def __str__(self):
        return f"{self.name} - {self.subject}"