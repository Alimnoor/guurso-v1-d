from django.db import models
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from datetime import date

User = get_user_model()


def validate_age(value):
    """Ensure user is at least 18 years old."""
    age = (date.today() - value).days // 365
    if age < 18:
        raise ValidationError("You must be at least 18 years old to register.")


class Country(models.Model):
    name = models.CharField(max_length=50, unique=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class City(models.Model):
    name = models.CharField(max_length=50)
    country = models.ForeignKey(Country, on_delete=models.CASCADE, related_name='cities')

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name}, {self.country.name}"


class BasicProfile(models.Model):
    GENDER_CHOICES = [
        ('male', 'Male'),
        ('female', 'Female'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='basic_profile')
    first_name = models.CharField(max_length=30)
    last_name = models.CharField(max_length=30, null=True, blank=True)
    sex = models.CharField(max_length=6, choices=GENDER_CHOICES)
    dob = models.DateField(validators=[validate_age])
    country = models.ForeignKey(Country, on_delete=models.SET_NULL, null=True, blank=True)
    city = models.ForeignKey(City, on_delete=models.SET_NULL, null=True, blank=True)
    location = models.CharField(max_length=100, null=True, blank=True)
    bio = models.TextField(max_length=150, blank=True, default="")

    def clean(self):
        """Prevent normal users from changing gender once saved."""
        if self.pk:  # object already exists
            original = BasicProfile.objects.get(pk=self.pk)
            if self.sex != original.sex:
                raise ValidationError({
                    'sex': "Gender change requests can only be approved by admin."
                })

    def __str__(self):
        # User model may not have a `username` field (custom user uses email/phone).
        # Use the user's __str__ which falls back to email/phone/id.
        return f"{self.first_name} ({self.user})"


