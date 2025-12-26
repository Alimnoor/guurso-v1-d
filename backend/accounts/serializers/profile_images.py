from rest_framework import serializers
from  accounts.models import ProfileImage, GalleryImage
from accounts.tasks import delete_old_image
from accounts.service.image_utils import process_image_upload

class ProfileImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProfileImage
        fields = ['uuid', 'image', 'uploaded_at']
        read_only_fields = ['uuid', 'uploaded_at']

    def validate(self, attrs):
        user = self.context['request'].user
        existing = getattr(user, 'profile_image', None)
        if existing:
          old_path = existing.image.path
          existing.delete()
          delete_old_image.delay(old_path)

        return attrs

    def create(self, validated_data, **kwargs):
        # Accept user passed via serializer.save(user=...) kwargs or fall back to request user.
        user = kwargs.pop('user', None) or validated_data.pop('user', None) or self.context['request'].user
        # If an image file was provided, process/convert it first
        if 'image' in validated_data and validated_data['image'] is not None:
            processed = process_image_upload(validated_data['image'])
            validated_data['image'] = processed

        new_profile = ProfileImage.objects.create(user=user, **validated_data)
        return new_profile



class GalleryImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = GalleryImage
        fields = ['id', 'uuid', 'image', 'uploaded_at']
        read_only_fields = ['uuid', 'uploaded_at']

    def create(self, validated_data, **kwargs):
        # Allow caller to pass user either via kwargs or use request user
        user = kwargs.pop('user', None) or validated_data.pop('user', None) or self.context['request'].user
        validated_data['user'] = user
        # Process uploaded image (validate/convert/compress) if provided
        if 'image' in validated_data and validated_data['image'] is not None:
            processed = process_image_upload(validated_data['image'])
            validated_data['image'] = processed

        return super().create(validated_data)
