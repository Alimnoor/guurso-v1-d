from rest_framework import generics, permissions, status
from rest_framework.response import Response
from accounts.serializers.basic_profile import BasicProfileSerializer
from accounts.models import BasicProfile


class BasicProfileView(generics.GenericAPIView):
    serializer_class = BasicProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, *args, **kwargs):
        profile = getattr(request.user, 'basic_profile', None)
        if not profile:
            return Response({'detail': 'Basic profile not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = self.get_serializer(profile)
        return Response(serializer.data)

    def post(self, request, *args, **kwargs):
        # create or replace
        serializer = self.get_serializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        instance = serializer.save(user=request.user)
        return Response(self.get_serializer(instance).data, status=status.HTTP_201_CREATED)

    def put(self, request, *args, **kwargs):
        profile = getattr(request.user, 'basic_profile', None)
        if not profile:
            return Response({'detail': 'Basic profile not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = self.get_serializer(profile, data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def patch(self, request, *args, **kwargs):
        profile = getattr(request.user, 'basic_profile', None)
        if not profile:
            return Response({'detail': 'Basic profile not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = self.get_serializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
