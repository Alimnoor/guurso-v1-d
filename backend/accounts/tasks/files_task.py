import os
from celery import shared_task

@shared_task
def delete_old_image(file_path):
    """Delete a file safely in background"""
    if file_path and os.path.exists(file_path):
        try:
            os.remove(file_path)
        except Exception as e:
            print(f"Failed to delete file: {file_path} | {e}")

@shared_task
def cleanup_orphan_gallery_images():
    """Clean orphan gallery images with null user"""
    from accounts.models import GalleryImage
    orphans = GalleryImage.objects.filter(user__isnull=True)
    for orphan in orphans:
        delete_old_image.delay(orphan.image.path)
        orphan.delete()
