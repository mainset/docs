---
description: Every route of msEmail's public API, with its permission and answer; API keys and permissions, pagination, idempotency and the error shape.
---

# API reference

**Base URL:** `https://api.mainset.io/email/v1`

- **JSON in and out**, with `Content-Type: application/json`. Fields are snake_case. Unknown fields
  are refused (`400 validation_failed`), so a typo fails loudly.
- **Dates** are ISO 8601, in UTC: `2026-12-21T10:00:00Z`.
- **Every response** has an `X-Request-Id` header: include it when reporting a problem.

## Authentication

Every request carries an API key:

```
Authorization: Bearer ms_ek_…
```

| Answer                      | When                                                     |
| --------------------------- | -------------------------------------------------------- |
| `401 api_key_required`      | No key                                                   |
| `401 invalid_api_key`       | A malformed, unknown or revoked key: all answer the same |
| `404 product_not_available` | The key's workspace doesn't have msEmail (early access)  |

## API keys and permissions

Keys are made in the console only: Email → API keys. Creating one asks you to confirm it's you, and
shows the key **once**; msEmail keeps only a keyed hash of it, so it can never be shown again. A
workspace can have up to 50 active keys (`403 api_key_limit_reached`). Revoking one takes effect
at once.

A key is `ms_ek_` and 43 characters. The prefix lets secret scanners find a key that leaked into
a repository: if one does, create a new key, switch your app to it, and revoke the old one.

Each key has a permission, and so does each role in the workspace:

| Permission | Can                                                                                           | Owner | Member | Key `full` | Key `sending` |
| ---------- | --------------------------------------------------------------------------------------------- | :---: | :----: | :--------: | :-----------: |
| `read`     | See emails, domains, suppressions, templates, webhooks (never a secret), contacts, broadcasts |   ✓   |   ✓    |     ✓      |               |
| `send`     | `POST /emails`, `POST /emails/batch`, cancel a scheduled email                                |   ✓   |        |     ✓      |       ✓       |
| `manage`   | Everything else                                                                               |   ✓   |        |     ✓      |               |

- **A `sending` key can be held to one domain:** its `from` must then be on that domain
  (`403 domain_not_allowed`). Deleting the domain deletes the keys held to it.
- **Missing the permission:** `403 permission_denied`, with `details.permission`.
- **Console only**, whatever the key: API keys and the audit log, settings and production access,
  sandbox recipients, usage. A leaked key can't make more keys or lift its own limits.

Give each app the least it needs: a `sending` key held to its domain for an app that only sends; a
`full` key for tools that manage domains, templates or contacts.

### Confirming it's you

In the console, a few actions ask for your passkey first: creating an API key, adding a webhook or
rotating its secret, asking for production access, and sending a broadcast. Without a fresh
confirmation, the answer is `401 step_up_required`, and the console asks you to confirm, then
sends the request again. Someone whose role can't do the action at all gets the `403` first.

Add a passkey before you need one: the account menu → **Security**.

## Ids

| Prefix  | Identifies  | Prefix | Identifies       |
| ------- | ----------- | ------ | ---------------- |
| `msg_`  | email       | `whk_` | webhook          |
| `dom_`  | domain      | `whd_` | webhook delivery |
| `ekey_` | API key     | `con_` | contact          |
| `sup_`  | suppression | `aud_` | audience         |
| `tpl_`  | template    | `top_` | topic            |
| `bro_`  | broadcast   |        |                  |

Webhook signing secrets are `whsec_…`. An id of another workspace answers as if it didn't exist:
`404 email_not_found`, `404 domain_not_found`…

## Pagination

Lists are newest first, a page at a time:

- `?limit=`: 1–100, default 50;
- `?cursor=`: the previous page's `next_cursor`.

The answer is `{ "<things>": [ … ], "next_cursor": "…" }`, and `next_cursor` is `null` on the
last page. A cursor that isn't one answers `400 invalid_cursor`.

