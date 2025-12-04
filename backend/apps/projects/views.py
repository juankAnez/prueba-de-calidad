from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Project, Repository, Upload
from .serializers import ProjectSerializer, RepositorySerializer, UploadSerializer


class ProjectViewSet(viewsets.ModelViewSet):
    """ViewSet for managing projects."""
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """Return only projects owned by the current user."""
        return Project.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        """Set the owner to the current user when creating a project."""
        serializer.save(owner=self.request.user)

    @action(detail=True, methods=['post'])
    def link_repository(self, request, pk=None):
        """Link a Git repository to this project."""
        project = self.get_object()
        
        if hasattr(project, 'repository'):
            return Response(
                {'error': 'Project already has a repository linked'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializer = RepositorySerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(project=project)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def upload_file(self, request, pk=None):
        """Upload a ZIP file containing the project source code."""
        project = self.get_object()
        
        if hasattr(project, 'upload'):
            return Response(
                {'error': 'Project already has a file uploaded'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializer = UploadSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(project=project)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
