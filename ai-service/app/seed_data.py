"""
Seed data generator for One-Line Email Summarizer.
Populates the database with realistic sample emails across all categories.
"""

from datetime import datetime, timedelta
from typing import List, Dict, Any
from app.nlp_pipeline import SummarizationEngine, NLPAnalyzer, Detector, Categorizer, SentimentAnalyzer

SAMPLE_EMAILS = [
    {
        "id": "email_seed_1",
        "sender": {"name": "Dr. Sarah Mitchell (CEO)", "address": "s.mitchell@vertexcorp.com"},
        "subject": "URGENT: Executive Board Prep & Q3 Review Sign-off Required",
        "receivedAt": (datetime.now() - timedelta(minutes=24)).isoformat(),
        "body": """Team,
We need everyone's final slide inputs for the board pack by tomorrow at 4:00 PM without fail. 
Please review the Q3 EBITDA figures in the attached sheet and confirm your departmental sign-off.
This is critical for our shareholder presentation on Thursday.

Best regards,
Sarah Mitchell, CEO
Vertex Enterprise""",
        "is_vip": True
    },
    {
        "id": "email_seed_2",
        "sender": {"name": "Legal Counsel Office", "address": "contracts@lexpartners.com"},
        "subject": "Action Required: Client Master Services Agreement Sign-off",
        "receivedAt": (datetime.now() - timedelta(hours=2)).isoformat(),
        "body": """Hi Team,
The revised MSA for CloudSphere Systems is finalized and ready for executive signature.
Please complete the DocuSign envelope before Friday at 5:00 PM to initiate onboarding on time.
Let us know if there are any lingering indemnity clause questions.

Kind regards,
Arthur Vance, Senior Counsel""",
        "is_vip": False
    },
    {
        "id": "email_seed_3",
        "sender": {"name": "AWS Security Operations", "address": "no-reply-alerts@amazon.com"},
        "subject": "Security Notification: Root API Key Rotation Overdue",
        "receivedAt": (datetime.now() - timedelta(hours=5)).isoformat(),
        "body": """Warning: AWS account 849204910 has root access keys older than 90 days.
Please rotate these security credentials immediately to prevent unauthorized infrastructure changes.
Action required within 24 hours to comply with SOC2 baseline policies.

Amazon Web Services Security""",
        "is_vip": False
    },
    {
        "id": "email_seed_4",
        "sender": {"name": "DevTools Digest", "address": "deals@cloudtoolsweekly.io"},
        "subject": "Special Offer: 40% Off Annual Developer Subscriptions",
        "receivedAt": (datetime.now() - timedelta(hours=14)).isoformat(),
        "body": """Claim your 40% discount on all premium IDE plugins and cloud dev servers this week!
Use promo code BUILD2026 at checkout before the sale ends on Sunday midnight.
Click here to upgrade your team tier now.

To unsubscribe from promotional emails, click here.""",
        "is_vip": False
    },
    {
        "id": "email_seed_5",
        "sender": {"name": "Yamini K P (Project Lead)", "address": "yamini.kp@mepcoeng.ac.in"},
        "subject": "One-Line Summarizer: Architecture Review & Demo Preparation",
        "receivedAt": (datetime.now() - timedelta(days=1)).isoformat(),
        "body": """Hi Deekshana,
We should sync on our One-Line Email Summarizer project demo scheduled for Monday at 10:00 AM.
I have verified the IEEE SRS specifications, and we need to ensure the MongoDB Atlas connection and React UI are fully operational.
Please check the summarizer word count constraint and test the feedback rating module.

Regards,
Yamini K P
Mepco Schlenk Engineering College""",
        "is_vip": True
    },
    {
        "id": "email_seed_6",
        "sender": {"name": "Jira Notification", "address": "notifications@jira.atlassian.net"},
        "subject": "[Sprint-14] 3 tickets assigned for code review",
        "receivedAt": (datetime.now() - timedelta(days=2)).isoformat(),
        "body": """You have been requested for peer review on pull request #142 (TokenCrypto and Auth Controller).
Please review the changes and submit your approvals before the sprint retrospective on Friday afternoon.

Automated notification from Jira.""",
        "is_vip": False
    }
]

def seed_database_if_empty(db_manager):
    """Generates processed AI summaries and seeds database if empty."""
    if db_manager.count("emails") > 0:
        return

    user_id = "user_default"
    for email_data in SAMPLE_EMAILS:
        # 1. Clean and process
        subject = email_data["subject"]
        raw_body = email_data["body"]
        sender = email_data["sender"]

        # Summarization
        summary_text, modes = SummarizationEngine.generate_one_line_summary(subject, raw_body, max_words=20)
        keywords = NLPAnalyzer.extract_keywords(raw_body, subject, top_k=3)
        confidence = NLPAnalyzer.compute_confidence_score(raw_body, summary_text)
        deadline_text, due_iso, _ = Detector.detect_deadline(raw_body)
        action_items = Detector.extract_action_items(raw_body)
        category, cat_confidence = Categorizer.classify(subject, raw_body, sender["address"])
        priority_score, priority_reasons = Categorizer.compute_priority_score(
            category=category,
            subject=subject,
            body=raw_body,
            has_deadline=bool(deadline_text),
            is_vip_sender=email_data.get("is_vip", False)
        )
        sentiment = SentimentAnalyzer.analyze(raw_body)

        # 2. Store Email document
        email_doc = {
            "id": email_data["id"],
            "userId": user_id,
            "sender": sender,
            "subject": subject,
            "cleanedBody": raw_body.strip(),
            "receivedAt": email_data["receivedAt"],
            "read": False,
            "snoozedUntil": None
        }
        db_manager.insert_one("emails", email_doc)

        # 3. Store Summary document (REQ-9, REQ-10, REQ-14, REQ-17)
        summary_doc = {
            "id": f"summary_{email_data['id']}",
            "emailId": email_data["id"],
            "userId": user_id,
            "subject": subject,
            "senderName": sender["name"],
            "senderAddress": sender["address"],
            "receivedAt": email_data["receivedAt"],
            "oneLineSummary": summary_text,
            "wordCount": len(summary_text.split()),
            "modes": modes,
            "keywords": keywords,
            "category": category,
            "priorityScore": priority_score,
            "priorityReasons": priority_reasons,
            "confidenceScore": confidence,
            "confidenceLevel": "HIGH" if confidence >= 0.85 else ("MEDIUM" if confidence >= 0.55 else "LOW"),
            "needsReview": confidence < 0.55,
            "sentiment": sentiment,
            "deadlineText": deadline_text,
            "deadlineDue": due_iso,
            "actionItems": action_items,
            "userMarkedImportant": email_data.get("is_vip", False),
            "modelName": "OLES-DistilBART-Concise",
            "modelVersion": "v1.2",
            "feedback": None
        }
        db_manager.insert_one("summaries", summary_doc)
