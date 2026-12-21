---
description: Get deliveries, bounces, complaints, clicks and domain changes POSTed to your endpoint, and verify each one's Standard Webhooks signature.
---

# Webhooks

msEmail tells your app what happened by POSTing JSON to your HTTPS endpoint: an email delivered,
bounced or marked as spam, a domain verified, a contact unsubscribed. Every delivery is signed the
[Standard Webhooks](https://www.standardwebhooks.com/) way, so your endpoint can check it's
msEmail's.

## Add an endpoint

In the console: Email → Webhooks → add one, with its URL and the events it gets. The console asks
you to confirm it's you, then shows the signing secret, `whsec_…`, **once**: keep it with your
app's secrets, as `MS_EMAIL_WEBHOOK_SECRET`. With the API:

```bash
curl https://api.mainset.io/email/v1/webhooks \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "url": "https://app.acme.com/webhooks/ms-email",
    "events": ["email.delivered", "email.bounced", "email.complained", "domain.failed"]
  }'
```

`201 { webhook, secret }`. A workspace can have up to 10 webhooks.

**The URL:**

- `https://` only, without a user name or password, and without a `#fragment`.
- Public addresses only. Every address the host resolves to is checked when msEmail connects, not
  only when you save the URL: loopback, private networks, link-local, CGNAT, multicast, reserved
  and cloud metadata addresses are refused. To try webhooks on your machine, use a tunnel that
  gives it a public HTTPS URL.
- Redirects are **not** followed: give the final URL.
- msEmail waits up to **10 seconds** for an answer, and reads at most 64 KiB of it.
- Any `2xx` answer means delivered. Anything else, or no answer in time, is retried.

## A delivery

```
POST /webhooks/ms-email HTTP/1.1
Host: app.acme.com
Content-Type: application/json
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
    "bounce": { "type": "…", "sub_type": "…" }
  }
}
```

- `webhook-id` is the delivery's id, the same on every retry: use it to skip a delivery you've
  handled already.
- `webhook-timestamp` is when it was sent, in seconds since the epoch.
- `webhook-signature` is `v1,` and the base64 HMAC-SHA256 of `<webhook-id>.<webhook-timestamp>.<body>`.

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

// Standard Webhooks: true when the delivery is msEmail's, signed with `secret` (whsec_…)
export function verifyWebhook(rawBody, headers, secret) {
  const id = headers['webhook-id'];
  const timestamp = headers['webhook-timestamp'];
  const signatures = headers['webhook-signature'];
  if (!id || !timestamp || !signatures) return false;

  // Refuse a timestamp more than 5 minutes off: an old delivery replayed
  const now = Math.floor(Date.now() / 1000);
  if (!/^\d+$/.test(timestamp)) return false;
  if (Math.abs(now - Number(timestamp)) > TOLERANCE_SECONDS) return false;

  // The key is the base64 after `whsec_`; the signed content, `<id>.<timestamp>.<body>`
  const key = Buffer.from(secret.slice('whsec_'.length), 'base64');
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

import { verifyWebhook } from './verify-webhook.mjs';

const SECRET = process.env.MS_EMAIL_WEBHOOK_SECRET; // whsec_…

createServer(async (request, response) => {
  if (request.method !== 'POST' || request.url !== '/webhooks/ms-email') {
    response.writeHead(404).end();
    return;
  }

  // The raw bytes: a parsed and re-serialized body no longer matches
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const rawBody = Buffer.concat(chunks);

  if (!verifyWebhook(rawBody, request.headers, SECRET)) {
    response.writeHead(401).end();
    return;
  }

  const event = JSON.parse(rawBody.toString('utf8'));
  console.log(request.headers['webhook-id'], event.type, event.data);
  response.writeHead(204).end();
}).listen(Number(process.env.PORT) || 3000);
```

With Express, take the raw body on that route only, so `req.body` is a `Buffer`:

```js
app.post(
  '/webhooks/ms-email',
  express.raw({ type: 'application/json' }),
  (req, res) => {
    if (
      !verifyWebhook(req.body, req.headers, process.env.MS_EMAIL_WEBHOOK_SECRET)
    ) {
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

| Type                     | When                                                                                    |
| ------------------------ | --------------------------------------------------------------------------------------- |
| `email.scheduled`        | An email with `scheduled_at` was accepted                                               |
| `email.sent`             | The relay accepted the email                                                            |
| `email.delivered`        | A recipient's mail server accepted it                                                   |
| `email.delivery_delayed` | A recipient's mail server deferred it; the relay keeps trying                           |
| `email.bounced`          | It bounced for a recipient. `bounce.type` says whether for good                         |
| `email.complained`       | A recipient marked it as spam                                                           |
| `email.rejected`         | The relay refused to send it                                                            |
| `email.failed`           | It didn't go out: the email's `last_error` says why                                     |
| `email.suppressed`       | A recipient was left out, being suppressed                                              |
| `email.cancelled`        | A scheduled email was cancelled                                                         |
| `email.clicked`          | A recipient clicked a tracked link in a broadcast, once per recipient and link (`link`) |
| `domain.verified`        | A domain became verified                                                                |
| `domain.failed`          | A domain became failed: not verified in time, or its records were removed               |
| `contact.subscribed`     | A contact subscribed                                                                    |
| `contact.unsubscribed`   | A contact unsubscribed                                                                  |

What's in `data`:

- **`email.*`:** `email_id`, `from`, `to`, `subject` (`null` for a
  [sensitive](./02-sending.md#sensitive-content) email), `tags` and `broadcast_id`; and, as the type
  has them, `recipient`, `bounce` (`type`, `sub_type`) and `link`.
- **`domain.*`:** `domain_id`, `name`.
- **`contact.*`:** `contact_id`, `email`, `audience_ids`, and `topic_id` when it was about one
  topic.

## Retries

A delivery that fails is retried after 5 seconds, 5 minutes, 30 minutes, 2 hours, 5 hours, 10
hours and 10 hours: about 28 hours in all. Then it's `failed`.

After **5 days** of nothing but failures, the webhook is disabled, and the console says why. Fix
the endpoint, then enable it again: Email → Webhooks, or `PATCH /webhooks/:id`
`{ "enabled": true }`.

Each webhook's recent deliveries, with their status, attempts, last HTTP status and times, are in
the console and at `GET /webhooks/:id/deliveries`. The payloads are never shown there: they name
recipients, so they're stored encrypted, and deleted with the delivery after 30 days.

## Rotate the secret

If a secret may have leaked: Email → Webhooks → the webhook → rotate the secret, or
`POST /webhooks/:id/rotate-secret`. The new secret is shown once, and **the old one stops working
at once**: deliveries fail until your app has the new one, and are retried on the schedule above.
Update your app's secret right away.

## Manage webhooks

| Route                              | Permission | Notes                                              |
| ---------------------------------- | ---------- | -------------------------------------------------- |
| `GET /webhooks`                    | `read`     | Never the secret                                   |
| `POST /webhooks`                   | `manage`   | `{ url, events }`. `201 { webhook, secret }`, once |
| `GET /webhooks/:id`                | `read`     |                                                    |
| `PATCH /webhooks/:id`              | `manage`   | `{ url?, events?, enabled? }`                      |
| `DELETE /webhooks/:id`             | `manage`   |                                                    |
| `POST /webhooks/:id/rotate-secret` | `manage`   | The new secret, once. The old one stops at once    |
| `GET /webhooks/:id/deliveries`     | `read`     | Status, attempts, the last HTTP status, times      |

In the console, adding a webhook and rotating its secret ask you to confirm it's you.
