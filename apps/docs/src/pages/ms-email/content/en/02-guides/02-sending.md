---
description: Send email with POST /emails - every field and its rules, idempotency, scheduling, batches, sensitive content, the checks in order, and the message lifecycle.
---

# Sending

```bash
curl https://api.mainset.io/email/v1/emails \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY" \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: order-1042-receipt' \
  -d '{
    "from": "Acme <receipts@acme.com>",
    "to": ["ann@example.com"],
    "reply_to": "support@acme.com",
    "subject": "Your receipt for order 1042",
    "html": "<p>Thanks for your order.</p>",
    "text": "Thanks for your order.",
    "tags": { "category": "receipt" }
  }'
```

`202`, with `{ "id": "msg_…", "object": "email", "status": "queued" }`. A `sending` key is enough.
Every field and error at a glance: [the reference](../reference/emails.md#send-an-email).

## Fields

| Field          | Rules                                                                                                                                                                                                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `from`         | Required. `address` or `Name <address>`. The name: at most 128 characters, no control characters (CR, LF…), and no `<`, `>` or `"`. The address must be on one of the workspace's **verified** domains, or a subdomain of one; for a key held to a domain, on that domain |
| `to`           | Required. One address as a string, or a list of them. Bare addresses only, without names                                                                                                                                                                                  |
| `cc`, `bcc`    | As `to`, optional. `to`, `cc` and `bcc` together: at most **50** addresses, and each appears once (case-insensitively)                                                                                                                                                    |
| `reply_to`     | A string or a list of bare addresses, at most 10                                                                                                                                                                                                                          |
| `subject`      | 1–998 characters, no control characters but tab. Required, unless you send a template: then the template's subject is the email's, and a `subject` given too is refused                                                                                                   |
| `html`, `text` | At least one. Together at most 512 KiB (UTF-8). Send both: msEmail doesn't derive a text version from your HTML. With a template, its content is the email's, and either given too is refused                                                                             |
| `headers`      | Up to **10** headers of your own, see [Headers](#headers)                                                                                                                                                                                                                 |
| `tags`         | Up to 10 `key: value` pairs, see [Tags](#tags)                                                                                                                                                                                                                            |
| `scheduled_at` | When to send it: an ISO 8601 time in the future, at most 30 days ahead. See [Scheduling](#scheduling)                                                                                                                                                                     |
| `template`     | `{ "id": "tpl_…", "variables": { … } }` in place of `subject`, `html` and `text`. See [Templates](./05-templates.md)                                                                                                                                                      |
| `sensitive`    | `true` when the content is a credential. See [Sensitive content](#sensitive-content)                                                                                                                                                                                      |

An address is `local@domain`: at most 254 characters, a local part of at most 64 ASCII characters,
and a domain that's valid in its IDNA (punycode) form, so `ann@bücher.de` works.

A field that breaks a rule answers `400 validation_failed`, and `details.issues` says which:

```json
{
  "error": {
    "code": "validation_failed",
    "message": "Request is invalid",
    "request_id": "0b9f6a52-5c1e-4f0e-9d53-3f2f6a1c7e10",
    "details": {
      "issues": [
        {
          "path": "to.1",
          "code": "invalid_address",
          "message": "Must be an address: local@domain"
        }
      ]
    }
  }
}
```

Unknown fields are refused too, so a typo fails loudly instead of being ignored. A `subject`,
`html` or `text` sent with a `template` is a `not_allowed` issue on that field: the template's
content is never merged with the send's. [Every code of an issue](./10-keys-and-limits.md#whats-wrong-with-a-field).

### Headers

`headers` is an object of up to 10 headers:

- **Names:** `X-` and 1–64 letters, digits or hyphens (`X-Entity-Ref-ID`), or `In-Reply-To` and
  `References` to thread a reply. Each once, case-insensitively. `X-SES-…` is refused.
- **Values:** printable ASCII only, at most 995 characters; name and value together at most 996.

Every other header is msEmail's own, `List-Unsubscribe` included: `From`, `To`, `Reply-To` and
`Subject` come from the fields above.

### Tags

`tags` label an email for you: `{ "category": "receipt", "plan": "pro" }`. Up to 10. Keys are 1–64
and values 1–256 letters, digits, `_` or `-`; `ms_message_id` is msEmail's own. Tags come back in
[webhooks](./06-webhooks.md), and filter the log: `GET /emails?tag=category:receipt`.

## Idempotency

A network error leaves you not knowing whether the email went out. Send an `Idempotency-Key`
header, and retry with the same key:

- **The same key, the same request:** the same email, with its `status` as it is now, and the header
  `Idempotent-Replayed: true`. Nothing is sent twice; a replay counts against no limit.
- **The same key, another request:** `409 idempotency_key_reused`.

A key is 1–256 printable ASCII characters, unique per workspace, and kept as long as the email
(30 days). Make it from something your app already has, such as `order-1042-receipt` or the id of
the row that asked for the email. Only an accepted email takes the key: after an error such as a
`429`, retry with the same key.

```js
const MS_EMAIL = 'https://api.mainset.io/email/v1';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Sends one email; retries network errors, 5xx and the rate limits with the same key
async function sendEmail(body, idempotencyKey) {
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    let response;
    try {
      response = await fetch(`${MS_EMAIL}/emails`, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${process.env.MS_EMAIL_API_KEY}`,
          'content-type': 'application/json',
          'idempotency-key': idempotencyKey,
        },
        body: JSON.stringify(body),
      });
    } catch (networkError) {
      if (attempt === 5) throw networkError;
      await sleep(2 ** attempt * 1000);
      continue;
    }

    if (response.ok) return response.json(); // { id, object, status }

    // Retry 5xx and the rate limits; anything else needs a change first
    const answer = await response.json().catch(() => null);
    const code = answer?.error?.code ?? `http_${response.status}`;
    const retryable =
      response.status >= 500 ||
      (response.status === 429 && code !== 'daily_quota_exceeded');
    if (!retryable || attempt === 5) throw new Error(`msEmail: ${code}`);

    // Retry-After is in seconds; without one, back off: 2 s, 4 s, 8 s…
    const retryAfter = Number(response.headers.get('retry-after'));
    await sleep(retryAfter > 0 ? retryAfter * 1000 : 2 ** attempt * 1000);
  }
}
```

A `429 daily_quota_exceeded` can mean hours to wait, so the example doesn't retry it: keep the
email in your app's own queue, and send it later with the same key. See
[Sending levels and limits](./03-sending-levels.md).

## Scheduling

`scheduled_at` holds the email until then (at most 30 days ahead): the answer's
`status` is `scheduled`, and it goes out within seconds of the time. A time that passed less than
5 minutes ago is accepted too, and the email goes out at once: your clock may be a little behind, or a
retry a little late. An older one is refused (`in_the_past`).

```json
{ "scheduled_at": "2026-12-22T09:00:00Z" }
```

Until then, cancel it:

```bash
curl -X POST https://api.mainset.io/email/v1/emails/msg_…/cancel \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY"
```

`200` with the email's `id` and its `status`, `cancelled` now. One that isn't `scheduled` any more answers
`409 not_cancellable`. A key that is held to one domain cancels only what goes from that domain: for any
other email it's `404 email_not_found`.

A scheduled email counts against the daily limit when it's accepted, not when it goes out; a
cancelled one stops counting.

A scheduled email goes out without anyone there, so scheduling one while signed in to the console
takes a confirmed email (`403 email_not_verified`). And if someone else had signed up with your
address, what was scheduled before you took the account over is cancelled, broadcasts too: the
email's `cancelled` event has `detail.reason: "owner_changed"`.

## Batches

`POST /emails/batch` takes 1 to 100 emails in one request, a JSON array of bodies as for
`POST /emails`, and accepts them together or not at all.

```bash
curl https://api.mainset.io/email/v1/emails/batch \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY" \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: digest-2026-12-21' \
  -d '[
    { "from": "Acme <hello@acme.com>", "to": "ann@example.com", "subject": "Your digest", "text": "…" },
    { "from": "Acme <hello@acme.com>", "to": "bob@example.com", "subject": "Your digest", "text": "…" }
  ]'