```js
const MS_EMAIL = 'https://api.mainset.io/email/v1';
const headers = { authorization: `Bearer ${process.env.MS_EMAIL_API_KEY}` };

let cursor = null;
do {
  const url = new URL(`${MS_EMAIL}/suppressions`);
  url.searchParams.set('limit', '100');
  if (cursor) url.searchParams.set('cursor', cursor);

  const page = await fetch(url, { headers }).then((response) =>
    response.json(),
  );
  for (const suppression of page.suppressions) {
    console.log(suppression.email, suppression.reason);
  }
  cursor = page.next_cursor;
} while (cursor);
```

## Idempotency

`POST /emails` and `POST /emails/batch` take an `Idempotency-Key` header: 1–256 printable ASCII
characters, unique in the workspace, kept 30 days.

- The same key with the same request answers what the first did, with
  `Idempotent-Replayed: true`. Nothing is sent twice.
- The same key with another request answers `409 idempotency_key_reused`.

See [Sending](../02-guides/02-sending.md#idempotency).

## Errors

```json
{
  "error": {
    "code": "domain_not_verified",
    "message": "The from address must be on a verified domain of this workspace, or a subdomain of one"
  }
}
```

Branch on `code`; `message` is for people and may change. Some errors add `details`, such as
`details.issues` for `validation_failed`. Every code: [Errors and limits](./02-errors.md).

## Emails

| Route                     | Permission | Answers                                                                   |
| ------------------------- | ---------- | ------------------------------------------------------------------------- |
| `POST /emails`            | `send`     | `202 { id, status }`: `queued`, `scheduled` or `suppressed`               |
| `POST /emails/batch`      | `send`     | Up to 100 emails, as an array. `202 { data: [{ id, status }] }`, in order |
| `GET /emails`             | `read`     | `{ emails, next_cursor }`. `?status=`, `?tag=key:value`                   |
| `GET /emails/:id`         | `read`     | `{ email }`: with its recipients, events, and content while it's kept     |
| `POST /emails/:id/cancel` | `send`     | `200 { id, status: "cancelled" }`. Not `scheduled`: `409 not_cancellable` |

The fields, the checks and the statuses: [Sending](../02-guides/02-sending.md).

## Domains

| Route                      | Permission | Answers                                                                          |
| -------------------------- | ---------- | -------------------------------------------------------------------------------- |
| `GET /domains`             | `read`     | `{ domains, next_cursor }`                                                       |
| `POST /domains`            | `manage`   | `{ name }`. `201`, the domain, with the records to publish                       |
| `GET /domains/:id`         | `read`     | The domain                                                                       |
| `POST /domains/:id/verify` | `manage`   | Checks now; the domain. Once per 10 s per domain. An expired one: `409 conflict` |
| `DELETE /domains/:id`      | `manage`   | `204`. Keys held to it are deleted                                               |

A domain: `id`, `name`, `status`, `mail_from_domain`, `mail_from_status`, `dmarc_status`, `records`
(each `type`, `name`, `value`, `priority` on an MX, `purpose`, `required`, `status`), `created_at`,
`verified_at`. What each means: [Domains and DNS](../02-guides/01-domains.md).

## Suppressions

| Route                      | Permission | Answers                                                                 |
| -------------------------- | ---------- | ----------------------------------------------------------------------- |
| `GET /suppressions`        | `read`     | `{ suppressions, next_cursor }`. `?email=` looks one address up         |
| `POST /suppressions`       | `manage`   | `{ email }`. `201 { suppression }`, or `200` if it's suppressed already |
| `DELETE /suppressions/:id` | `manage`   | `204`. A `complaint` or an `unsubscribe`: `409 suppression_locked`      |

See [Suppressions](../02-guides/04-suppressions.md).

## Templates

| Route                   | Permission | Notes                             |
| ----------------------- | ---------- | --------------------------------- |
| `GET /templates`        | `read`     |                                   |
| `POST /templates`       | `manage`   | `{ name, subject, html?, text? }` |
| `GET /templates/:id`    | `read`     |                                   |
| `PATCH /templates/:id`  | `manage`   |                                   |
| `DELETE /templates/:id` | `manage`   |                                   |

See [Templates](../02-guides/05-templates.md).

## Webhooks

| Route                              | Permission | Notes                                                          |
| ---------------------------------- | ---------- | -------------------------------------------------------------- |
| `GET /webhooks`                    | `read`     | Never the secret                                               |
| `POST /webhooks`                   | `manage`   | `{ url, events }`. `201 { webhook, secret }`: the secret, once |
| `GET /webhooks/:id`                | `read`     |                                                                |
| `PATCH /webhooks/:id`              | `manage`   | `{ url?, events?, enabled? }`                                  |
| `DELETE /webhooks/:id`             | `manage`   |                                                                |
| `POST /webhooks/:id/rotate-secret` | `manage`   | The new secret, once. The old one stops at once                |
| `GET /webhooks/:id/deliveries`     | `read`     | Status, attempts, the last HTTP status, times                  |

See [Webhooks](../02-guides/06-webhooks.md).

## Contacts, audiences, topics

| Route                                           | Permission | Notes                                                                 |
| ----------------------------------------------- | ---------- | --------------------------------------------------------------------- |
| `GET /contacts`                                 | `read`     | `?audience_id=`, `?status=`, `?email=`                                |
| `POST /contacts`                                | `manage`   | `{ email, first_name?, last_name?, audience_ids?, topics?, consent }` |
| `GET /contacts/:id`                             | `read`     | With its consent                                                      |
| `PATCH /contacts/:id`                           | `manage`   | Name, audiences, topics                                               |
| `DELETE /contacts/:id`                          | `manage`   | Erases it                                                             |
| `GET /audiences`, `GET /audiences/:id`          | `read`     |                                                                       |
| `POST /audiences`                               | `manage`   | `{ name, double_opt_in }`                                             |
| `PATCH /audiences/:id`, `DELETE /audiences/:id` | `manage`   |                                                                       |
| `GET /topics`                                   | `read`     |                                                                       |
| `POST /topics`                                  | `manage`   | `{ name, description?, default_subscribed }`                          |
| `PATCH /topics/:id`, `DELETE /topics/:id`       | `manage`   |                                                                       |

See [Contacts, audiences and topics](../02-guides/07-contacts.md).

## Broadcasts

| Route                          | Permission | Notes                                                                     |
| ------------------------------ | ---------- | ------------------------------------------------------------------------- |
| `GET /broadcasts`              | `read`     |                                                                           |
| `POST /broadcasts`             | `manage`   | A draft                                                                   |
| `GET /broadcasts/:id`          | `read`     |                                                                           |
| `PATCH /broadcasts/:id`        | `manage`   | Drafts only                                                               |
| `DELETE /broadcasts/:id`       | `manage`   | Drafts only                                                               |
| `POST /broadcasts/:id/preview` | `read`     | `{ html, text }`, with sample values                                      |
| `POST /broadcasts/:id/test`    | `manage`   | `{ to }`: up to 5 sandbox recipients                                      |
| `POST /broadcasts/:id/send`    | `manage`   | `{ scheduled_at? }`                                                       |
| `POST /broadcasts/:id/cancel`  | `manage`   | A scheduled one, or what a sending one hasn't sent yet                    |
| `GET /broadcasts/:id/stats`    | `read`     | `recipients, sent, delivered, bounced, complained, unsubscribed, clicked` |

See [Broadcasts](../02-guides/08-broadcasts.md).

## In the console only

These are the console's, at `my.mainset.io/<workspace>/email`, and no API key can reach them:

| What                              | Owner | Member |
| --------------------------------- | :---: | :----: |
| API keys                          |   ✓   |        |
| The audit log: who changed what   |   ✓   |        |
| Sending level, limits and pause   |   ✓   | to see |
| Sender profile, production access |   ✓   | to see |
| Sandbox recipients                |   ✓   | to see |
| Usage                             |   ✓   |   ✓    |

The audit log lists actions and ids, never personal data.
