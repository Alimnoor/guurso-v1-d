from rest_framework import serializers
from django.core.cache import cache
from django.db import models
import logging

from accounts.models import User
from accounts.service.utils import normalize_identifier, looks_like_email
from accounts.service.otp import send_otp
from django.conf import settings
from django.core.mail import send_mail

logger = logging.getLogger(__name__)

def send_otp_email(identifier, purpose, otp, session_id):
    subject = "Your OTP Code"
    message = f"Your OTP for {purpose} is: {otp}"
    send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [identifier])

class RegisterSerializer(serializers.Serializer):
    identifier = serializers.CharField(max_length=254, write_only=True)
    channel = serializers.ChoiceField(
        choices=["email", "sms"],
        required=False,
        allow_null=True
    )

    def validate_identifier(self, value):
        value = value.strip()
        self._check_rate_limit(value)
        return self._normalize_identifier(value)

    def _check_rate_limit(self, value):
        key = f"register_attempt:{value}"
        attempts = cache.get(key, 0)
        if attempts >= 3:
            raise serializers.ValidationError(
                "Too many registration attempts. Please try again later."
            )
        cache.set(key, attempts + 1, 300)

    def _normalize_identifier(self, value):
        try:
            return normalize_identifier(value, default_region="KE")
        except Exception as e:
            raise serializers.ValidationError(str(e))

    def create(self, validated_data):
        ident = validated_data["identifier"]
        channel = validated_data.get("channel")
        final_channel = channel or ("email" if looks_like_email(ident) else "sms")

        # --------------------------
        # 1️⃣ Create or get user
        # --------------------------
        user = User.objects.filter(
            models.Q(email__iexact=ident) |
            models.Q(phone=ident)
        ).first()

        if not user:
            user = User.objects.create_user(
                email=ident if final_channel == "email" else None,
                phone=ident if final_channel == "sms" else None
            )

        user.is_verified = False
        user.set_unusable_password()
        user.save(update_fields=["is_verified", "password"])

        # --------------------------
        # 2️⃣ Send OTP and get session
        # --------------------------
        try:
            otp_result = send_otp(ident, "signup", sender=send_otp_email)
            session_id = otp_result["session_id"]
            ttl = otp_result["ttl"]
            
        except Exception as e:
            logger.error(f"Failed to send OTP to {ident}: {e}")
            raise serializers.ValidationError("Failed to send OTP. Please try again later.")

        # --------------------------
        # 3️⃣ Return session_id to frontend
        # --------------------------
        return {
            "identifier": ident,
            "channel": final_channel,
            "session_id": session_id,
            "ttl": ttl,
            "message": "OTP has been sent",
        }

    def to_representation(self, instance):
        return {
            "identifier": instance["identifier"],
            "channel": instance["channel"],
            "session_id": instance["session_id"],
            "message": instance["message"],
        }
