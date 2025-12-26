from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework import status
from accounts.models import ProfileImage, GalleryImage
from accounts.serializers import ProfileImageSerializer, GalleryImageSerializer
from accounts.tasks import delete_old_image

class ProfileImageView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ProfileImageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return getattr(self.request.user, 'profile_image', None)

    def perform_update(self, serializer):
        old_profile = getattr(self.request.user, 'profile_image', None)
        if old_profile:
            old_path = old_profile.image.path
            serializer.save(user=self.request.user)
            delete_old_image.delay(old_path)
        else:
            serializer.save(user=self.request.user)



class GalleryImageView(generics.ListCreateAPIView):
    """
    Authenticated user can upload multiple gallery images.
    """
    serializer_class = GalleryImageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return GalleryImage.objects.filter(user=self.request.user)

    def delete(self, request, *args, **kwargs):
        """Delete a specific gallery image"""
        image_id = request.query_params.get('id')
        if not image_id:
            return Response({'detail': 'Image ID required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            image = GalleryImage.objects.get(id=image_id, user=request.user)
        except GalleryImage.DoesNotExist:
            return Response({'detail': 'Image not found.'}, status=status.HTTP_404_NOT_FOUND)

        file_path = image.image.path
        image.delete()
        delete_old_image.delay(file_path)
        return Response({'detail': 'Gallery image deleted successfully.'})
