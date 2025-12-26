from rest_framework.views import APIView
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from accounts.serializers import LoginSerializer
class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        # accept refresh from body or cookie
        refresh_str = request.data.get("refresh") or request.COOKIES.get("refresh") or request.COOKIES.get("refresh_token")
        if not refresh_str:
            return Response({"detail": "Refresh token missing."}, status=400)

        try:
            token = RefreshToken(refresh_str)
        except (InvalidToken, TokenError):
            return Response({"detail": "Invalid refresh token."}, status=400)

        try:
            revoked = _blacklist_refresh_token(token)
        except RuntimeError as e:
            return Response({"detail": str(e)}, status=500)

        resp = Response({"detail": "Logged out", "revoked": revoked}, status=200)
        _clear_refresh_cookie(resp)
        return resp