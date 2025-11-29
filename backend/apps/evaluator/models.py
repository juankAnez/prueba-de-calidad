from django.db import models
from django.utils.translation import gettext_lazy as _
from apps.projects.models import Project

class Scan(models.Model):
    class Status(models.TextChoices):
        PENDING = 'PENDING', _('Pending')
        RUNNING = 'RUNNING', _('Running')
        COMPLETED = 'COMPLETED', _('Completed')
        FAILED = 'FAILED', _('Failed')

    class QualityModel(models.TextChoices):
        ISO_25010 = 'ISO_25010', _('ISO/IEC 25010')
        ISO_9126 = 'ISO_9126', _('ISO 9126')
        CMMI = 'CMMI', _('CMMI')
        OWASP = 'OWASP', _('OWASP Top 10')

    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='scans')
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    quality_model = models.CharField(max_length=20, choices=QualityModel.choices, default=QualityModel.ISO_25010)
    
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    score = models.FloatField(default=0.0)
    findings = models.JSONField(default=dict, blank=True)  # Detailed metrics and issues
    summary = models.TextField(blank=True)
    
    ai_recommendations = models.TextField(blank=True)

    def __str__(self):
        return f"{self.project.name} - {self.quality_model} - {self.status}"
