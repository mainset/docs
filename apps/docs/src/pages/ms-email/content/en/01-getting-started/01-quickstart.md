---
description: Verify a domain, confirm a sandbox recipient, create an API key and send your first email with curl or Node, then read its status.
---

# Quickstart

## 1. Add your domain

msEmail sends only from domains you've verified. In the console: your workspace → Email → Sending
domains → **Set up a domain**. Choose one your workspace has, or type a new one, such as `acme.com`.
Once it's verified, mail can go from any address on it or on a subdomain of it: `hello@acme.com`,
`billing@eu.acme.com`.

The console lists the DNS records to publish at your DNS provider:

| Type      | Name                          | Value                                      | Why                                                    |
| --------- | ----------------------------- | ------------------------------------------ | ------------------------------------------------------ |
| TXT       | `_mainset-challenge.acme.com` | Your workspace's own                       | Proves that the domain is yours. Once for all products |
| CNAME × 3 | `<token>._domainkey.acme.com` | `<token>.dkim.amazonses.com`               | DKIM: your domain signs your mail                      |
| MX        | `send.acme.com`               | `feedback-smtp.eu-central-1.amazonses.com` | MAIL FROM, priority 10: bounces come back here         |
| TXT       | `send.acme.com`               | `v=spf1 include:amazonses.com ~all`        | SPF for the MAIL FROM                                  |
| TXT       | `_dmarc.acme.com`             | `v=DMARC1; p=none;`                        | DMARC: needed to leave the sandbox                     |

Copy them from the console: the DKIM tokens are your domain's own. The MX and SPF records go on
`send.acme.com`, so the mail you receive at `acme.com` isn't affected.
[Domains and DNS](../02-guides/01-domains.md) explains each record, DMARC, and what to do on
Cloudflare.

## 2. Wait for verification

msEmail looks for the records by itself for 7 days; **Verify now** on the domain's page checks at once. New
records usually show within minutes, sometimes in a few hours. The domain is `verified` once the
proof, DKIM and the MAIL FROM are there.

## 3. Confirm a sandbox recipient

A new workspace is in the **sandbox**: it sends only to addresses it has confirmed, up to 100
recipients a day. Email → Settings → Sandbox recipients: add your own address, open the email that
arrives, and press **Confirm**. The link is valid for 7 days. A workspace can have up to 10
sandbox recipients.

When you're ready to send to anyone, ask for production access. It's free, and a person answers,
usually within a working day:
[Sending levels and limits](../02-guides/03-sending-levels.md#leaving-the-sandbox).

## 4. Create an API key

Confirm your own email first, with the link we send when you sign up to the console: until then you
can't create a key.

Email → API keys → **Create API key**. The console asks you to confirm it's you with your passkey,
then shows the key, `ms_ek_…`, **once**: copy it into your backend's secrets, as
`MS_EMAIL_API_KEY`.

- **Full access** (`full`) reads, sends and manages: pick it for this quickstart, to read the email
  back below.
- **Sending** (`sending`) only sends, and can be held to one domain: give your app this one in
  production.

> [!WARNING]
> An API key is for your server only. Never put it in a browser, a mobile app or a repository: send
> from your backend.

## 5. Send an email

With curl:

```bash
curl https://api.mainset.io/email/v1/emails \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY" \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: welcome-usr_123' \
  -d '{
    "from": "Acme <hello@acme.com>",
    "to": "ann@example.com",
    "subject": "Welcome to Acme",
    "html": "<p>Hi Ann, welcome to Acme.</p>",
    "text": "Hi Ann, welcome to Acme."
  }'
```

With Node's `fetch`:

```js
const MS_EMAIL = 'https://api.mainset.io/email/v1';

const response = await fetch(`${MS_EMAIL}/emails`, {
  method: 'POST',
  headers: {
    authorization: `Bearer ${process.env.MS_EMAIL_API_KEY}`,
    'content-type': 'application/json',
    // The same key on a retry never sends twice
    'idempotency-key': `welcome-${user.id}`,
  },
  body: JSON.stringify({
    from: 'Acme <hello@acme.com>',
    to: user.email,
    subject: 'Welcome to Acme',
    html: '<p>Welcome to Acme. Your account is ready.</p>',
    text: 'Welcome to Acme. Your account is ready.',
  }),
});

if (!response.ok) {
  const { error } = await response.json(); // error.code: 'recipient_not_allowed', …
  throw new Error(`msEmail: ${error.code}`);
}

const { id, status } = await response.json(); // 'msg_…', 'queued'
```

Both answer `202`, with `{ "id": "msg_…", "object": "email", "status": "queued" }`: msEmail has the
email, and hands it to the relay within seconds. In the sandbox, `to` must be a confirmed sandbox recipient, or the answer is
`403 recipient_not_allowed`.

Anything you put into `html` yourself, such as a user's name, must be HTML-escaped first.
[Templates](../02-guides/05-templates.md) do it for you.

> [!TIP]
> Branch on `error.code`, never on `error.message`: the message is for people and may change. Every
> code is listed in [Errors](../reference/errors.md).

## 6. Read its status

```bash
curl https://api.mainset.io/email/v1/emails/msg_… \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY"
```

```json
{
  "id": "msg_…",
  "object": "email",
  "status": "sent",
  "recipients": [
    { "email": "ann@example.com", "kind": "to", "status": "delivered" }
  ],
  "events": [
    { "type": "queued", "recipient": null, "occurred_at": "…", "detail": {} },
    { "type": "sent", "recipient": null, "occurred_at": "…", "detail": {} },
    {
      "type": "delivered",
      "recipient": "ann@example.com",
      "occurred_at": "…",
      "detail": {}
    }
  ]
}
```

These are the fields to look at: [all of them](../reference/emails.md#email).

The email is `sent` once the relay has it; each recipient then becomes `delivered`, `bounced`…
The console shows the same: Email → Emails. Rather than polling, let msEmail tell you:
[Webhooks](../02-guides/06-webhooks.md).

Next: [every field of a send](../02-guides/02-sending.md),
[leaving the sandbox](../02-guides/03-sending-levels.md#leaving-the-sandbox), and the
[API reference](../reference/api.md).
