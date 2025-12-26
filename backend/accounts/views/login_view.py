from rest_framework.views import APIView
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from accounts.serializers import LoginSerializer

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
    
class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        s = LoginSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        user = s.validated_data["user"]

        # Belt & suspenders: block unless verified AND has a usable password
        if (not user.is_verified and not user.is_superuser) or (not user.has_usable_password() and not user.is_superuser):
            return Response({"detail": "Please verify and set your password first."}, status=403)

        refresh = RefreshToken.for_user(user)

        # return only ACCESS in JSON; REFRESH goes into HttpOnly cookie
        resp = Response(
            {"access": str(refresh.access_token)},
            status=200,
        )
        _set_refresh_cookie(resp, str(refresh))
        return resp