from django.contrib.auth import get_user_model, authenticate
from rest_framework import serializers
from accounts.service.utils import normalize_identifier


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        ident = normalize_identifier(attrs["identifier"], default_region="KE")
        user = authenticate(username=ident, password=attrs["password"])
        if not user:
            raise serializers.ValidationError("Invalid credentials.")
        if not user.is_verified and not user.is_superuser:
            raise serializers.ValidationError("Account not verified.")
        if not user.has_usable_password() and not user.is_superuser:
            raise serializers.ValidationError("Please set your password to continue.")
        if not user.is_active:
            raise serializers.ValidationError("User account is disabled.")
        attrs["user"] = user
        return attrs