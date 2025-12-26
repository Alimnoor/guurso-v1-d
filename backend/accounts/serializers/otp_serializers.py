# accounts/serializers.py
from rest_framework import serializers
from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework.exceptions import ValidationError
from django.db import transaction
import logging

from accounts.service.otp import send_otp, verify_otp
from accounts.service.redis_utils import consume_password_token
from accounts.service.utils import normalize_identifier  # your existing normalizer

User = get_user_model()
logger = logging.getLogger(__name__)

class SendOTPSerializer(serializers.Serializer):
    identifier = serializers.CharField()
    purpose = serializers.ChoiceField(choices=("signup", "reset", "login"))

    def validate_identifier(self, value):
        return normalize_identifier(value, default_region="KE")

    def send_message(self, identifier, purpose, otp, session_id):
        """
        A synchronous sender. Replace with your email / sms provider.
        """
        if "@" in identifier:
            # EMAIL OTP flow
            from django.core.mail import send_mail
            send_mail(
                subject="Your verification code",
                message=f"Your OTP is {otp}. Expires in 5 minutes.",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[identifier],
                fail_silently=False
            )
        else:
            # PHONE OTP flow
            # integrate your SMS API here (e.g., Africa's Talking, Twilio)
            # Example:
            # sms_client.send(identifier, f"Your OTP is {otp}")
            print(f"[SMS to {identifier}] OTP = {otp}")  
            # remove print in production

    def create(self, validated_data):
        identifier = validated_data["identifier"]
        purpose = validated_data["purpose"]

        # Direct synchronous call
        return send_otp(
            identifier=identifier,
            purpose=purpose,
            sender=self.send_message  # <---- no Celery
        )

    def save(self, **kwargs):
        return self.create(self.validated_data)


class VerifyOTPSerializer(serializers.Serializer):
    session_id = serializers.CharField(write_only=True)
    otp = serializers.CharField(write_only=True, min_length=4, max_length=10)

    def validate(self, attrs):
        token = verify_otp(attrs["session_id"], attrs["otp"])
        if token is None:
            raise ValidationError("OTP expired or invalid.")
        if token is False:
            raise ValidationError("Invalid OTP.")
        if token == "locked":
            raise ValidationError("OTP locked due to too many attempts.")

        # token is the short-live password token (server-side)
        attrs["pw_token"] = token
        return attrs

    def save(self, **kwargs):
        return {"token": self.validated_data["pw_token"], "ttl": settings.PASSWORD_TOKEN_TTL}


class SetPasswordSerializer(serializers.Serializer):
    token = serializers.CharField(write_only=True)
    password = serializers.CharField(write_only=True, min_length=8, max_length=128)

    def validate_password(self, value):
        try:
            validate_password(value)
        except Exception as exc:
            raise ValidationError(getattr(exc, "messages", str(exc)))
        return value

    @transaction.atomic
    def create(self, validated_data):
        payload = consume_password_token(validated_data["token"])
        if not payload:
            raise ValidationError("Token invalid or expired.")

        identifier = normalize_identifier(payload["identifier"], default_region="KE")
        purpose = payload["purpose"]

        user = User.objects.filter(email__iexact=identifier).first() or User.objects.filter(phone=identifier).first()

        if purpose == "signup":
            if not user:
                email = identifier if "@" in identifier else None
                phone = None if email else identifier
                user = User.objects.create_user(email=email, phone=phone, is_verified=True)
            user.set_password(validated_data["password"])
            user.is_verified = True
            user.save(update_fields=["password", "is_verified"])

        elif purpose == "reset":
            # do not create; be neutral if user not found
            if not user:
                return {"ok": True}
            user.set_password(validated_data["password"])
            user.is_verified = True
            user.save(update_fields=["password", "is_verified"])
            # optional: revoke JWT refresh tokens here
        else:
            raise ValidationError("Unknown token purpose.")

        # optionally return JWTs here (or let frontend fetch login)
        return {"ok": True}

    def save(self, **kwargs):
        return self.create(self.validated_data)
