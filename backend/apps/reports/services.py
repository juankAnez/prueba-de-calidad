from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from io import BytesIO
from django.utils import timezone

class PDFGenerator:
    def __init__(self, scan):
        self.scan = scan
        self.buffer = BytesIO()
        self.styles = getSampleStyleSheet()
        self._create_custom_styles()

    def _create_custom_styles(self):
        self.styles.add(ParagraphStyle(
            name='Header1',
            parent=self.styles['Heading1'],
            fontSize=18,
            spaceAfter=12,
            textColor=colors.HexColor('#1e40af')
        ))
        self.styles.add(ParagraphStyle(
            name='Header2',
            parent=self.styles['Heading2'],
            fontSize=14,
            spaceBefore=12,
            spaceAfter=6,
            textColor=colors.HexColor('#374151')
        ))
        self.styles.add(ParagraphStyle(
            name='NormalText',
            parent=self.styles['Normal'],
            fontSize=10,
            leading=14
        ))

    def generate(self):
        doc = SimpleDocTemplate(self.buffer, pagesize=letter)
        elements = []

        # Title
        elements.append(Paragraph(f"QualityCheck AI Report", self.styles['Header1']))
        elements.append(Spacer(1, 12))

        # Project Info
        data = [
            ["Project Name:", self.scan.project.name],
            ["Scan Date:", self.scan.completed_at.strftime("%Y-%m-%d %H:%M") if self.scan.completed_at else "N/A"],
            ["Quality Model:", self.scan.quality_model],
            ["Overall Score:", f"{self.scan.score}/100"]
        ]
        t = Table(data, colWidths=[120, 300])
        t.setStyle(TableStyle([
            ('FONTNAME', (0,0), (0,-1), 'Helvetica-Bold'),
            ('TEXTCOLOR', (0,0), (0,-1), colors.HexColor('#4b5563')),
            ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ]))
        elements.append(t)
        elements.append(Spacer(1, 24))

        # Executive Summary
        elements.append(Paragraph("Executive Summary", self.styles['Header2']))
        elements.append(Paragraph(self.scan.summary, self.styles['NormalText']))
        elements.append(Spacer(1, 12))

        # AI Recommendations
        if self.scan.ai_recommendations:
            elements.append(Paragraph("AI Recommendations", self.styles['Header2']))
            # Simple markdown to text conversion for PDF
            text = self.scan.ai_recommendations.replace('**', '').replace('#', '')
            elements.append(Paragraph(text, self.styles['NormalText']))
            elements.append(Spacer(1, 12))

        # Findings
        elements.append(Paragraph("Detailed Findings", self.styles['Header2']))
        
        findings_data = [["Category", "Metric", "Value", "Score"]]
        for f in self.scan.findings:
            findings_data.append([
                f.get('category', 'N/A'),
                f.get('metric', 'N/A'),
                str(f.get('value', 'N/A')),
                str(f.get('score', 'N/A'))
            ])

        t = Table(findings_data, colWidths=[100, 200, 100, 60])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#f3f4f6')),
            ('TEXTCOLOR', (0,0), (-1,0), colors.HexColor('#111827')),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
            ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
            ('FONTSIZE', (0,0), (-1,0), 10),
            ('BOTTOMPADDING', (0,0), (-1,0), 8),
            ('BACKGROUND', (0,1), (-1,-1), colors.white),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#e5e7eb')),
        ]))
        elements.append(t)

        doc.build(elements)
        self.buffer.seek(0)
        return self.buffer
