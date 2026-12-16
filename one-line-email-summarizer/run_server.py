"""
One-Line Email Summarizer – Standalone Runner
Starts the FastAPI server (Backend + AI Summarizer + React UI)
"""

import sys
import os
import uvicorn

# Add ai-service to Python sys.path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
AI_SERVICE_DIR = os.path.join(BASE_DIR, "ai-service")
if AI_SERVICE_DIR not in sys.path:
    sys.path.insert(0, AI_SERVICE_DIR)

if __name__ == "__main__":
    port = int(os.getenv("PORT", "8000"))
    print("\n" + "=" * 70)
    print("  ONE-LINE EMAIL SUMMARIZER (OLES)")
    print("  Software Engineering Project - IEEE 830 Specification")
    print("=" * 70)
    print(f"  * Web Application (React UI): http://localhost:{port}")
    print(f"  * Interactive API Docs:        http://localhost:{port}/docs")
    print(f"  * MongoDB & Service Health:    http://localhost:{port}/api/health")
    print("=" * 70 + "\n")

    uvicorn.run("app.main:app", host="127.0.0.1", port=port, reload=False)