```

```json
{
  "object": "list",
  "data": [
    { "id": "msg_…", "object": "email", "status": "queued" },
    { "id": "msg_…", "object": "email", "status": "queued" }
  ],
  "has_more": false,
  "next_cursor": null
}
```

The answer lists the emails in the order you sent them, all on one page; each is `queued`, `scheduled` or
`suppressed`.

- **Size:** the request is at most **5 MB** of JSON (`413 payload_too_large`; a compressed body
  counts as it inflates). Each email keeps its own limits (512 KiB of content, 50 recipients…), so
  100 large emails don't fit: send them in parts.
- **All or nothing:** a refused batch sends nothing, and counts against no limit.
- **Checks:** those of `POST /emails`, in the same order. Every email's fields are checked first,
  and every problem of every email is reported at once. Then each later check runs over the emails
  in order, and the first email refused answers for the batch.
- **Limits:** the per-second limit counts the batch as one request; the daily limit counts every
  recipient of every email.
- **Links** are checked once for the batch: a malicious one names its email, by `details.index`. See
  [Link checks](#link-checks).
- **`Idempotency-Key`** covers the batch: the same key and batch answer the same ids, with
  `Idempotent-Replayed: true`. A key used for a batch can't be used for a single email, or the
  other way round (`409 idempotency_key_reused`).

**When an email is refused,** the error says which, by its index in the array (from 0). Its fields:
`400 validation_failed`, with each issue's `path` starting with `[<index>]` (`[3]` alone for the
email itself, such as one that isn't an object):

```json
{
  "error": {
    "code": "validation_failed",
    "message": "Request is invalid",
    "request_id": "…",
    "details": {
      "issues": [
        { "path": "[1].to", "code": "invalid_address", "message": "…" },
        {
          "path": "[3]",
          "code": "invalid_type",
          "message": "Expected an object"
        }
      ]
    }
  }
}
```

Any later check answers with its own status and code, and `details.index`:

```json
{
  "error": {
    "code": "recipient_not_allowed",
    "message": "…",
    "request_id": "…",
    "details": { "index": 2, "fields": ["to.0"] }
  }
}
```

A refusal of the batch as a whole has no `index`: a body that isn't a list of 1–100 emails
(`400 validation_failed`, path `""`), a bad `Idempotency-Key` (path `Idempotency-Key`),
`409 idempotency_key_reused`, and the limits' `429`s.

## Sensitive content

Set `"sensitive": true` when the email's content is a credential: a sign-in link, a password reset
link, a one-time code. msEmail then:

- never shows its subject or content: `null` in the log, in `GET /emails/msg_…` and in webhooks;
- drops the content as soon as the relay has it (or when it fails).

The recipients, status and events are kept as for any email.

## The checks, in order

The first check that fails answers:

| #   | Check                                                                                                 | Fails with                                                                                                                                                |
| --- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | The API key is valid, used from where it may be, and not suspended, and its workspace may use msEmail | `401 api_key_required`, `401 invalid_api_key`, `403 ip_not_allowed`, `403 api_key_suspended`, `403 owner_email_not_verified`, `404 product_not_available` |
| 2   | The key has the `send` permission, then every field is valid                                          | `403 permission_denied`, `400 validation_failed`                                                                                                          |
| 3   | The `Idempotency-Key` was used before: the email it made is the answer                                | `409 idempotency_key_reused` for another request                                                                                                          |
| 4   | With a `template`: it renders                                                                         | `404 template_not_found`, `422 template_variable_missing`, `422 template_render_failed`                                                                   |
| 5   | `from` is on a verified domain, and the key may use it                                                | `422 domain_not_verified`, `403 domain_not_allowed`                                                                                                       |
| 6   | Sending isn't paused for the workspace                                                                | `403 sending_paused`                                                                                                                                      |
| 7   | In the sandbox: every recipient is a confirmed sandbox recipient                                      | `403 recipient_not_allowed`, with `details.fields` (`["to.1"]`)                                                                                           |
| 8   | The per-second and daily limits                                                                       | `429 sending_rate_exceeded`, `429 daily_quota_exceeded`                                                                                                   |
| 9   | No link in it is known to be malicious                                                                | `422 unsafe_link`                                                                                                                                         |

A replay needs neither the template nor its variables any more. Every check after the template's
reads the rendered content.

Then [suppressed](./04-suppressions.md) recipients are left out: the email goes to the others, and
each left-out recipient's status is `suppressed`. When every recipient is suppressed, nothing is
sent: the answer's status is `suppressed`, and it isn't counted as usage.

An email sent with `POST /emails` is transactional: only suppressions of scope `all` (hard bounces,
complaints, addresses you suppressed) leave a recipient out. Someone who unsubscribed from your
broadcasts still gets it.

## Link checks

The links in an email's HTML and text are looked up in Google's
[Web Risk](https://docs.cloud.google.com/web-risk/docs/lookup-api) lists of malware and phishing. An
email with a known one is refused: `422 unsafe_link`, and nothing is queued.

- **Google sees** a link's scheme, host and path, never its query or fragment: those can hold a
  token or name a person. For a [sensitive](#sensitive-content) email, and where a part of the path
  looks like a token, an id or an address, only the host.
- **When Google doesn't answer** within 3 seconds, your email isn't held up: it goes.
- **An email with links to more than 100 hosts** is refused too.
- **Three emails refused for a malicious link in 24 hours pause the workspace**, until a person at
  mainset has looked. If you email what your users write, check it before you send it.

## Statuses

```
scheduled ─► queued ─► sent ─► per recipient: delivered │ delayed │ bounced │ complained │ rejected
    │           │
    └► cancelled └► failed           suppressed: every recipient was
