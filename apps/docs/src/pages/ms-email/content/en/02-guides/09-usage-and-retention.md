---
description: What msEmail counts as usage - recipients sent and contact-days - where to see it, and how long it keeps messages, content and everything else.
---

# Usage and retention

## What's counted

| Meter            | Unit          | Counted                                                                      |
| ---------------- | ------------- | ---------------------------------------------------------------------------- |
| `email.sent`     | `recipient`   | When the relay accepts an email: its recipients, without the suppressed ones |
| `email.contacts` | `contact_day` | Once a day: the workspace's subscribed contacts                              |

- An email to 3 addresses is 3 recipients. A batch is its emails, and a broadcast its messages.
- Not counted: emails that failed, were cancelled, or were wholly suppressed; a replay of the same
  `Idempotency-Key`; an email that went out twice by accident, which counts once.
- 1,000 subscribed contacts all month is about 30,000 contact-days. Unsubscribed, bounced,
  complained and pending contacts don't count.

Usage holds no personal data: counts, never addresses.

## Where to see it

In the console: Email → Usage, by day and in total.

The console reads it from `GET /usage`, one of its own routes: it takes a signed-in member's
session, not an API key.

```
GET https://my.mainset.io/email/v1/console/workspaces/<workspace>/usage?from=2026-12-01&to=2026-12-21
```

- `from` and `to` are days (`YYYY-MM-DD`), inclusive, in UTC. Without them: the current month so
  far. At most 366 days; anything else answers `400 invalid_period`.

```json
{
  "period": { "from": "2026-12-01", "to": "2026-12-21" },
  "meters": [
    { "meter": "email.sent", "unit": "recipient", "quantity": 1840 },
    { "meter": "email.contacts", "unit": "contact_day", "quantity": 25200 }
  ],
  "days": [
    { "day": "2026-12-01", "meter": "email.sent", "quantity": 92 },
    { "day": "2026-12-01", "meter": "email.contacts", "quantity": 1200 }
  ]
}
```

## How long things are kept

| What                                                             | Kept                                     |
| ---------------------------------------------------------------- | ---------------------------------------- |
| An email's content (`html`, `text`)                              | 72 hours                                 |
| A [sensitive](./02-sending.md#sensitive-content) email's content | Until the relay has it; it's never shown |
| An email, its recipients and events                              | 30 days, its `Idempotency-Key` with it   |
| Webhook deliveries and their payloads                            | 30 days                                  |
| Suppressions, contacts and their consent                         | Until you remove them                    |
| Usage, and the console's audit log                               | Always: they hold no personal data       |

After 72 hours an email's log entry stays, without its content: `GET /emails/:id` answers `html`
and `text` as `null`. After 30 days the email is gone: `404 email_not_found`.

## How personal data is kept

- **Encrypted:** recipients, subjects and content; contacts' addresses, names and consent;
  suppressed addresses; webhook payloads and secrets. Each value is encrypted on its own
  (AES-256-GCM), and addresses are looked up by a keyed hash.
- **Never in a log:** addresses, subjects, content, API keys and webhook secrets stay out of
  msEmail's logs, its audit log and usage.
- **API keys** are stored as a keyed hash: msEmail can check a key, but can't show it again.
- **Sent through** Amazon SES in eu-central-1 (Frankfurt), which delivers the mail and reports
  bounces and complaints back.

To delete a person's data, delete their contact: see
[Deleting a contact](./07-contacts.md#deleting-a-contact). Their emails leave the log after 30 days.
