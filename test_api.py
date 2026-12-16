import urllib.request
import json

payload = {
    "subject": "Urgent: Project Review Demo Scheduled for Monday",
    "body": "Good morning Deekshana, Please make sure the project prototype is tested before tomorrow 5 PM. We must present the One-Line Email Summarizer demo to the college review panel.",
    "sender_name": "Yamini K P",
    "sender_email": "yamini@mepcoeng.ac.in",
    "is_vip": True,
    "max_words": 20
}

req = urllib.request.Request(
    "http://localhost:8000/api/emails/summarize-live",
    data=json.dumps(payload).encode("utf-8"),
    headers={"Content-Type": "application/json"}
)

with urllib.request.urlopen(req) as resp:
    res = json.loads(resp.read().decode())
    print("API SUCCESS:")
    print("Summary:", res["summary"]["oneLineSummary"])
    print("Word Count:", res["summary"]["wordCount"])
    print("Category:", res["summary"]["category"])
    print("Priority Score:", res["summary"]["priorityScore"])
    print("Keywords:", res["summary"]["keywords"])
    print("Deadline:", res["summary"]["deadlineText"])
    print("Confidence:", res["summary"]["confidenceScore"])
