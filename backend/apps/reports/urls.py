from django.urls import path
from .views import ReportViewSet

# Manual URL configuration for ViewSet without queryset
urlpatterns = [
    path('scans/<int:pk>/report/', 
         ReportViewSet.as_view({'get': 'download_pdf'}), 
         name='scan-report'),
]
