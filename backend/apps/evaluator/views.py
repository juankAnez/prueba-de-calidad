from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Scan
from .serializers import ScanSerializer
from .tasks import run_evaluation_task


class ScanViewSet(viewsets.ModelViewSet):
    """ViewSet for managing quality scans."""
    serializer_class = ScanSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """Return only scans for projects owned by the current user."""
        return Scan.objects.filter(project__owner=self.request.user)

    @action(detail=True, methods=['post'])
    def run(self, request, pk=None):
        """Trigger the evaluation task for this scan."""
        scan = self.get_object()
        
        if scan.status == Scan.Status.RUNNING:
            return Response(
                {'error': 'Scan is already running'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        scan.status = Scan.Status.PENDING
        scan.save()
        
        # Trigger Celery task
        run_evaluation_task.delay(scan.id)
        
        return Response({'status': 'Scan started'}, status=status.HTTP_200_OK)
