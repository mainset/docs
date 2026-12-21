---
description: The error shape, every msEmail error code by status with what to do about it, the limits and the rate limits.
---

# Errors and limits

## Errors

Every error has the same shape:

```json
{
  "error": {
    "code": "recipient_not_allowed",
    "message": "In the sandbox, a workspace sends only to its confirmed sandbox recipients",
    "details": { "fields": ["to.0"] }
  }
}
```

Branch on `code`; `message` is for people and may change. `details` is there when there's more to
say. Every response has an `X-Request-Id` header: include it when reporting a problem.

### 400 Bad Request

Fix the request; sending it again as it is fails the same way.

| Code                | Means                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------ |
| `validation_failed` | A field breaks a rule, or isn't a field at all. `details.issues[]`: `{ path, code, message }` for each |
| `invalid_json`      | The body isn't valid JSON                                                                              |
| `invalid_request`   | The request can't be done as asked; `message` says why                                                 |
| `invalid_cursor`    | Not a cursor msEmail gave: pass `next_cursor` as it came                                               |
| `invalid_period`    | A usage period that isn't days (`YYYY-MM-DD`), runs backwards, or is over 366 days                     |

### 401 Unauthorized

| Code                    | Means, and what to do                                                                         |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| `api_key_required`      | No `Authorization: Bearer ms_ek_…` header                                                     |
| `invalid_api_key`       | The key is malformed, unknown or revoked. Check your app's secret; create a new key if needed |
| `access_token_required` | In the console: you're signed out. Sign in again                                              |
| `invalid_token`         | In the console: your session expired. Sign in again                                           |
| `step_up_required`      | In the console: confirm it's you with your passkey, and the console sends the request again   |

Failed authentications are limited per IP: see [Rate limits](#rate-limits).

### 403 Forbidden

| Code                              | Means, and what to do                                                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `permission_denied`               | The key, or your role, lacks the permission in `details.permission`. Use a `full` key, or ask an owner                               |
| `domain_not_allowed`              | The key is held to another domain than `from`'s; or, when adding a domain, it's one of mainset's own                                 |
| `sending_paused`                  | The workspace's sending is paused: Email → Settings says why. See [paused sending](../02-guides/03-sending-levels.md#paused-sending) |
| `recipient_not_allowed`           | In the sandbox, a recipient isn't a confirmed sandbox recipient. `details.fields` says which: `["to.1"]`                             |
| `broadcasts_not_enabled`          | Broadcasts aren't enabled for the workspace yet: mainset enables them after a review                                                 |
| `api_key_limit_reached`           | 50 active keys: revoke one first                                                                                                     |
| `domain_limit_reached`            | 10 domains, failed and expired ones included: delete one first                                                                       |
| `webhook_limit_reached`           | 10 webhooks: delete one first                                                                                                        |
| `sandbox_recipient_limit_reached` | 10 sandbox recipients: remove one first                                                                                              |

### 404 Not Found

| Code                                                              | Means                                                                             |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `product_not_available`                                           | The workspace doesn't have msEmail: it's in early access, for selected workspaces |
| `workspace_not_found`                                             | In the console: no such workspace, or you're not a member of it                   |
| `email_not_found`, `domain_not_found`, `suppression_not_found`, … | No such id in this workspace. Emails are kept 30 days                             |
| `route_not_found`                                                 | No such endpoint: check the method and the path                                   |

### 409 Conflict

| Code                     | Means, and what to do                                                                                  |
| ------------------------ | ------------------------------------------------------------------------------------------------------ |
| `idempotency_key_reused` | This `Idempotency-Key` went with another request. Use a new key for a new email                        |
| `domain_taken`           | Another workspace has verified this domain, or is verifying it; or your workspace has it already       |
| `not_cancellable`        | The email isn't `scheduled` any more: it's on its way, or was cancelled                                |
| `suppression_locked`     | A `complaint` or `unsubscribe` suppression: only the person can undo it                                |
| `conflict`               | The state doesn't allow it, such as verifying an expired domain, or asking for production access twice |

### 413 Payload Too Large

`payload_too_large`: the body is too large. A batch is at most 5 MB, and an email's `html` and
`text` together at most 512 KiB.

### 422 Unprocessable Content

| Code                        | Means, and what to do                                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `domain_not_verified`       | `from` isn't on a verified domain of the workspace. Verify it, or check its status: it may have failed later |
| `template_variable_missing` | The template uses variables the send didn't give: `details.variables` lists them                             |
| `unsafe_link`               | A link in the content is known to be malicious, or the content links to more than 500 hosts                  |
| `sender_profile_required`   | Broadcasts need your company's name and postal address: Email → Settings                                     |

### 429 Too Many Requests

Every `429` has a `Retry-After` header and `details.retry_after_seconds`: try again after that,
with the same `Idempotency-Key`.

| Code                    | Means                                                                                                 |
| ----------------------- | ----------------------------------------------------------------------------------------------------- |
| `sending_rate_exceeded` | The workspace's per-second limit. Wait a second                                                       |
| `daily_quota_exceeded`  | The workspace's daily limit, in recipients over the last 24 hours. Queue the email, and send it later |
| `too_many_requests`     | One of the API's [rate limits](#rate-limits)                                                          |

### 500 and 503

| Code                       | Means, and what to do                                                                                          |
| -------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `internal_error`           | Something went wrong on our side. Retry with the same `Idempotency-Key`; report the `X-Request-Id` if it lasts |
| `relay_unavailable`        | msEmail couldn't reach the relay to add, check or delete a domain. Try again shortly                           |
| `system_email_unavailable` | The sandbox recipient's confirmation email can't be sent right now; nothing was added. Try again later         |
| `auth_unavailable`         | In the console: your session can't be checked right now. Try again shortly                                     |

Sending never waits for the relay: an accepted email waits in msEmail's queue until the relay takes
it.

## Limits

| What                                     | Limit                                |
| ---------------------------------------- | ------------------------------------ |
| Recipients per email (`to`, `cc`, `bcc`) | 50                                   |
| `reply_to`                               | 10 addresses                         |
| `html` and `text` together               | 512 KiB                              |
| `subject`                                | 998 characters                       |
| Headers, tags                            | 10 each                              |
| `scheduled_at`                           | 30 days ahead                        |
| A batch                                  | 100 emails, 5 MB                     |
| `Idempotency-Key`                        | 256 characters, kept 30 days         |
| Domains per workspace                    | 10, failed and expired ones included |
| API keys per workspace                   | 50 active                            |
| Webhooks per workspace                   | 10                                   |
| Templates per workspace                  | 200                                  |
| Template variables per send              | 50, each up to 2,000 characters      |
| Sandbox recipients per workspace         | 10                                   |

What a workspace may send (recipients per day and per second) is its sending level's: see
[Sending levels and limits](../02-guides/03-sending-levels.md).

## Rate limits

| What                        | Limit                         |
| --------------------------- | ----------------------------- |
| Requests                    | 600 a minute per API key      |
| Failed authentications      | 60 per 15 minutes per IP      |
| Changes in the console      | 120 per 15 minutes per person |
| Checking a domain           | once per 10 s per domain      |
| Sandbox confirmation emails | 20 a day per workspace        |
