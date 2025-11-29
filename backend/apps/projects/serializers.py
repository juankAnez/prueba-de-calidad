from rest_framework import serializers
from .models import Project, Repository, Upload

class RepositorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Repository
        fields = ['id', 'url', 'branch', 'auth_token']

class UploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Upload
        fields = ['id', 'file', 'uploaded_at']

class ProjectSerializer(serializers.ModelSerializer):
    repository = RepositorySerializer(read_only=True)
    upload = UploadSerializer(read_only=True)

    class Meta:
        model = Project
        fields = ['id', 'name', 'description', 'project_type', 'created_at', 'updated_at', 'repository', 'upload']
