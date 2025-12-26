# accounts/views.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from rest_framework.throttling import AnonRateThrottle
from accounts.serializers import SendOTPSerializer, VerifyOTPSerializer, SetPasswordSerializer

# small view-level throttle; tune in settings
class AuthAnonThrottle(AnonRateThrottle):
    rate = "8/min"

class SendOTPView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthAnonThrottle]

    def post(self, request):
        s = SendOTPSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        payload = s.save()
        # returns { session_id, ttl }
        return Response(payload, status=status.HTTP_201_CREATED)

class VerifyOTPView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthAnonThrottle]

    def post(self, request):
        s = VerifyOTPSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        payload = s.save()
        # returns { token, ttl } -> pw token (server-side)
        return Response(payload, status=status.HTTP_200_OK)

class SetPasswordView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthAnonThrottle]

    def post(self, request):
        s = SetPasswordSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        payload = s.save()
        return Response(payload, status=status.HTTP_200_OK)
