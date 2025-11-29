import google.generativeai as genai
from django.conf import settings
import logging

logger = logging.getLogger(__name__)

class AIAdvisor:
    def __init__(self):
        if hasattr(settings, 'GOOGLE_API_KEY'):
            genai.configure(api_key=settings.GOOGLE_API_KEY)
            self.model = genai.GenerativeModel('gemini-1.5-flash')
        else:
            self.model = None
            logger.warning("GOOGLE_API_KEY not found in settings. AI features disabled.")

    def analyze_findings(self, findings, score):
        if not self.model:
            return "AI Analysis unavailable. Please configure GOOGLE_API_KEY."

        try:
            prompt = self._build_prompt(findings, score)
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            logger.error(f"AI Generation failed: {e}")
            return "AI Analysis failed due to an error. Please try again later."

    def _build_prompt(self, findings, score):
        findings_summary = "\n".join([
            f"- [{f['category']}] {f['metric']}: {f['value']} (Score: {f['score']})"
            for f in findings[:15]  # Limit to top 15 to avoid token limits if list is huge
        ])

        return f"""
        You are a Senior Software Quality Engineer and Security Auditor.
        Analyze the following static analysis results for a software project.
        
        Project Score: {score}/100
        
        Key Findings:
        {findings_summary}
        
        Please provide a concise executive summary and actionable recommendations.
        Format your response in Markdown.
        Include:
        1. **Executive Summary**: A brief assessment of the overall quality.
        2. **Critical Risks**: Highlight the most dangerous issues found.
        3. **Refactoring Advice**: Specific suggestions to improve the code.
        4. **Security Recommendations**: How to fix the security vulnerabilities.
        
        Keep the tone professional but helpful.
        """
