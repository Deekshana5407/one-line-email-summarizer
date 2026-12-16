"""
IMAP Email Fetcher for One-Line Email Summarizer.
Allows direct synchronization with Gmail using a 16-character Google App Password.
"""

import socket
import imaplib
import email
import email.message
from email.header import decode_header
from datetime import datetime
import re
from typing import List, Dict, Any, Tuple


def _decode_mime_words(s: str) -> str:
    """Decode encoded email header words like =?UTF-8?B?...?="""
    if not s:
        return ""
    try:
        decoded_fragments = decode_header(s)
        parts = []
        for fragment, encoding in decoded_fragments:
            if isinstance(fragment, bytes):
                encoding = encoding or "utf-8"
                try:
                    parts.append(fragment.decode(encoding, errors="replace"))
                except Exception:
                    parts.append(fragment.decode("latin1", errors="replace"))
            else:
                parts.append(str(fragment))
        return "".join(parts)
    except Exception:
        return str(s)


def _extract_body_from_email_message(msg: email.message.Message) -> str:
    """Extract plain text or fallback html body from email."""
    body = ""
    if msg.is_multipart():
        for part in msg.walk():
            content_type = part.get_content_type()
            content_disposition = str(part.get("Content-Disposition", ""))
            if "attachment" in content_disposition:
                continue
            if content_type == "text/plain":
                try:
                    payload = part.get_payload(decode=True)
                    if payload:
                        charset = part.get_content_charset() or "utf-8"
                        body = payload.decode(charset, errors="replace")
                        break
                except Exception:
                    pass
            elif content_type == "text/html" and not body:
                try:
                    payload = part.get_payload(decode=True)
                    if payload:
                        charset = part.get_content_charset() or "utf-8"
                        html_text = payload.decode(charset, errors="replace")
                        clean = re.sub(r"<[^>]+>", " ", html_text)
                        body = re.sub(r"\s+", " ", clean).strip()
                except Exception:
                    pass
    else:
        try:
            payload = msg.get_payload(decode=True)
            if payload:
                charset = msg.get_content_charset() or "utf-8"
                body = payload.decode(charset, errors="replace")
        except Exception:
            body = str(msg.get_payload())

    return body.strip()


def fetch_emails_via_imap(email_address: str, app_password: str, max_emails: int = 30) -> List[Dict[str, Any]]:
    """
    Connect to Gmail via IMAP SSL and retrieve the latest emails.
    Requires Google App Password (not standard account password).
    """
    cleaned_password = app_password.replace(" ", "").strip()
    cleaned_email = email_address.strip()

    try:
        mail = imaplib.IMAP4_SSL("imap.gmail.com", 993, timeout=8)
    except (TimeoutError, socket.timeout, OSError) as conn_err:
        raise ConnectionError(
            "Gmail IMAP connection timed out (Port 993 blocked). "
            "Your current Wi-Fi or campus network is blocking outbound mail port 993. "
            "To fix: 1) Switch your laptop to Mobile Hotspot, OR 2) Sign in with 'Continue with Google' (uses HTTPS port 443)."
        ) from conn_err

    try:
        mail.login(cleaned_email, cleaned_password)
    except ConnectionError:
        raise
    except Exception as e:
        raise ValueError(f"Gmail IMAP authentication failed: {str(e)}. Please ensure 2-Step Verification is on and use a 16-character Google App Password.")

    emails = []
    try:
        mail.select("INBOX", readonly=True)
        # Search for all messages, sorted by reverse date
        status, messages = mail.search(None, "ALL")
        if status != "OK" or not messages or not messages[0]:
            mail.logout()
            return []

        message_ids = messages[0].split()
        # Take latest max_emails
        recent_ids = message_ids[-max_emails:]
        recent_ids.reverse()

        for msg_id in recent_ids:
            try:
                res, data = mail.fetch(msg_id, "(RFC822)")
                if res != "OK" or not data or not data[0]:
                    continue

                raw_email = data[0][1]
                msg = email.message_from_bytes(raw_email)

                subject = _decode_mime_words(msg.get("Subject", "(No Subject)"))
                from_header = _decode_mime_words(msg.get("From", "Unknown"))
                date_header = msg.get("Date", "")

                # Parse sender name and email
                sender_name = from_header
                sender_email = from_header
                sender_match = re.search(r"^(.*?)\s*<([^>]+)>", from_header)
                if sender_match:
                    sender_name = sender_match.group(1).replace('"', '').strip()
                    sender_email = sender_match.group(2).strip()

                body = _extract_body_from_email_message(msg)

                emails.append({
                    "id": msg_id.decode("utf-8", errors="ignore"),
                    "subject": subject,
                    "sender_name": sender_name or "Unknown",
                    "sender_email": sender_email,
                    "date": date_header,
                    "body": body[:12000],  # send up to 12,000 chars for complete context
                    "source": "gmail_imap"
                })
            except Exception as e:
                continue

    finally:
        try:
            mail.close()
            mail.logout()
        except Exception:
            pass

    return emails
