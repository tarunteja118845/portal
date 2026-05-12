from rest_framework import serializers
from .models import EmployeeFile


class EmployeeFileSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmployeeFile
        fields = '__all__'