# accounts/otp_service.py
import hmac
import random
import logging
from django.conf import settings
from .redis_utils import (
    store_otp_session, get_otp_session, delete_otp_session,
    incr_identifier_send, get_identifier_send_count,
    store_password_token
)
from django.contrib.auth import get_user_model

logger = logging.getLogger(__name__)

def _generate_otp(length=6):
    return "".join(str(random.SystemRandom().randint(0, 9)) for _ in range(length))

def send_otp(identifier: str, purpose: str, sender=None):
    """
    Generates an OTP and a session id, stores for OTP_TTL, enforces send-rate, and
    calls 'sender' to deliver the OTP (email/sms) asynchronously.
    Returns: { session_id, ttl }
    """
    if purpose not in ("signup", "reset", "login"):
        raise ValueError("invalid purpose")

    # rate-limit per identifier
    window = getattr(settings, "OTP_SEND_RATE_WINDOW", 60)
    limit = getattr(settings, "OTP_SEND_RATE_LIMIT", 5)
    try:
        count = incr_identifier_send(identifier, window)
    except Exception:
        logger.exception("Failed to increment identifier send count; allowing send by default")
        count = 0

    if limit is not None and count > limit:
        # you may also set a separate lock key if desired
        logger.warning("OTP send rate limit exceeded for %s: %s > %s", identifier, count, limit)
        raise Exception("Rate limit exceeded for OTP sends")

    otp = _generate_otp(6)
    session_id = uuid4_hex()
    payload = {
        "identifier": identifier,
        "purpose": purpose,
        "otp": otp,
        "attempts": 0,
    }

    ttl = getattr(settings, "OTP_TTL", 300)
    store_otp_session(session_id, payload, ttl=ttl)

    # deliver message via sender (ideally a Celery task). sender(identifier, purpose, otp, session_id)
    try:
        if sender:
            sender(identifier=identifier, purpose=purpose, otp=otp, session_id=session_id)
        else:
            logger.info("OTP[%s] -> %s (purpose=%s) session=%s", otp, identifier, purpose, session_id)
    except Exception:
        # on failure to send, delete the session so attacker can't force storage
        delete_otp_session(session_id)
        raise

    return {"session_id": session_id, "ttl": ttl}

def verify_otp(session_id: str, otp: str):
    """
    Verify OTP by session id. Returns payload (identifier, purpose) on success and
    creates a one-time password token stored in Redis.
    """
    session = get_otp_session(session_id)
    if not session:
        return None  # expired/invalid

    # check attempts
    if session.get("attempts", 0) >= settings.OTP_MAX_ATTEMPTS:
        # consume & lock by deleting session (could set a lock key if you want)
        delete_otp_session(session_id)
        return "locked"

    # constant-time compare
    if not hmac.compare_digest(session["otp"], otp):
        # increment attempts
        session["attempts"] = session.get("attempts", 0) + 1
        # rewrite session with remaining TTL (to keep attempt count)
        store_otp_session(session_id, session, ttl=settings.OTP_TTL)
        return False

    # success -> delete session and issue short-live password token
    delete_otp_session(session_id)
    payload = {"identifier": session["identifier"], "purpose": session["purpose"]}
    # mark user as verified for signup flows (best-effort, do not fail on error)
    try:
        if payload.get("purpose") == "signup":
            User = get_user_model()
            identifier = payload.get("identifier")
            if identifier:
                user = User.objects.filter(email__iexact=identifier).first() or User.objects.filter(phone=identifier).first()
                if user and not getattr(user, "is_verified", False):
                    user.is_verified = True
                    user.save(update_fields=["is_verified"])
    except Exception:
        logger.exception("Failed to mark user as verified after OTP")

    password_ttl = getattr(settings, "PASSWORD_TOKEN_TTL", 300)
    token = store_password_token(payload, ttl=password_ttl)
    return token

# tiny helper
def uuid4_hex():
    import uuid
    return uuid.uuid4().hex
