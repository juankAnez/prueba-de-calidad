from django.db import models
from django.utils.translation import gettext_lazy as _
from django.conf import settings

class Project(models.Model):
    class ProjectType(models.TextChoices):
        WEB = 'WEB', _('Web Application')
        API = 'API', _('API')
        MOBILE = 'MOBILE', _('Mobile App')
        DESKTOP = 'DESKTOP', _('Desktop App')
        OTHER = 'OTHER', _('Other')

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='projects'
    )
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    project_type = models.CharField(
        max_length=20,
        choices=ProjectType.choices,
        default=ProjectType.WEB,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['owner', '-created_at']),
        ]


class Repository(models.Model):
    project = models.OneToOneField(Project, on_delete=models.CASCADE, related_name='repository')
    url = models.URLField()
    branch = models.CharField(max_length=100, default='main')
    auth_token = models.CharField(max_length=255, blank=True, null=True)
    
    def __str__(self):
        return f"{self.project.name} - {self.url}"

class Upload(models.Model):
    project = models.OneToOneField(Project, on_delete=models.CASCADE, related_name='upload')
    file = models.FileField(upload_to='uploads/')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.project.name} - {self.file.name}"
