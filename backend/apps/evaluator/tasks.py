from celery import shared_task
from .models import Scan
from .services import EvaluationEngine
from django.utils import timezone

@shared_task
def run_evaluation_task(scan_id):
    try:
        scan = Scan.objects.get(id=scan_id)
        scan.status = Scan.Status.RUNNING
        scan.started_at = timezone.now()
        scan.save()
        
        engine = EvaluationEngine(scan)
        results = engine.run()
        
        scan.score = results['score']
        scan.findings = results['findings']
        scan.summary = results['summary']
        scan.ai_recommendations = results.get('ai_recommendations', '')
        scan.status = Scan.Status.COMPLETED
        scan.completed_at = timezone.now()
        scan.save()
        
    except Exception as e:
        if scan:
            scan.status = Scan.Status.FAILED
            scan.summary = str(e)
            scan.save()
