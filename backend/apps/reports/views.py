from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from django.http import FileResponse
from apps.evaluator.models import Scan
from .services import PDFGenerator

class ReportViewSet(viewsets.ViewSet):
    @action(detail=True, methods=['get'])
    def download_pdf(self, request, pk=None):
        try:
            scan = Scan.objects.get(pk=pk)
            generator = PDFGenerator(scan)
            pdf_buffer = generator.generate()
            
            return FileResponse(
                pdf_buffer, 
                as_attachment=True, 
                filename=f"report_{scan.project.name}_{scan.id}.pdf"
            )
        except Scan.DoesNotExist:
            return Response({"error": "Scan not found"}, status=404)
        except Exception as e:
            return Response({"error": str(e)}, status=500)
