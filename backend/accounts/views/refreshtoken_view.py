import datetime
from django.utils import timezone 
from django.conf import settings
from django.contrib.auth import get_user_model

from rest_framework.views import APIView
from rest_framework import permissions
from rest_framework.response import Response

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError, InvalidToken
from rest_framework_simplejwt.settings import api_settings as sj_settings

try:
    from rest_framework_simplejwt.token_blacklist.models import (
        BlacklistedToken,
        OutstandingToken,
    )
    BLACKLIST_MODELS_AVAILABLE = True
except Exception:
    BLACKLIST_MODELS_AVAILABLE = False

User = get_user_model()

def _set_refresh_cookie(response: Response, refresh_str: str, max_age: int = 7 * 24 * 3600):
    response.set_cookie(
        key="refresh",
        value=refresh_str,
        httponly=True,
        # secure=   not settings.DEBUG,  # True in production
        secure=True,
        samesite="none",             # use "None" (+ secure) if cross-site
        max_age=max_age,
        path="/api/auth/",

    )

def _blacklist_refresh_token(rt: RefreshToken) -> int:
    """
    Try built-in .blacklist(); if not available, fall back to models.
    Returns 1 if we created a blacklist entry, else 0.
    """
    try:
        rt.blacklist()  # preferred path on most SimpleJWT versions
        return 1
    except AttributeError:
        if not BLACKLIST_MODELS_AVAILABLE:
            # tell caller to enable blacklist app
            raise RuntimeError("Token blacklisting not enabled. Add 'rest_framework_simplejwt.token_blacklist' to INSTALLED_APPS and migrate.")
        jti = rt.get(sj_settings.JTI_CLAIM)
        user_id = rt.get("user_id")
        exp_dt = datetime.datetime.fromtimestamp(int(rt.get("exp")), tz=timezone.utc)
        out, _ = OutstandingToken.objects.get_or_create(
            jti=jti,
            defaults={
                "user_id": user_id,
                "token": str(rt),
                "created_at": timezone.now(),
                "expires_at": exp_dt,
            },
        )
        _, created = BlacklistedToken.objects.get_or_create(token=out)
        return 1 if created else 0


class RefreshView(APIView):
    """
    Mints a new access token. If ROTATE_REFRESH_TOKENS=True, also rotates the refresh
    token (blacklists the old one) and sets a new cookie.
    """
    permission_classes = [permissions.AllowAny]  # if you enforce CSRF, adjust accordingly

    def post(self, request):
        refresh_str = request.COOKIES.get("refresh") or request.data.get("refresh")
        if not refresh_str:
            return Response({"detail": "Refresh token missing."}, status=400)

        try:
            old_refresh = RefreshToken(refresh_str)  # validates signature/expiry/blacklist
        except (InvalidToken, TokenError):
            return Response({"detail": "Invalid or expired refresh token."}, status=401)

        new_access = str(old_refresh.access_token)

        # rotate if enabled
        if settings.SIMPLE_JWT.get("ROTATE_REFRESH_TOKENS", False):
            try:
                _blacklist_refresh_token(old_refresh)
            except RuntimeError as e:
                return Response({"detail": str(e)}, status=500)

            # issue a brand-new refresh for this user
            try:
                user = User.objects.get(id=old_refresh["user_id"])
            except User.DoesNotExist:
                return Response({"detail": "User not found for token."}, status=401)

            new_refresh = RefreshToken.for_user(user)
            resp = Response({"access": new_access}, status=200)
            _set_refresh_cookie(resp, str(new_refresh))
            return resp

        # not rotating: keep same cookie, just return access
        return Response({"access": new_access}, status=200)