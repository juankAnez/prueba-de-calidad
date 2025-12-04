from celery import shared_task
from .models import Scan
from .services import EvaluationEngine
from django.utils import timezone
import logging

logger = logging.getLogger(__name__)


@shared_task
def run_evaluation_task(scan_id):
    """
    Run code quality evaluation for a scan.
    
    Args:
        scan_id: ID of the Scan object to evaluate
    """
    scan = None
    try:
        # Get the scan object
        try:
            scan = Scan.objects.get(id=scan_id)
        except Scan.DoesNotExist:
            logger.error(f"Scan with ID {scan_id} not found")
            return
        
        # Update status to running
        scan.status = Scan.Status.RUNNING
        scan.started_at = timezone.now()
        scan.save()
        
        logger.info(f"Starting evaluation for scan {scan_id}")
        
        # Run the evaluation engine
        engine = EvaluationEngine(scan)
        results = engine.run()
        
        # Save results
        scan.score = results['score']
        scan.findings = results['findings']
        scan.summary = results['summary']
        scan.ai_recommendations = results.get('ai_recommendations', '')
        scan.status = Scan.Status.COMPLETED
        scan.completed_at = timezone.now()
        scan.save()
        
        logger.info(f"Evaluation completed for scan {scan_id} with score {scan.score}")
        
    except Exception as e:
        logger.error(f"Evaluation failed for scan {scan_id}: {str(e)}", exc_info=True)
        if scan:
            scan.status = Scan.Status.FAILED
            scan.summary = f"Evaluation failed: {str(e)}"
            scan.completed_at = timezone.now()
            scan.save()

