---
description: Get deliveries, bounces, complaints, clicks and domain changes POSTed to your endpoint, and verify each one's Standard Webhooks signature.
---

# Webhooks

msEmail tells your app what happened by POSTing JSON to your HTTPS endpoint: an email delivered,
bounced or marked as spam, a domain verified, a contact unsubscribed. Every delivery is signed the
[Standard Webhooks](https://www.standardwebhooks.com/) way, so your endpoint can check it's
msEmail's.

## Add an endpoint

In the console: Email → Webhooks → **Add webhook**, with its URL and the events it gets. It takes a
confirmed email (`403 email_not_verified`). The console asks you to confirm it's you, then shows
the signing secret, `whsec_…`, **once**: keep it with your app's secrets, as
`MS_EMAIL_WEBHOOK_SECRET`. With the API:

```bash
curl https://api.mainset.io/email/v1/webhooks \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "url": "https://app.acme.com/webhooks/ms-email",
    "events": ["email.delivered", "email.bounced", "email.complained", "domain.failed"]
  }'
```

`201 { webhook, secret }`. A workspace can have up to 10 webhooks
(`403 webhook_limit_reached`).

`events` lists one or more [event types](#events), each once. There is no wildcard: an event type
added to msEmail later is never sent to an endpoint that didn't ask for it.

### The URL

msEmail checks the URL when you save it (`400 validation_failed` on `url`, with the issue code in
brackets), and again before every delivery:

- `https://` only (`scheme_not_allowed`), at most 2,048 characters (`invalid_url`), without a user
  name or password (`credentials_not_allowed`) and without a `#fragment`
  (`fragment_not_allowed`). Any port.
- A public host name (`host_not_allowed`): never a single label such as `intranet`, nothing
  under `localhost`, `local`, `internal`, `test`, `example`, `invalid`, `home`, `lan`, `corp` and
  the like, and none of msEmail's own hosts.
- Or a public IP address, however it's written (`address_not_allowed`).

**When it connects,** msEmail checks every address the host resolves to, in the lookup the
connection itself uses, so what was checked is what it connects to. An address that isn't public
fails the attempt (`address_not_allowed`): loopback, private networks, link-local and cloud
metadata (`169.254.0.0/16`), CGNAT (`100.64.0.0/10`), documentation and benchmarking ranges,
multicast and reserved ones; in IPv6, anything outside `2000::/3`, and the Teredo, 6to4 and
documentation ranges. IPv4-mapped and NAT64 addresses count as the IPv4 address in them.

**Over IPv4 only.** A host that has only IPv6 addresses fails as `dns_failed`, and an IPv6 address in the URL as
`connection_failed`.

To try webhooks on your machine, use a tunnel that gives it a public HTTPS URL.

### The call

- msEmail waits **10 seconds** in all, to connect and for the answer, and reads at most 64 KiB of
  the answer, keeping none of it.
- Redirects are **not** followed: give the final URL.
- No cookies, no credentials, no proxy.
- Any `2xx` answer means delivered. Anything else, or no answer in time, is retried.

## A delivery

```
POST /webhooks/ms-email HTTP/1.1
Host: app.acme.com
Content-Type: application/json
User-Agent: msEmail-Webhooks/1
webhook-id: whd_…
webhook-timestamp: 1766311200
webhook-signature: v1,K5oZfzN95Z9UVu1EsfQmfVNQhnkZ2pj9o9NDN/H/pI4=

{
  "type": "email.bounced",
  "created_at": "2026-12-21T10:00:00Z",
  "data": {
    "email_id": "msg_…",
    "from": "Acme <hello@acme.com>",
    "to": ["ann@example.com"],
    "subject": "Welcome to Acme",
    "tags": { "category": "welcome" },
    "broadcast_id": null,
    "recipient": "ann@example.com",
    "bounce": { "type": "permanent", "sub_type": "General" }
  }
}
```

- `webhook-id` is the delivery's id, the same on every retry: use it to tell a retry from a new
  event, and to skip a delivery you've handled already.
- `webhook-timestamp` is this attempt's, in seconds since the epoch: each retry has a new one, and
  a new signature.
- `webhook-signature` is `v1,` and the base64 HMAC-SHA256 of
  `<webhook-id>.<webhook-timestamp>.<body>`.

## Verify the signature

Check every delivery before you trust it:

1. Take the key: the part of the secret after `whsec_`, **base64-decoded**.
2. Sign `<webhook-id>.<webhook-timestamp>.<body>` with HMAC-SHA256, over the body's **raw bytes**,
   as received. A body parsed and serialized again no longer matches.
3. Compare with the signature after `v1,`, in constant time.
4. Refuse a timestamp more than **5 minutes** off your clock, so a captured delivery can't be
   replayed later.

With Node and nothing but `node:crypto`:

```js
// verify-webhook.mjs
import { createHmac, timingSafeEqual } from 'node:crypto';

const TOLERANCE_SECONDS = 5 * 60;

// The key is the base64 after `whsec_`, of 32 bytes. With an empty one, anybody could sign a
// delivery: call this when your app starts, so that it doesn't start without the secret
export function readSigningKey(secret) {
  const key = Buffer.from(secret?.replace(/^whsec_/, '') ?? '', 'base64');
  if (key.length < 24) throw new Error('Set MS_EMAIL_WEBHOOK_SECRET');
  return key;
}

// Standard Webhooks: true when the delivery is msEmail's, signed with `key`
export function verifyWebhook(rawBody, headers, key) {
  const id = headers['webhook-id'];
  const timestamp = headers['webhook-timestamp'];
  const signatures = headers['webhook-signature'];
  if (!id || !timestamp || !signatures) return false;

  // Refuse a timestamp more than 5 minutes off: an old delivery replayed
  const now = Math.floor(Date.now() / 1000);
  if (!/^\d+$/.test(timestamp)) return false;
  if (Math.abs(now - Number(timestamp)) > TOLERANCE_SECONDS) return false;

  // The signed content: `<id>.<timestamp>.<body>`
  const expected = createHmac('sha256', key)
    .update(`${id}.${timestamp}.`)
    .update(rawBody)
    .digest();

  // `v1,<base64>`, space-separated when there are several
  return signatures.split(' ').some((signature) => {
    const [version, value] = signature.split(',');
    if (version !== 'v1' || !value) return false;
    const received = Buffer.from(value, 'base64');
    return (
      received.length === expected.length && timingSafeEqual(received, expected)
    );
  });
}
```

An endpoint with `node:http`, which reads the raw body:

```js
// server.mjs
import { createServer } from 'node:http';

import { readSigningKey, verifyWebhook } from './verify-webhook.mjs';

const MAX_BODY_BYTES = 1024 * 1024;
const SIGNING_KEY = readSigningKey(process.env.MS_EMAIL_WEBHOOK_SECRET);

// The raw bytes: a parsed and re-serialized body no longer matches. Null: too many of them
async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

// The status to answer with
async function handleDelivery(request) {
  if (request.method !== 'POST' || request.url !== '/webhooks/ms-email') {
    return 404;
  }

  const rawBody = await readBody(request);
  if (!rawBody) return 413;
  if (!verifyWebhook(rawBody, request.headers, SIGNING_KEY)) return 401;

  const event = JSON.parse(rawBody.toString('utf8'));
  // `event.data` has people's addresses: keep them out of your logs
  console.log(request.headers['webhook-id'], event.type);
  return 204;
}

createServer(async (request, response) => {
  let status;
  try {
    status = await handleDelivery(request);
  } catch (error) {
    // The connection was cut, for one. Without this, the whole server would stop.
    // After anything but 2xx, msEmail sends the delivery again later
    console.error(error);
    status = 503;
  }
  response.writeHead(status).end();
}).listen(Number(process.env.PORT) || 3000);
```

With Express, take the raw body on that route only, so `req.body` is a `Buffer`:

```js
const signingKey = readSigningKey(process.env.MS_EMAIL_WEBHOOK_SECRET);

app.post(
  '/webhooks/ms-email',
  express.raw({ type: 'application/json' }),
  (req, res) => {
    if (!verifyWebhook(req.body, req.headers, signingKey)) {
      return res.sendStatus(401);
    }

    const event = JSON.parse(req.body.toString('utf8'));
    // …
    res.sendStatus(204);
  },
);
```

Any Standard Webhooks library verifies these deliveries too.

> [!TIP]
> Answer within the 10 seconds, then do the work: put the event on your own queue and return
> `204`. Deliveries can arrive more than once and out of order: skip a `webhook-id` you've seen,
> and go by `created_at`.

## Events

| Type                     | When                                                                                                  |
| ------------------------ | ----------------------------------------------------------------------------------------------------- |
| `email.scheduled`        | An email with `scheduled_at` was accepted                                                             |
| `email.sent`             | The relay accepted the email                                                                          |
| `email.delivered`        | A recipient's mail server accepted it                                                                 |
| `email.delivery_delayed` | A recipient's mail server deferred it; the relay keeps trying                                         |
| `email.bounced`          | It bounced for a recipient. `bounce.type` says whether for good                                       |
| `email.complained`       | A recipient marked it as spam                                                                         |
| `email.rejected`         | The relay refused to send it to a recipient                                                           |
| `email.failed`           | It didn't go out: the email's `last_error` says why                                                   |
| `email.suppressed`       | A recipient was left out, being suppressed                                                            |
| `email.cancelled`        | A scheduled email was cancelled                                                                       |
| `email.clicked`          | A recipient followed a tracked link in a broadcast: once per recipient and link                       |
| `domain.verified`        | A domain became verified                                                                              |
| `domain.failed`          | A domain became failed: its records weren't found in time or were removed, or it isn't yours any more |
| `contact.subscribed`     | A contact became subscribed, or joined a topic on the preferences page                                |
| `contact.unsubscribed`   | A contact unsubscribed, or left a topic on the preferences page                                       |

What's in `data`:

- **`email.*`:**
  - `email_id`, `from`;
  - `to`: always a list of strings, the email's `to` addresses (never `cc` or `bcc`), even when
    there's one;
  - `subject`: `null` for a [sensitive](./02-sending.md#sensitive-content) email;
  - `tags`: an object, `{}` when there are none;
  - `broadcast_id`: the broadcast the email is part of (a test too), else `null`;
  - `recipient`: the one address the event is about, in `email.delivered`, `.delivery_delayed`,
    `.bounced`, `.complained`, `.rejected`, `.suppressed` and `.clicked`;
  - `bounce` (`email.bounced`): `type` is `permanent`, `transient` or `undetermined`; `sub_type` is
    the relay's own reason, as it gives it (`General`, `NoEmail`, `MailboxFull`…), up to 64
    characters;
  - `link` (`email.clicked`): the URL followed.
- **`domain.*`:** `domain_id`, `name`.
- **`contact.*`:** `contact_id`, `email` and its `audience_ids` at the time. When the contact's
  status changed (added as subscribed, double opt-in confirmed, subscribed again, unsubscribed),
  there's no `topic_id`; when they joined or left one topic, `topic_id` says which.

## Retries

A delivery that fails is retried after 5 seconds, 5 minutes, 30 minutes, 2 hours, 5 hours, 10
hours and 10 hours: about 28 hours in all. Then it's `failed`, and its `last_error` says why:

| `last_error`            | Means                                                  |
| ----------------------- | ------------------------------------------------------ |
| `http_error`            | Not a `2xx`: `last_status` says which                  |
| `redirect_not_followed` | A redirect: give the final URL                         |
| `timeout`               | No answer within 10 seconds                            |
| `dns_failed`            | The host name didn't resolve, or has no IPv4 address   |
| `connection_failed`     | The connection failed                                  |
| `tls_failed`            | The TLS handshake failed: check the certificate        |
| `address_not_allowed`   | The host resolved to an address that isn't public      |
| `webhook_disabled`      | The webhook was disabled before this delivery went out |

Or one of the URL's issue codes above, if the URL stopped passing. Or `payload_unavailable`: what we
kept of it can't be read, which is on our side. While a delivery waits, it can also be:

- `owner_email_not_verified`: no owner of the workspace has a confirmed email. Webhooks get nothing
  until one has: confirm yours in the console, and what waits is sent at its next retry.
- `auth_unavailable`: msEmail couldn't check that just now, and tries again.
- `workspace_closing`: an owner is [closing the workspace](../../../../workspace/content/en/03-close.md#keep-it-after-all). What waits is sent at its next retry once an owner
  keeps it.

None of them counts toward disabling the webhook.

**A webhook whose attempts have all failed for 5 days is disabled** (`disabled_reason: "failing"`),
and the console says so. Any success ends the run of failures. A disabled webhook gets no new
deliveries, and those still waiting fail with `webhook_disabled`. Fix the endpoint, then turn it
back on: Email → Webhooks, or `PATCH /webhooks/:id` `{ "enabled": true }`, which clears
`disabled_reason`.

**Webhooks from before you took your account over are disabled too** (`"owner_changed"`). If someone
else had signed up with your address, and you took the account over (by resetting its password, by
setting a new one with the confirmation link, or with Google), they may have set those webhooks up.
Turn one back on if it's yours, or delete it.

Each webhook's deliveries are in the console and at `GET /webhooks/:id/deliveries`, newest first:
`{ id, event_type, status, attempts, last_status, last_error, last_attempt_at, next_attempt_at,
delivered_at, created_at }`, where `status` is `pending`, `delivered` or `failed`. The payloads are
never shown: they name recipients, so they're stored encrypted, and deleted with the delivery after
30 days.

## Rotate the secret

If a secret may have leaked: Email → Webhooks → the webhook → **Rotate secret**, or
`POST /webhooks/:id/rotate-secret`. It answers `200 { webhook, secret }`: the new secret, shown
once. **The old one stops working at once**, for retries already due too: deliveries fail until
your app has the new secret, and are retried on the schedule above. Update your app's secret right
away.

## Manage webhooks

| Route                              | Permission | Answers                                                                    |
| ---------------------------------- | ---------- | -------------------------------------------------------------------------- |
| `GET /webhooks`                    | `read`     | `{ webhooks, next_cursor }`, newest first. Never a secret                  |
| `POST /webhooks`                   | `manage`   | `{ url, events }`. `201 { webhook, secret }`: the secret, once             |
| `GET /webhooks/:id`                | `read`     | `{ webhook }`                                                              |
| `PATCH /webhooks/:id`              | `manage`   | `{ url?, events?, enabled? }`. `{ webhook }`                               |
| `DELETE /webhooks/:id`             | `manage`   | `204`, with its deliveries                                                 |
| `POST /webhooks/:id/rotate-secret` | `manage`   | `200 { webhook, secret }`: the new secret, once. The old one stops at once |
| `GET /webhooks/:id/deliveries`     | `read`     | `{ deliveries, next_cursor }`, newest first. Never the payload             |

A webhook: `{ id, url, events, enabled, disabled_reason, created_at, updated_at }`.
`disabled_reason` is `failing` or `owner_changed` when msEmail disabled it, else `null`.

In the console, adding, changing or deleting a webhook and rotating its secret ask you to confirm it's
you. An API key with `full` permission does all of it without asking.
