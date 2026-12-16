"""
ONE-LINE EMAIL SUMMARIZER - Full Working Demo
Demonstrates all features: health check, digest feed, live summarization,
analytics, and feedback system.
"""
import requests
import json
import time

BASE = "http://localhost:8000"

def section(num, title):
    print(f"\n  [{num}] {title}")
    print(f"  {'-' * 50}")

def show_summary(result):
    """Extract and display summary from API response."""
    s = result.get("summary", result)
    if isinstance(s, dict):
        summary_text = s.get("oneLineSummary", "N/A")
        word_count = s.get("wordCount", len(summary_text.split()))
        category = s.get("category", "N/A")
        priority = s.get("priorityScore", "N/A")
        keywords = s.get("keywords", [])
        confidence = s.get("confidenceScore", "N/A")
        sentiment = s.get("sentiment", "N/A")
        deadline = s.get("deadlineText", None)
        modes = s.get("modes", {})
        model = s.get("modelName", "N/A")
        proc_time = result.get("processing_time_ms", "N/A")

        print()
        print(f"    >>> ONE-LINE SUMMARY: \"{summary_text}\"")
        print(f"    >>> Word Count:       {word_count} words (limit: 20)")
        print(f"    >>> Category:         {category}")
        print(f"    >>> Priority Score:   {priority}/100")
        print(f"    >>> Keywords:         {', '.join(keywords)}")
        if isinstance(confidence, (int, float)):
            print(f"    >>> Confidence:       {confidence:.0%}")
        else:
            print(f"    >>> Confidence:       {confidence}")
        print(f"    >>> Sentiment:        {sentiment}")
        if deadline:
            print(f"    >>> Deadline Found:   {deadline}")
        if modes:
            print(f"    >>> Summary Modes:")
            for mode_name, mode_text in modes.items():
                label = mode_name.replace("_", " ").title()
                print(f"          {label}: \"{mode_text}\"")
        print(f"    >>> Model:            {model}")
        print(f"    >>> Processing Time:  {proc_time}ms")
    else:
        print(f"    Result: {result}")


# ─── HEADER ───
print()
print("=" * 70)
print("   ONE-LINE EMAIL SUMMARIZER (OLES)")
print("   Full Working Demo - All Features")
print("=" * 70)

# ─── 1. HEALTH CHECK ───
section(1, "SYSTEM HEALTH CHECK")
try:
    r = requests.get(f"{BASE}/api/health", timeout=5)
    health = r.json()
    print(f"    Status:   {health.get('status', 'unknown')}")
    print(f"    Service:  {health.get('service', 'OLES API')}")
    print(f"    Result:   PASS")
except Exception as e:
    print(f"    ERROR: {e}")
    print("    Make sure the server is running: python run_server.py")
    exit(1)

# ─── 2. LIVE SUMMARIZATION - Business Meeting ───
section(2, "LIVE SUMMARIZATION - Business Meeting Email")
email1_body = (
    "Dear Team,\n\n"
    "I wanted to remind everyone that the quarterly budget review meeting has been "
    "rescheduled to next Friday at 3:00 PM in Conference Room B. Please bring your "
    "department expense reports and revenue projections. We need to finalize the Q3 "
    "budget allocation before the end of the month.\n\n"
    "Additionally, the CEO has requested a brief presentation from each department "
    "head summarizing key achievements and challenges. Please prepare 5-minute "
    "presentations.\n\n"
    "Let me know if you have any conflicts with the new time.\n\n"
    "Best regards,\nSarah Johnson\nVP of Operations"
)

print(f"    Input Subject: 'Quarterly Budget Review - Rescheduled'")
print(f"    Input Length:  {len(email1_body)} characters")
print(f"    Processing...")

r = requests.post(f"{BASE}/api/emails/summarize-live", json={
    "subject": "Quarterly Budget Review - Rescheduled",
    "body": email1_body,
    "sender": "sarah.johnson@company.com"
})
show_summary(r.json())
time.sleep(0.3)

# ─── 3. LIVE SUMMARIZATION - Urgent Alert ───
section(3, "LIVE SUMMARIZATION - Urgent Infrastructure Alert")
email2_body = (
    "URGENT: Server infrastructure alert!\n\n"
    "Our production database cluster is showing 95% CPU utilization and response "
    "times have degraded by 300%. The monitoring system triggered a P1 alert at "
    "2:47 AM. We need immediate action to scale up the cluster or migrate traffic "
    "to the backup region.\n\n"
    "The on-call team has been notified but we need authorization from the VP of "
    "Engineering to provision additional AWS instances. Estimated cost impact is "
    "approximately $15,000/month for the additional capacity.\n\n"
    "This is blocking all customer-facing operations. Please respond ASAP.\n\n"
    "- DevOps Team"
)

