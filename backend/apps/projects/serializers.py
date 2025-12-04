from rest_framework import serializers
from .models import Project, Repository, Upload
import validators as url_validators


class RepositorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Repository
        fields = ['id', 'url', 'branch', 'auth_token']
    
    def validate_url(self, value):
        """Validate that URL is a valid Git repository URL."""
        if not url_validators.url(value):
            raise serializers.ValidationError("Invalid URL format")
        
        # Check if it's a common Git hosting service or has .git extension
        valid_hosts = ['github.com', 'gitlab.com', 'bitbucket.org']
        if not any(host in value for host in valid_hosts) and not value.endswith('.git'):
            raise serializers.ValidationError(
                "URL must be from GitHub, GitLab, Bitbucket, or end with .git"
            )
        return value


class UploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Upload
        fields = ['id', 'file', 'uploaded_at']
    
    def validate_file(self, value):
        """Validate that file is a ZIP file and within size limits."""
        if not value.name.endswith('.zip'):
            raise serializers.ValidationError("Only ZIP files are allowed")
        
        # Check file size (max 100MB)
        if value.size > 100 * 1024 * 1024:
            raise serializers.ValidationError("File size must not exceed 100MB")
        
        return value


class ProjectSerializer(serializers.ModelSerializer):
    repository = RepositorySerializer(read_only=True)
    upload = UploadSerializer(read_only=True)
    owner = serializers.ReadOnlyField(source='owner.email')

    class Meta:
        model = Project
        fields = [
            'id', 'owner', 'name', 'description', 'project_type',
            'created_at', 'updated_at', 'repository', 'upload'
        ]
        read_only_fields = ['owner', 'created_at', 'updated_at']

