---
description: The error shape, every error code by status, and the rate limits.
---

# Errors and limits

## Errors

Every error has the same shape:

```json
{
  "error": {
    "code": "invalid_credentials",
    "message": "Email or password is incorrect"
  }
}
```

Branch on `code`; `message` is for people and may change. Every response has an `X-Request-Id`
header: include it when reporting a problem.

| Status | Codes                                                                                                                                                       |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 400    | `validation_failed` (with `details.issues[]`), `invalid_json`, `weak_password`, `invalid_grant`, `invalid_request`, `invalid_token`, `invalid_redirect_uri` |
| 401    | `invalid_credentials`, `invalid_token` (missing, invalid or expired: refresh), `api_key_required`, `invalid_api_key`                                        |
| 403    | `email_not_verified`, `user_disabled`, `method_disabled`, `origin_not_allowed`                                                                              |
| 404    | `app_not_found`, `user_not_found`, `session_not_found`, `unknown_provider`, `route_not_found`                                                               |
| 409    | `email_taken` (only when the app doesn't require verification)                                                                                              |
| 413    | `payload_too_large`                                                                                                                                         |
| 429    | `too_many_requests`, with `Retry-After` and `details.retry_after_seconds`                                                                                   |
| 500    | `internal_error`                                                                                                                                            |

Sign-in answers `invalid_credentials` alike for an unknown email and a wrong password, and takes
the same time for both.

## Rate limits

| What                  | Limit                                                             |
| --------------------- | ----------------------------------------------------------------- |
| Sign-up               | 20 per hour per IP                                                |
| Sign-in               | 50 per 15 min per IP; 10 per 15 min per account (existing or not) |
| Password reset emails | 10 per hour per IP; 3 per hour per account                        |
| Verification emails   | 5 per hour per user                                               |
| Confirming a link     | 30 per 15 min per IP                                              |
| Token endpoint        | 300 per 15 min per IP                                             |
| Social sign-in        | 60 per 15 min per IP                                              |

From your backend, [forward the user's IP](../01-getting-started/01-quickstart.md#from-your-backend-forward-the-users-ip),
or every user counts as your server.
