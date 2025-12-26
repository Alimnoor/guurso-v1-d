from rest_framework import serializers
from accounts.models import MaleProfileQuestions, FemaleProfileQuestions


class MaleProfileQuestionsSerializer(serializers.ModelSerializer):
    class Meta:
        model = MaleProfileQuestions
        fields = ['marital_status', 'religiosity', 'prayer_level', 'halal_strictness', 'education', 'occupation', 'hobbies', 'beard']


class FemaleProfileQuestionsSerializer(serializers.ModelSerializer):
    class Meta:
        model = FemaleProfileQuestions
        fields = ['marital_status', 'religiosity', 'prayer_level', 'halal_strictness', 'education', 'occupation', 'hobbies', 'hijab']
