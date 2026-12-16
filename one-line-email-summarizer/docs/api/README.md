# REST API (implemented so far)

Auth (Phase 3, dev profile only): send `X-Dev-User: <id>` (default `dev-user`) and optionally `X-Dev-Admin: true`. Real JWT arrives in Phase 4.

| Method | Path | Description |
|---|---|---|
| GET | /api/emails?page&size&sort=priority\|attention\|date | Smart digest (snoozed hidden) |
| GET | /api/emails/{id} | Email detail + summary; marks read |
| POST | /api/emails/{id}/important | Toggle "important" |
| POST | /api/emails/{id}/snooze  `{"until":"ISO-8601"}` | Snooze |
| DELETE | /api/emails/{id}/snooze | Un-snooze |
| GET | /api/summaries/{emailId} | Summary only |
| POST | /api/feedback | 201; needs >=1 of helpful/rating/comment/correctedSummary/correctedCategory |
| GET/PUT | /api/preferences | VIP / muted / domains / notifications |
| GET | /api/deadlines?limit | Upcoming deadlines with remaining time |
| GET | /api/actions?limit | Flattened action items |

Errors: `{timestamp,status,error,message,path,fieldErrors?}`.
