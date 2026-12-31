---
description: Every route of msEmail's public API, with its permission and answer; API keys and permissions, pagination, idempotency and the error shape.
---

# API reference

**Base URL:** `https://api.mainset.io/email/v1`

- **JSON in and out**, with `Content-Type: application/json`, in UTF-8. Fields are snake_case.
  Unknown fields are refused (`400 validation_failed`), so a typo fails loudly.
- **A body** is at most 1 MB, or 5 MB for `POST /emails/batch` (`413 payload_too_large`).
- **Dates** are ISO 8601, in UTC: `2026-12-21T10:00:00Z`.
- **Every response** has an `X-Request-Id` header: include it when reporting a problem.

## Authentication

Every request carries an API key:

```
Authorization: Bearer ms_ek_…
```

| Answer                         | When                                                                                                                      |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `401 api_key_required`         | No key                                                                                                                    |
| `401 invalid_api_key`          | A malformed, unknown or revoked key: all answer the same                                                                  |
| `403 ip_not_allowed`           | The key works only from [your servers' addresses](#only-from-your-own-servers), and the call came from another one        |
| `403 api_key_suspended`        | The key [suddenly sent too much](../02-guides/03-sending-levels.md#a-key-that-suddenly-sends-too-much), and was suspended |
| `403 owner_email_not_verified` | No owner of the key's workspace has a confirmed email: confirm yours in the console                                       |
| `404 product_not_available`    | The key's workspace can't use msEmail                                                                                     |

## API keys and permissions

Keys are made in the console only: Email → API keys. Creating one takes a confirmed email
(`403 email_not_verified`), asks you to confirm it's you, and shows the key **once**; msEmail keeps
only a keyed hash of it, so it can never be shown again. A workspace can have up to 50 active keys
(`403 api_key_limit_reached`). Revoking one takes effect at once.

If someone else had signed up with your address, and you took the account over (by resetting its
password, by setting a new one with the confirmation link, or with Google), the workspace's keys
from before that are revoked, since they may be in someone else's hands. Create new ones. Webhooks
from before that are [disabled](../02-guides/06-webhooks.md#retries), and scheduled emails and
broadcasts are [cancelled](../02-guides/02-sending.md#scheduling).

A key is `ms_ek_` and 43 characters. The prefix lets secret scanners find a key that leaked into
a repository: if one does, create a new key, switch your app to it, and revoke the old one.

Each key has a permission, and so does each role in the workspace:

| Permission | Can                                                                                                  | Owner | Member | Key `full` | Key `sending` |
| ---------- | ---------------------------------------------------------------------------------------------------- | :---: | :----: | :--------: | :-----------: |
| `read`     | See emails, domains, suppressions, templates, webhooks (never a secret), contacts, broadcasts, usage |   ✓   |   ✓    |     ✓      |               |
| `send`     | `POST /emails`, `POST /emails/batch`, cancel a scheduled email                                       |   ✓   |        |     ✓      |       ✓       |
| `manage`   | Everything else                                                                                      |   ✓   |        |     ✓      |               |

- **A `sending` key can be held to one domain:** its `from` must then be on that domain
  (`403 domain_not_allowed`). Deleting the domain deletes the keys held to it.
- **A `full` key sends broadcasts only if an owner allowed it** when they created it
  (`403 broadcast_key_required`): see
  [Send with an API key](../02-guides/08-broadcasts.md#send-with-an-api-key).
- **Missing the permission:** `403 permission_denied`, with `details.permission`.
- **Console only**, whatever the key: API keys and the audit log, settings and production access,
  sandbox recipients. A leaked key can't make more keys or lift its own limits.

> [!IMPORTANT]
> Give each app the least it needs. An app that sends gets a `sending` key, held to its domain. A
> `full` key also reads and changes your contacts, domains and webhooks: keep it for tools that
> manage those, and out of your app. Let a key send broadcasts only if its app does.

### What you choose for a key

| Option                       | For                   | You can choose                                                                | If you leave it          |
| ---------------------------- | --------------------- | ----------------------------------------------------------------------------- | ------------------------ |
| Domain                       | `sending`             | One domain it sends from                                                      | Any verified domain      |
| Can send broadcasts          | `full`                | Yes or no                                                                     | No                       |
| How long its broadcasts wait | A key that sends them | [1 hour, 15 minutes, no wait](../02-guides/08-broadcasts.md#the-wait)         | 1 hour                   |
| Only from these addresses    | Every key             | Up to 20 addresses or ranges: [your own servers](#only-from-your-own-servers) | It works from everywhere |

**None of them can be changed later.** To change one, create a new key, switch your app to it, and revoke
the old one. A key from before the last two options existed works from everywhere, and if it may send
broadcasts, they wait 1 hour.

### Only from your own servers

Does your app run on servers with a fixed address? Give these addresses when you create its key, and the
key works only from there. It's one more protection for a key that leaks, not instead of the others: keep the
key secret, and revoke it if anybody else may have it.

- **An address or a range on each line,** 20 at most, IPv4 or IPv6: `203.0.113.7`, `203.0.113.0/24`,
  `2001:db8:12::/48`. A range is at most a `/16`, or a `/32` for IPv6.
- **The public address your server calls from,** not the one it has in its own network (`10.…`,
  `192.168.…`): those are refused.
- **IPv4 and IPv6:** a server with both may call from either. Give both.

The addresses on this page are examples, from ranges reserved for documentation, and are refused too: put
your own in their place.

From any other address, every call answers `403 ip_not_allowed`, whatever it asks for, and nothing is read,
sent or changed. `details.ip` is the address the call came from:

```json
{
  "error": {
    "code": "ip_not_allowed",
    "message": "This API key works only from the addresses its owner gave it, and this call came from 198.51.100.24. If your server has moved, make a new key in the console",
    "details": { "ip": "198.51.100.24" }
  }
}
```

**When your server moves,** create a key for the new address first, then switch, then revoke the old one.

**Leave it empty** where nothing has a fixed address of its own: on most serverless platforms, and in GitHub
Actions on GitHub's own runners.

### Confirming it's you

In the console, a few actions ask for your passkey first: creating an API key or resuming a
suspended one, adding, changing or deleting a webhook or rotating its secret, asking for production
access or broadcasts, resuming paused sending, and sending a broadcast. Without a fresh confirmation,
the answer is `401 step_up_required`, and the console asks you to confirm, then sends the request
again. A confirmation counts only in the workspace you made it in. Someone whose role can't do the
action at all gets the `403` first.

Add a passkey before you need one: the account menu → **Security**
([Passkeys and step-up](/en/docs/ms-secrets/guides/passkeys-and-step-up)).

## Ids

| Prefix  | Identifies  | Prefix | Identifies        |
| ------- | ----------- | ------ | ----------------- |
| `msg_`  | email       | `whk_` | webhook           |
| `dom_`  | domain      | `whd_` | webhook delivery  |
| `ekey_` | API key     | `con_` | contact           |
| `sup_`  | suppression | `aud_` | audience          |
| `tpl_`  | template    | `top_` | topic             |
| `bro_`  | broadcast   | `sbx_` | sandbox recipient |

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

| Route                     | Permission | Answers                                                                               |
| ------------------------- | ---------- | ------------------------------------------------------------------------------------- |
| `POST /emails`            | `send`     | `202 { id, status }`: `queued`, `scheduled` or `suppressed`                           |
| `POST /emails/batch`      | `send`     | 1–100 emails, as an array, all or nothing. `202 { data: [{ id, status }] }`, in order |
| `GET /emails`             | `read`     | `{ emails, next_cursor }`. `?status=`, `?tag=key:value`                               |
| `GET /emails/:id`         | `read`     | `{ email }`: with its recipients, events, and content while it's kept                 |
| `POST /emails/:id/cancel` | `send`     | `200 { id, status: "cancelled" }`. Not `scheduled`: `409 not_cancellable`             |

- An email sent here is transactional: only suppressions of scope `all` leave a recipient out.
- **A batch** counts as one request for the per-second limit, and every recipient for the daily
  one. A refused email is named by its index: an issue `path` such as `[1].to`, or
  `details.index`. See [Batches](../02-guides/02-sending.md#batches).

The fields, the checks and the statuses: [Sending](../02-guides/02-sending.md).

## Domains

| Route                             | Permission | Answers                                                                                  |
| --------------------------------- | ---------- | ---------------------------------------------------------------------------------------- |
| `GET /domains`                    | `read`     | `{ domains, next_cursor }`                                                               |
| `POST /domains`                   | `manage`   | `{ name }`. `201`, the domain, with the records to publish                               |
| `GET /domains/:id`                | `read`     | The domain                                                                               |
| `POST /domains/:id/verify`        | `manage`   | Checks now; the domain. Once per 10 s per domain. A failed one starts over               |
| `DELETE /domains/:id`             | `manage`   | `204`. Its link domain goes, and keys held to it are deleted                             |
| `PUT /domains/:id/link-domain`    | `manage`   | `{ subdomain }`. The domain: sets its link domain, replaces it, or checks it now         |
| `DELETE /domains/:id/link-domain` | `manage`   | `204`. Links in email already sent stop working. `404 link_domain_not_found` without one |

A domain: `id`, `name`, `status`, `mail_from_domain`, `mail_from_status`, `dmarc_status`, `records`
(each `type`, `name`, `value`, `priority` on an MX, `purpose`, `required`, `status`), `link_domain`
(`null`, or `host`, `status`, `failure`), `created_at`, `verified_at`. What each means: [Domains and DNS](../02-guides/01-domains.md). When the relay can't
be reached, the answer is `503 relay_unavailable`: try again.

## Suppressions

| Route                      | Permission | Answers                                                                                                                             |
| -------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `GET /suppressions`        | `read`     | `{ suppressions, next_cursor }`. `?email=` looks one address up                                                                     |
| `POST /suppressions`       | `manage`   | `{ email }`: reason `manual`, scope `all`. `201 { suppression }`, or `200` if it's suppressed in `all` already                      |
| `DELETE /suppressions/:id` | `manage`   | `204`. A `complaint` or an `unsubscribe`: `409 suppression_locked`. SES not answering: `503 relay_unavailable`, and nothing changes |

A suppression: `id`, `email`, `scope` (`all` or `broadcast`), `reason`, `message_id`, `is_removable` (whether it can be
deleted), `created_at`.
One address can have two, one per scope. See [Suppressions](../02-guides/04-suppressions.md).

## Templates

| Route                   | Permission | Answers                                                                             |
| ----------------------- | ---------- | ----------------------------------------------------------------------------------- |
| `GET /templates`        | `read`     | `{ templates, next_cursor }`, without `html` and `text`                             |
| `POST /templates`       | `manage`   | `{ name, subject, html?, text? }`. `201 { template }`                               |
| `GET /templates/:id`    | `read`     | `{ template }`                                                                      |
| `PATCH /templates/:id`  | `manage`   | `{ name?, subject?, html?, text? }`. `{ template }`. `null` clears `html` or `text` |
| `DELETE /templates/:id` | `manage`   | `204`. Emails sent with it keep their content                                       |

A template: `id`, `name`, `subject`, `html`, `text`, `variables`, `created_at`, `updated_at`. See
[Templates](../02-guides/05-templates.md).

## Webhooks

| Route                              | Permission | Answers                                                                                |
| ---------------------------------- | ---------- | -------------------------------------------------------------------------------------- |
| `GET /webhooks`                    | `read`     | `{ webhooks, next_cursor }`. Never the secret                                          |
| `POST /webhooks`                   | `manage`   | `{ url, events }`. `201 { webhook, secret }`: the secret, once                         |
| `GET /webhooks/:id`                | `read`     | `{ webhook }`                                                                          |
| `PATCH /webhooks/:id`              | `manage`   | `{ url?, events?, enabled? }`. `{ webhook }`                                           |
| `DELETE /webhooks/:id`             | `manage`   | `204`, with its deliveries                                                             |
| `POST /webhooks/:id/rotate-secret` | `manage`   | `200 { webhook, secret }`: the new secret, once. The old one stops at once             |
| `GET /webhooks/:id/deliveries`     | `read`     | `{ deliveries, next_cursor }`: status, attempts, the last HTTP status and error, times |

See [Webhooks](../02-guides/06-webhooks.md).

## Contacts, audiences, topics

| Route                                        | Permission       | Answers                                                                                                                                                   |
| -------------------------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /contacts`                              | `read`           | `{ contacts, next_cursor }`. `?audience_id=`, `?status=`, `?email=`. Without `consent`                                                                    |
| `POST /contacts`                             | `manage`         | `{ email, first_name?, last_name?, audience_ids?, topics?, consent }`. `201 { contact }`                                                                  |
| `GET /contacts/:id`                          | `read`           | `{ contact }`, with its `consent`                                                                                                                         |
| `PATCH /contacts/:id`                        | `manage`         | Name, audiences, topics, or `status: "unsubscribed"`. `{ contact }`                                                                                       |
| `DELETE /contacts/:id`                       | `manage`         | `204`: erases it. Its address's suppressions stay                                                                                                         |
| `POST /contacts/:id/confirmation`            | `manage`         | `{ consent? }`. `202 { status: "sent" }`: the confirmation link again, or a request to subscribe again                                                    |
| `GET /audiences`                             | `read`           | `{ audiences }`, all of them                                                                                                                              |
| `POST /audiences`                            | `manage`         | `{ name, double_opt_in?, from? }`. `201 { audience }`                                                                                                     |
| `GET /audiences/:id`, `PATCH /audiences/:id` | `read`, `manage` | `{ audience }`                                                                                                                                            |
| `DELETE /audiences/:id`                      | `manage`         | `204`. Not while a broadcast goes to it: `409 audience_in_use`                                                                                            |
| `GET /topics`                                | `read`           | `{ topics }`, all of them                                                                                                                                 |
| `POST /topics`                               | `manage`         | `{ name, description?, default_subscribed }`. `201 { topic }`                                                                                             |
| `GET /topics/:id`, `PATCH /topics/:id`       | `read`, `manage` | `{ topic }`; GET: `{ topic, draft_broadcasts }`. PATCH takes `name` and `description` only                                                                |
| `DELETE /topics/:id`                         | `manage`         | `204`. Not while a broadcast goes to it: `409 topic_in_use`. Its drafts [ask for a topic again](../02-guides/08-broadcasts.md#when-its-topic-was-deleted) |

See [Contacts, audiences and topics](../02-guides/07-contacts.md).

## Broadcasts

| Route                            | Permission | Answers                                                                                                                                                                                                                                                                                                                                             |
| -------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /broadcasts`                | `read`     | `{ broadcasts, next_cursor }`                                                                                                                                                                                                                                                                                                                       |
| `POST /broadcasts`               | `manage`   | `201 { broadcast }`, a draft                                                                                                                                                                                                                                                                                                                        |
| `GET /broadcasts/:id`            | `read`     | `{ broadcast }`                                                                                                                                                                                                                                                                                                                                     |
| `PATCH /broadcasts/:id`          | `manage`   | `{ broadcast }`. A draft only: `409 broadcast_not_draft`                                                                                                                                                                                                                                                                                            |
| `DELETE /broadcasts/:id`         | `manage`   | `204`. A draft only                                                                                                                                                                                                                                                                                                                                 |
| `POST /broadcasts/:id/preview`   | `read`     | `{ contact_id? }`. `{ subject, html, text }`                                                                                                                                                                                                                                                                                                        |
| `GET /broadcasts/:id/recipients` | `read`     | `{ recipients }`: `count`, `added_since_last`, `last_sent_at`, `added_after`, `counted_at`. [What they mean](../02-guides/08-broadcasts.md#how-many-people-get-it)                                                                                                                                                                                  |
| `POST /broadcasts/:id/test`      | `manage`   | `{ to }`: 1–5 confirmed sandbox recipients. `202 { data: [{ id, status }] }`                                                                                                                                                                                                                                                                        |
| `POST /broadcasts/:id/send`      | `manage`   | `{ scheduled_at?, updated_at?, counted_at? }`. `202 { broadcast }`, now `scheduled`. [What they do](../02-guides/08-broadcasts.md#send). A key needs [a permission for it](../02-guides/08-broadcasts.md#send-with-an-api-key), and `updated_at`; what it sends [waits](../02-guides/08-broadcasts.md#the-wait), and `scheduled_at` says until when |
| `POST /broadcasts/:id/cancel`    | `manage`   | `{ broadcast }`, now `cancelled`. Not `scheduled` or `sending`: `409 not_cancellable`                                                                                                                                                                                                                                                               |
| `GET /broadcasts/:id/stats`      | `read`     | `{ stats }`: `recipients`, `sent`, `delivered`, `bounced`, `complained`, `unsubscribed`, `clicked`                                                                                                                                                                                                                                                  |

A broadcast: `id`, `name`, `audience_id`, `topic_id`, `topic_deleted`, `from`, `reply_to`, `subject`,
`preview_text`, `blocks`, `track_clicks`, `status`, `scheduled_at`, `confirmed_at`
([whoever joins after it](../02-guides/08-broadcasts.md#once-its-confirmed) gets the next one; `null` for a
draft), `api_key_id` (the key that sent it; `null` when a person did), `started_at`, `finished_at`,
`recipient_count`, `paused_reason`, `failure_reason`, `created_at`, `updated_at`. See
[Broadcasts](../02-guides/08-broadcasts.md).

## Usage

| Route        | Permission | Answers                                                       |
| ------------ | ---------- | ------------------------------------------------------------- |
| `GET /usage` | `read`     | `?from=&to=`: UTC days, inclusive. `{ period, meters, days }` |

A `sending` key can't read it. See [Usage and retention](../02-guides/09-usage-and-retention.md).

## In the console only

These are the console's, at `my.mainset.io/w/<workspace>/email`, and no API key can reach them:

| What                                                       | Owner | Member |
| ---------------------------------------------------------- | :---: | :----: |
| API keys                                                   |   ✓   |        |
| The audit log: who changed what                            |   ✓   |        |
| Sending level, limits and pause                            |   ✓   | to see |
| Sender profile; asking for production access or broadcasts |   ✓   | to see |
| Resuming a suspended key, or sending paused for its volume |   ✓   |        |
| Sandbox recipients                                         |   ✓   | to see |

The audit log lists actions and ids, and who did them, with their IP address and browser. It's kept
for 400 days. When a person at mainset decided something, it says `mainset`.
