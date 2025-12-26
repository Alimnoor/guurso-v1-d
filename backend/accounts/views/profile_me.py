from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from accounts.serializers.profile_me import ProfileMeSerializer


class ProfileMeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, *args, **kwargs):
        user = request.user
        # serializer expects a user instance
        serializer = ProfileMeSerializer(user, context={"request": request})
        return Response(serializer.data)
