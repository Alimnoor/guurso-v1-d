# --------------------------
# 🕌 ABSTRACT QUESTION MODEL
# --------------------------

from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

class AbstractProfileQuestions(models.Model):
    """Shared questions for all users, regardless of gender."""
    MARITAL_STATUS_CHOICES = [
        ('single', 'Single'),
        ('divorced', 'Divorced'),
        ('widowed', 'Widowed'),
    ]

    RELIGIOSITY_CHOICES = [
        ('practicing', 'Practicing Muslim'),
        ('moderate', 'Moderate Muslim'),
        
    ]

    PRAYER_LEVEL_CHOICES = [
        ('always', 'Always on time'),
        ('sometimes', 'Sometimes'),
        ('rarely', 'Rarely'),
        ('never', 'Never'),
    ]


    HALAL_CHOICES = [
        ('always', 'Always'),
        ('mostly', 'Mostly'),
        ('sometimes', 'Sometimes'),
        ('never', 'Never'),
    ]



    EDUCATION_CHOICES = [
        ('none', 'No formal education'),
        ('high_school', 'High School'),
        ('bachelor', 'Bachelor Degree'),
        ('master', 'Master Degree'),
        ('phd', 'PhD / Doctorate'),
        ('other', 'Other'),
    ]

    OCCUPATION_CHOICES = [
        ('student', 'Student'),
        ('employed', 'Employed'),
        ('self_employed', 'Self-employed'),
        ('unemployed', 'Unemployed'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='%(class)s')
    marital_status = models.CharField(max_length=15, choices=MARITAL_STATUS_CHOICES)
    religiosity = models.CharField(max_length=20, choices=RELIGIOSITY_CHOICES)
    prayer_level = models.CharField(max_length=20, choices=PRAYER_LEVEL_CHOICES)
    halal_strictness = models.CharField(max_length=20, choices=HALAL_CHOICES)
    education = models.CharField(max_length=20, choices=EDUCATION_CHOICES)
    occupation = models.CharField(max_length=20, choices=OCCUPATION_CHOICES)
    hobbies = models.TextField(blank=True)


    class Meta:
        abstract = True  # Not stored in DB

    def __str__(self):
        return f"Questions for {self.user.username}"


# ---------------------------------
# 👳‍♂️ MALE-SPECIFIC QUESTIONS
# ---------------------------------

class MaleProfileQuestions(AbstractProfileQuestions):
    BEARD_CHOICES = [
        ('yes', 'Yes, I have a beard'),
        ('no', 'No'),
        ('planning', 'Planning to grow one'),
    ]

    beard = models.CharField(max_length=20, choices=BEARD_CHOICES, blank=True)


# ---------------------------------
# 🧕 FEMALE-SPECIFIC QUESTIONS
# ---------------------------------

class FemaleProfileQuestions(AbstractProfileQuestions):
    HIJAB_CHOICES = [
        ('always', 'Always wear hijab'),
        ('sometimes', 'Sometimes wear hijab'),
        ('no', 'Do not wear hijab'),
    ]

    hijab = models.CharField(max_length=20, choices=HIJAB_CHOICES, blank=True)