```

| Status       | Means                                                    |
| ------------ | -------------------------------------------------------- |
| `scheduled`  | Waiting for `scheduled_at`. It can be cancelled          |
| `queued`     | Accepted. msEmail hands it to the relay within seconds   |
| `sent`       | The relay (Amazon SES) accepted it. Usage is counted now |
| `failed`     | It didn't go out. `last_error` says why                  |
| `cancelled`  | Cancelled while it was [scheduled](#scheduling)          |
| `suppressed` | Every recipient was suppressed. Nothing was sent         |

A queued email the relay can't take yet is retried for about 2 hours, 8 times in all, then fails.
While its API key is [suspended](./03-sending-levels.md#a-key-that-suddenly-sends-too-much) it's
held: it goes out once the key is resumed. A recipient suppressed meanwhile is left out.

`last_error` is a sentence ending in a code, such as `The relay refused it (message_rejected)`:

| Code                                    | Means                                                                                                                                      |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `expired`                               | It waited 24 hours                                                                                                                         |
| `sending_paused`                        | The workspace's [sending was paused](./03-sending-levels.md#paused-sending) before it went out                                             |
| `workspace_closing`                     | The workspace was [closing](../../../../workspace/content/en/03-close.md#keep-it-after-all) for more than 24 hours after the email was due |
| `domain_removed`                        | Its domain was deleted before it went out                                                                                                  |
| `domain_not_verified`                   | Its domain wasn't your workspace's any more: see [Domains](./01-domains.md)                                                                |
| `api_key_suspended`                     | Its key was still suspended after 24 hours                                                                                                 |
| `api_key_revoked`                       | Its key was revoked while it was suspended, or together with its broadcasts                                                                |
| `content_unavailable`, `internal_error` | Something on our side. Send it again; report the email's id if it lasts                                                                    |
| any other                               | The relay's own code: what it refused, or why it couldn't take it 8 times                                                                  |

Delivery is at least once: in rare failures an email can go out twice. It's counted once.

**Each recipient** has a status of their own, in `recipients[].status`:

| Status       | Means                                                        |
| ------------ | ------------------------------------------------------------ |
| `pending`    | Not delivered yet                                            |
| `delivered`  | Their mail server accepted it                                |
| `delayed`    | Their mail server deferred it; the relay keeps trying        |
| `bounced`    | It bounced. A permanent bounce suppresses the address        |
| `complained` | They marked it as spam. The address is suppressed            |
| `rejected`   | The relay refused to send it                                 |
| `suppressed` | The address is on the workspace's suppression list: not sent |

## The log

`GET /emails`, newest first, with a `full` key, or in the console: Email → Emails.

```bash
curl 'https://api.mainset.io/email/v1/emails?status=failed&tag=category:receipt&limit=20' \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY"
```

It answers [a list](../../../../api/content/en/index.md#lists) of emails
[in a short form](../reference/emails.md#email-summary), without their content and recipients. Filter by
`status` and by one `tag` (`key:value`).

An email msAuth sent from your app's
[own address](/en/docs/ms-auth/guides/emails) is in the log too.

`GET /emails/msg_…` answers [all of one](../reference/emails.md#email):

- its `recipients`, each with their status;
- its `events`, what happened to it, the oldest first and the first 1,000. An event's `detail` holds codes, the
  bounce type or a clicked link, and never an address;
- `html` and `text` while they're kept: 72 hours, and never for a sensitive email;
- `sent_by`, which is `mainset` for one that msAuth sent, and else `null`.

**Links that are the recipient's own** (unsubscribe, preferences, confirmation) have their token masked
wherever msEmail shows you an email's content. Only the person who got the email has the link that works, so
these choices stay theirs.

Emails are kept for 30 days: [Usage and retention](./09-usage-and-retention.md).
