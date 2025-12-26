import uuid
from django.db import models
from django.conf import settings

def user_profile_upload_path(instance, filename):
    ext = filename.split('.')[-1]
    filename = f"{uuid.uuid4()}.{ext}"
    return f"profile/{instance.user.id}/{filename}"

def user_gallery_upload_path(instance, filename):
    ext = filename.split('.')[-1]
    filename = f"{uuid.uuid4()}.{ext}"
    return f"gallery/{instance.user.id}/{filename}"

class ProfileImage(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        related_name='profile_image',
        on_delete=models.CASCADE,
    )
    image = models.ImageField(upload_to=user_profile_upload_path)
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

class GalleryImage(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='gallery_images',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
    )
    image = models.ImageField(upload_to=user_gallery_upload_path)
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
