from rest_framework import generics, permissions, status
from rest_framework.response import Response
from accounts.serializers.profile_questions import (
    MaleProfileQuestionsSerializer,
    FemaleProfileQuestionsSerializer,
)
from accounts.models import MaleProfileQuestions, FemaleProfileQuestions


class ProfileQuestionsView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class_for_user(self, user):
        bp = getattr(user, 'basic_profile', None)
        sex = getattr(bp, 'sex', None)
        if sex == 'male':
            return MaleProfileQuestionsSerializer, MaleProfileQuestions
        return FemaleProfileQuestionsSerializer, FemaleProfileQuestions

    def get(self, request, *args, **kwargs):
        SerCls, ModelCls = self.get_serializer_class_for_user(request.user)
        instance = getattr(request.user, ModelCls.__name__.lower(), None)
        if not instance:
            return Response({'detail': 'Profile questions not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = SerCls(instance)
        return Response(serializer.data)

    def post(self, request, *args, **kwargs):
        SerCls, ModelCls = self.get_serializer_class_for_user(request.user)
        serializer = SerCls(data=request.data)
        serializer.is_valid(raise_exception=True)
        # create instance tied to user
        obj = ModelCls.objects.create(user=request.user, **serializer.validated_data)
        return Response(SerCls(obj).data, status=status.HTTP_201_CREATED)

    def put(self, request, *args, **kwargs):
        SerCls, ModelCls = self.get_serializer_class_for_user(request.user)
        instance = getattr(request.user, ModelCls.__name__.lower(), None)
        if not instance:
            return Response({'detail': 'Profile questions not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = SerCls(instance, data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def patch(self, request, *args, **kwargs):
        SerCls, ModelCls = self.get_serializer_class_for_user(request.user)
        instance = getattr(request.user, ModelCls.__name__.lower(), None)
        if not instance:
            return Response({'detail': 'Profile questions not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = SerCls(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
