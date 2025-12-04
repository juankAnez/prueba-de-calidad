import os
import shutil
import subprocess
import json
import tempfile
import zipfile
import logging
from django.conf import settings

logger = logging.getLogger(__name__)

class EvaluationEngine:
    def __init__(self, scan):
        self.scan = scan
        self.project = scan.project
        self.temp_dir = tempfile.mkdtemp()

    def run(self):
        try:
            # 1. Prepare Source Code
            self._prepare_source_code()
            
            # 2. Run Analysis
            results = {
                'score': 0.0,
                'findings': [],
                'summary': ''
            }
            
            # Static Analysis (Radon)
            complexity_findings = self._run_radon()
            
            # Security Analysis (Bandit)
            security_findings = self._run_bandit()
            
            # Combine Findings
            all_findings = complexity_findings + security_findings
            
            # Calculate Score
            score = self._calculate_score(all_findings)
            
            # AI Analysis
            from .ai_advisor import AIAdvisor
            advisor = AIAdvisor()
            ai_insights = advisor.analyze_findings(all_findings, score)
            
            results['score'] = score
            results['findings'] = all_findings
            results['summary'] = self._generate_summary(score, len(all_findings))
            results['ai_recommendations'] = ai_insights
            
            return results
            
        except Exception as e:
            logger.error(f"Evaluation failed: {str(e)}")
            raise e
        finally:
            # Cleanup
            if os.path.exists(self.temp_dir):
                shutil.rmtree(self.temp_dir)

    def _prepare_source_code(self):
        """Extracts zip or clones repo to temp_dir"""
        if hasattr(self.project, 'upload'):
            zip_path = self.project.upload.file.path
            with zipfile.ZipFile(zip_path, 'r') as zip_ref:
                zip_ref.extractall(self.temp_dir)
        elif hasattr(self.project, 'repository'):
            repo_url = self.project.repository.url
            # Basic git clone - in prod use a library or handle auth
            try:
                subprocess.run(['git', 'clone', repo_url, self.temp_dir], check=True)
            except FileNotFoundError:
                logger.error("Git not found in PATH")
                raise Exception("Git is not installed or not in PATH. Please install Git to scan repositories.")
            except subprocess.CalledProcessError as e:
                logger.error(f"Git clone failed: {e}")
                raise Exception(f"Failed to clone repository. Check URL and permissions.")

    def _run_radon(self):
        """Runs Radon for Cyclomatic Complexity"""
        findings = []
        try:
            # Run radon cc
            result = subprocess.run(
                ['radon', 'cc', self.temp_dir, '-j'], 
                capture_output=True, text=True, timeout=60
            )
            if result.returncode == 0 and result.stdout:
                data = json.loads(result.stdout)
                for file_path, blocks in data.items():
                    for block in blocks:
                        if block['complexity'] > 10:
                            findings.append({
                                'category': 'Maintainability',
                                'metric': f"High Complexity in {block['name']}",
                                'value': f"CC: {block['complexity']}",
                                'score': max(0, 100 - (block['complexity'] * 2)),
                                'file': file_path
                            })
            else:
                logger.warning(f"Radon returned no data or failed with code {result.returncode}")
        except FileNotFoundError:
            logger.error("Radon not found. Please install radon: pip install radon")
            findings.append({
                'category': 'Tool Error',
                'metric': 'Radon not installed',
                'value': 'Unable to analyze complexity',
                'score': 50
            })
        except subprocess.TimeoutExpired:
            logger.error("Radon analysis timed out")
            findings.append({
                'category': 'Tool Error',
                'metric': 'Radon timeout',
                'value': 'Analysis took too long',
                'score': 50
            })
        except Exception as e:
            logger.error(f"Radon failed: {e}")
            findings.append({
                'category': 'Tool Error',
                'metric': 'Radon error',
                'value': str(e),
                'score': 50
            })
        return findings

    def _run_bandit(self):
        """Runs Bandit for Security"""
        findings = []
        try:
            # Run bandit
            result = subprocess.run(
                ['bandit', '-r', self.temp_dir, '-f', 'json'], 
                capture_output=True, text=True, timeout=60
            )
            # Bandit returns exit code 1 if issues found, so we check stdout
            if result.stdout:
                try:
                    data = json.loads(result.stdout)
                    for issue in data.get('results', []):
                        severity_score = {
                            'HIGH': 0,
                            'MEDIUM': 40,
                            'LOW': 70
                        }.get(issue['issue_severity'], 50)
                        
                        findings.append({
                            'category': 'Security',
                            'metric': issue['issue_text'],
                            'value': issue['issue_severity'],
                            'score': severity_score,
                            'file': issue.get('filename', 'Unknown'),
                            'line': issue.get('line_number', 0)
                        })
                except json.JSONDecodeError as e:
                    logger.error(f"Failed to parse Bandit output: {e}")
        except FileNotFoundError:
            logger.error("Bandit not found. Please install bandit: pip install bandit")
            findings.append({
                'category': 'Tool Error',
                'metric': 'Bandit not installed',
                'value': 'Unable to analyze security',
                'score': 50
            })
        except subprocess.TimeoutExpired:
            logger.error("Bandit analysis timed out")
            findings.append({
                'category': 'Tool Error',
                'metric': 'Bandit timeout',
                'value': 'Analysis took too long',
                'score': 50
            })
        except Exception as e:
            logger.error(f"Bandit failed: {e}")
            findings.append({
                'category': 'Tool Error',
                'metric': 'Bandit error',
                'value': str(e),
                'score': 50
            })
        return findings

    def _calculate_score(self, findings):
        if not findings:
            return 100.0
        
        total_deduction = 0
        for f in findings:
            total_deduction += (100 - f['score'])
        
        # Normalize
        final_score = max(0, 100 - (total_deduction / max(1, len(findings)) * 0.5)) # Simple weighting
        return round(final_score, 2)

    def _generate_summary(self, score, issues_count):
        if score >= 90:
            return f"Excellent quality! Only {issues_count} minor issues found."
        elif score >= 70:
            return f"Good quality. Found {issues_count} issues that should be addressed."
        else:
            return f"Needs improvement. Critical issues found ({issues_count}). Focus on security and complexity reduction."
