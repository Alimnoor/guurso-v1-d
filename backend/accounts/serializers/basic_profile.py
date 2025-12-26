from rest_framework import serializers
from accounts.models import BasicProfile, Country, City


class BasicProfileSerializer(serializers.ModelSerializer):
    country = serializers.PrimaryKeyRelatedField(queryset=Country.objects.all(), allow_null=True, required=False)
    city = serializers.PrimaryKeyRelatedField(queryset=City.objects.all(), allow_null=True, required=False)

    class Meta:
        model = BasicProfile
        fields = [
            'first_name', 'last_name', 'sex', 'dob', 'country', 'city', 'location', 'bio'
        ]

    def create(self, validated_data, **kwargs):
        # Ensure we use the request user (or provided kwarg) and avoid
        # passing duplicate 'user' in both validated_data and kwargs which
        # would cause a TypeError from QuerySet.create.
        user = kwargs.pop('user', None) or self.context['request'].user
        # Defensive: remove any 'user' the client may have sent in payload
        validated_data.pop('user', None)

        # If a BasicProfile already exists for this user, prefer updating
        # instead of creating a duplicate (OneToOne constraint). The view
        # that calls this serializer may expect create to replace; however,
        # here we raise a clear error so the view can decide behavior.
        if BasicProfile.objects.filter(user=user).exists():
            raise serializers.ValidationError({
                'user': 'Basic profile already exists for this user. Use PUT/PATCH to update.'
            })

        return BasicProfile.objects.create(user=user, **validated_data)

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.full_clean()
        instance.save()
        return instance
