"""
Gmail Integration Service for One-Line Email Summarizer.
Uses Google OAuth2 to authenticate users and fetch their Gmail messages.
"""

import os
import base64
import json
import logging
from datetime import datetime
from typing import List, Dict, Any, Optional, Tuple

from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger("oles.gmail")

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET", "")
GOOGLE_REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI", "http://localhost:8000/api/auth/google/callback")
SCOPES = [
    "https://www.googleapis.com/auth/gmail.readonly",
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile",
    "openid"
]


def is_gmail_configured() -> bool:
    """Check if Google OAuth2 credentials are configured."""
    return bool(
        GOOGLE_CLIENT_ID
        and GOOGLE_CLIENT_SECRET
        and "REPLACE" not in GOOGLE_CLIENT_ID
        and "REPLACE" not in GOOGLE_CLIENT_SECRET
    )


def get_google_auth_url(state: str = "") -> str:
    """Generate Google OAuth2 authorization URL."""
    if not is_gmail_configured():
        return ""

    params = {
        "client_id": GOOGLE_CLIENT_ID,
        "redirect_uri": GOOGLE_REDIRECT_URI,
        "response_type": "code",
        "scope": " ".join(SCOPES),
        "access_type": "offline",
        "prompt": "consent",
        "state": state
    }

    query = "&".join(f"{k}={v}" for k, v in params.items())
    return f"https://accounts.google.com/o/oauth2/v2/auth?{query}"


