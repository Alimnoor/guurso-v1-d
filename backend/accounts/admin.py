from django.contrib import admin
from .models import User, BasicProfile, ProfileImage

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['email', 'is_verified', 'is_active', 'is_staff', 'is_superuser']

@admin.register(BasicProfile)
class BasicProfileAdmin(admin.ModelAdmin):
    list_display = ['first_name', 'last_name', 'sex', 'dob', 'country', 'city']

@admin.register(ProfileImage)
class ProfileImageAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'image', 'uuid', 'uploaded_at']