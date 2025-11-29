from rest_framework import serializers
from .models import Scan
from apps.projects.serializers import ProjectSerializer

class ScanSerializer(serializers.ModelSerializer):
    project_details = ProjectSerializer(source='project', read_only=True)

    class Meta:
        model = Scan
        fields = ['id', 'project', 'project_details', 'status', 'quality_model', 'started_at', 'completed_at', 'score', 'findings', 'summary', 'ai_recommendations']
        read_only_fields = ['started_at', 'completed_at', 'score', 'findings', 'summary', 'ai_recommendations']