def exchange_code_for_tokens(code: str) -> Optional[Dict[str, Any]]:
    """Exchange authorization code for access and refresh tokens."""
    import urllib.request
    import urllib.parse

    data = urllib.parse.urlencode({
        "code": code,
        "client_id": GOOGLE_CLIENT_ID,
        "client_secret": GOOGLE_CLIENT_SECRET,
        "redirect_uri": GOOGLE_REDIRECT_URI,
        "grant_type": "authorization_code"
    }).encode()

    try:
        req = urllib.request.Request(
            "https://oauth2.googleapis.com/token",
            data=data,
            headers={"Content-Type": "application/x-www-form-urlencoded"}
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            return json.loads(response.read().decode())
    except Exception as e:
        logger.error(f"Token exchange failed: {e}")
        return None


def refresh_access_token(refresh_token: str) -> Optional[str]:
    """Refresh an expired access token."""
    import urllib.request
    import urllib.parse

    data = urllib.parse.urlencode({
        "refresh_token": refresh_token,
        "client_id": GOOGLE_CLIENT_ID,
        "client_secret": GOOGLE_CLIENT_SECRET,
        "grant_type": "refresh_token"
    }).encode()

    try:
        req = urllib.request.Request(
            "https://oauth2.googleapis.com/token",
            data=data,
            headers={"Content-Type": "application/x-www-form-urlencoded"}
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            result = json.loads(response.read().decode())
            return result.get("access_token")
    except Exception as e:
        logger.error(f"Token refresh failed: {e}")
        return None


def get_user_info(access_token: str) -> Optional[Dict[str, str]]:
    """Get Google user profile info."""
    import urllib.request

    try:
        req = urllib.request.Request(
            "https://www.googleapis.com/oauth2/v2/userinfo",
            headers={"Authorization": f"Bearer {access_token}"}
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            return json.loads(response.read().decode())
    except Exception as e:
        logger.error(f"Failed to get user info: {e}")
        return None


def fetch_gmail_messages(access_token: str, max_results: int = 20, query: str = "") -> List[Dict[str, Any]]:
    """
    Fetch emails from user's Gmail inbox via the Gmail API.
    Returns a list of parsed email dicts with subject, sender, body, date.
    """
    import urllib.request
    import urllib.parse

    messages = []

    try:
        # Step 1: List message IDs
        params = {"maxResults": max_results}
        if query:
            params["q"] = query
        else:
            params["q"] = "in:inbox"

        url = f"https://gmail.googleapis.com/gmail/v1/users/me/messages?{urllib.parse.urlencode(params)}"
        req = urllib.request.Request(url, headers={"Authorization": f"Bearer {access_token}"})

        with urllib.request.urlopen(req, timeout=15) as response:
            data = json.loads(response.read().decode())

        message_list = data.get("messages", [])
        if not message_list:
            return []

        # Step 2: Fetch each message's full content
        for msg_ref in message_list[:max_results]:
            msg_id = msg_ref["id"]
            try:
                msg_url = f"https://gmail.googleapis.com/gmail/v1/users/me/messages/{msg_id}?format=full"
                msg_req = urllib.request.Request(msg_url, headers={"Authorization": f"Bearer {access_token}"})

                with urllib.request.urlopen(msg_req, timeout=10) as msg_response:
                    msg_data = json.loads(msg_response.read().decode())

                parsed = _parse_gmail_message(msg_data)
                if parsed:
                    messages.append(parsed)
            except Exception as e:
                logger.warning(f"Failed to fetch message {msg_id}: {e}")
                continue

    except Exception as e:
        logger.error(f"Gmail API list messages failed: {e}")

    return messages


def _parse_gmail_message(msg_data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """Parse a Gmail API message response into a clean email dict."""
    try:
        headers = msg_data.get("payload", {}).get("headers", [])
        header_dict = {h["name"].lower(): h["value"] for h in headers}

        subject = header_dict.get("subject", "(No Subject)")
        sender_raw = header_dict.get("from", "Unknown")
        date_str = header_dict.get("date", "")
        message_id = msg_data.get("id", "")

        # Parse sender name and email
        sender_name, sender_email = _parse_sender(sender_raw)

        # Extract body text
        body = _extract_body(msg_data.get("payload", {}))

        # Parse date
        received_at = _parse_date(date_str)

        return {
            "gmail_id": message_id,
            "subject": subject,
            "sender_name": sender_name,
            "sender_email": sender_email,
            "body": body,
            "received_at": received_at,
            "snippet": msg_data.get("snippet", ""),
            "label_ids": msg_data.get("labelIds", []),
            "thread_id": msg_data.get("threadId", "")
        }
    except Exception as e:
        logger.warning(f"Failed to parse message: {e}")
        return None


def _parse_sender(sender_raw: str) -> Tuple[str, str]:
    """Parse 'John Doe <john@example.com>' into (name, email)."""
    import re
    match = re.match(r'^"?([^"<]*)"?\s*<([^>]+)>', sender_raw)
    if match:
        return match.group(1).strip(), match.group(2).strip()

    if "@" in sender_raw:
        return sender_raw.split("@")[0], sender_raw.strip()

    return sender_raw.strip(), "unknown@email.com"


def _extract_body(payload: Dict[str, Any]) -> str:
    """Extract plain text body from Gmail payload (handles multipart)."""
    body_text = ""

    mime_type = payload.get("mimeType", "")

    if mime_type == "text/plain":
        data = payload.get("body", {}).get("data", "")
        if data:
            body_text = base64.urlsafe_b64decode(data).decode("utf-8", errors="replace")
    elif mime_type.startswith("multipart/"):
        parts = payload.get("parts", [])
        for part in parts:
            part_mime = part.get("mimeType", "")
            if part_mime == "text/plain":
                data = part.get("body", {}).get("data", "")
                if data:
                    body_text = base64.urlsafe_b64decode(data).decode("utf-8", errors="replace")
                    break
            elif part_mime.startswith("multipart/"):
                body_text = _extract_body(part)
                if body_text:
                    break
    else:
        # Fallback: try body data directly
        data = payload.get("body", {}).get("data", "")
        if data:
            body_text = base64.urlsafe_b64decode(data).decode("utf-8", errors="replace")

    return body_text.strip()


def _parse_date(date_str: str) -> str:
    """Parse email date string into ISO format."""
    from email.utils import parsedate_to_datetime
    try:
        dt = parsedate_to_datetime(date_str)
        return dt.isoformat()
    except Exception:
        return datetime.now().isoformat()