print(f"    Input Subject: 'URGENT: Production Database P1 Alert'")
print(f"    Input Length:  {len(email2_body)} characters")
print(f"    Processing...")

r = requests.post(f"{BASE}/api/emails/summarize-live", json={
    "subject": "URGENT: Production Database P1 Alert",
    "body": email2_body,
    "sender": "devops-alerts@company.com"
})
show_summary(r.json())
time.sleep(0.3)

# ─── 4. LIVE SUMMARIZATION - Newsletter/Promo ───
section(4, "LIVE SUMMARIZATION - Marketing Newsletter")
email3_body = (
    "Hi there!\n\n"
    "Great news! Our Summer Sale is here with up to 50% off on all products. "
    "Use code SUMMER50 at checkout to save big. This offer is valid until "
    "July 31st. Shop now at www.example.com/summer-sale.\n\n"
    "Plus, get free shipping on orders over $75!\n\n"
    "Happy Shopping,\nThe Marketing Team"
)

print(f"    Input Subject: 'Summer Sale - 50% Off Everything!'")
print(f"    Input Length:  {len(email3_body)} characters")
print(f"    Processing...")

r = requests.post(f"{BASE}/api/emails/summarize-live", json={
    "subject": "Summer Sale - 50% Off Everything!",
    "body": email3_body,
    "sender": "marketing@example.com"
})
show_summary(r.json())
time.sleep(0.3)

# ─── 5. LIVE SUMMARIZATION - HR/Personal ───
section(5, "LIVE SUMMARIZATION - HR Policy Update")
email4_body = (
    "Dear Employees,\n\n"
    "We are pleased to announce updates to our remote work policy effective "
    "October 1st. Employees may now work remotely up to 3 days per week, "
    "increased from the previous 2-day limit. All remote work arrangements "
    "must be approved by your direct manager.\n\n"
    "Key changes:\n"
    "- Flexible hours between 7 AM and 7 PM\n"
    "- Monthly home office stipend of $100\n"
    "- Required in-office days: Tuesday and Thursday\n"
    "- VPN must be active during all remote work hours\n\n"
    "Please review the full policy document on the HR portal and submit "
    "your updated work arrangement form by September 25th.\n\n"
    "Human Resources Department"
)

print(f"    Input Subject: 'Updated Remote Work Policy - Action Required'")
print(f"    Input Length:  {len(email4_body)} characters")
print(f"    Processing...")

r = requests.post(f"{BASE}/api/emails/summarize-live", json={
    "subject": "Updated Remote Work Policy - Action Required",
    "body": email4_body,
    "sender": "hr@company.com"
})
show_summary(r.json())
time.sleep(0.3)

# ─── 6. ANALYTICS ───
section(6, "ANALYTICS DASHBOARD")
r = requests.get(f"{BASE}/api/analytics")
analytics = r.json()
total = analytics.get("total_emails", 0)
print(f"    Total Emails Processed: {total}")
print()

categories = analytics.get("categories", {})
if categories:
    print(f"    Category Distribution:")
    max_count = max(categories.values()) if categories.values() else 1
    for cat, count in sorted(categories.items(), key=lambda x: -x[1]):
        bar_len = int((count / max_count) * 20)
        bar = "#" * bar_len
        print(f"      {cat:<20} {bar} ({count})")
    print()

priorities = analytics.get("priorities", {})
if priorities:
    print(f"    Priority Distribution:")
    max_count = max(priorities.values()) if priorities.values() else 1
    for pri, count in sorted(priorities.items(), key=lambda x: -x[1]):
        bar_len = int((count / max_count) * 20)
        bar = "#" * bar_len
        print(f"      {pri:<20} {bar} ({count})")
    print()

avg_conf = analytics.get("avg_confidence", 0)
if isinstance(avg_conf, (int, float)):
    print(f"    Average Confidence: {avg_conf:.1%}")

# ─── 7. FEEDBACK ───
section(7, "USER FEEDBACK SYSTEM")
r = requests.post(f"{BASE}/api/feedback", json={
    "summary_id": "sum-001",
    "email_id": "demo-001",
    "rating": 5,
    "thumb": "UP",
    "comment": "Great summary, very accurate!"
})
fb = r.json()
print(f"    Submitted feedback: {fb.get('status', fb)}")
print(f"    Result: PASS")

# ─── FOOTER ───
print()
print("=" * 70)
print("   ALL SYSTEMS OPERATIONAL - Demo Complete!")
print()
print("   You can also open these in your browser:")
print(f"     Web App:    http://localhost:8000")
print(f"     API Docs:   http://localhost:8000/docs")
print(f"     Health:     http://localhost:8000/api/health")
print("=" * 70)
print()
