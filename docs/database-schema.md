# Database Schema (MongoDB)

```mermaid
erDiagram
    users ||--o{ email_accounts : owns
    users ||--o{ oauth_sessions : has
    users ||--|| preferences : configures
    email_accounts ||--o{ emails : syncs
    emails ||--|| summaries : "summarised as"
    summaries ||--o{ feedback : receives
    users ||--o{ engagement_logs : generates
    users ||--o{ delivery_logs : notified_by
    users ||--o{ security_audit_logs : audited_in
```

| Collection | Purpose | Key indexes | TTL |
|---|---|---|---|
| users | Profile + roles | email (unique) | – |
| email_accounts | Connected Gmail/Outlook, encrypted refresh token, sync cursors | (userId, provider, accountEmail) unique | – |
| oauth_sessions | App refresh-token sessions (hashed) | refreshTokenHash unique, userId | expiresAt (7 d) |
| emails | Cleaned email + attachment metadata + security flags | (userId, accountId, providerMessageId) unique; (userId, receivedAt); (userId, threadId); (userId, sender.address) | expireAt (30 d) |
| summaries | AI output, scores, model version | emailId unique; (userId, priorityScore); (userId, category); (userId, deadline); weighted text index | – |
| feedback | Ratings, corrections | (userId, summaryId), timestamp | – |
| preferences | VIP/muted senders, notification + learned weights | userId unique | – |
| delivery_logs | Notifications sent | (userId, deliveredAt) | expireAt (90 d) |
| engagement_logs | Opened/ignored/etc. for re-ranker | (userId, emailId) | expireAt (180 d) |
| security_audit_logs | Audit trail | (eventType, timestamp), userId, timestamp | – |
| system_config | Admin-editable settings | key unique | – |

## Design notes
- **Original email is never stored modified.** Only `cleanedBody` is kept; the original is fetched live via `providerMessageId`.
- **Refresh tokens** are AES-256-GCM encrypted (`TokenCrypto`) and never appear in a DTO.
- **Smart Search** uses one text index on `summaries`, which denormalises subject, sender and keywords so a single query covers all four fields.
- **Privacy Center**: deleting data = delete `emails` + `summaries` by `userId`; disconnect = set `connected=false` and clear the token.
