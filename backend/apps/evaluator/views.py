from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Scan
from .serializers import ScanSerializer
from .tasks import run_evaluation_task

class ScanViewSet(viewsets.ModelViewSet):
    queryset = Scan.objects.all()
    serializer_class = ScanSerializer

    @action(detail=True, methods=['post'])
    def run(self, request, pk=None):
        scan = self.get_object()
        if scan.status == Scan.Status.RUNNING:
            return Response({'error': 'Scan is already running'}, status=status.HTTP_400_BAD_REQUEST)
        
        scan.status = Scan.Status.PENDING # Queued
        scan.save()
        
        # Trigger Celery task here
        run_evaluation_task.delay(scan.id)
        
        return Response({'status': 'Scan started'}, status=status.HTTP_200_OK)
