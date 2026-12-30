---
description: What msEmail counts as usage - recipients sent and contact-days - where to see it, and how long it keeps messages, content and everything else.
---

# Usage and retention

## What's counted

| Meter            | Unit          | Counted                                                                      |
| ---------------- | ------------- | ---------------------------------------------------------------------------- |
| `email.sent`     | `recipient`   | When the relay accepts an email: its recipients, without the suppressed ones |
| `email.contacts` | `contact_day` | Once a day: the workspace's subscribed contacts                              |

- An email to 3 addresses is 3 recipients. A batch is its emails, and a broadcast its messages,
  one per contact. A broadcast's [tests](./08-broadcasts.md#tests) count too, and so does what msAuth
  sends from your app's [own address](/en/docs/ms-auth/guides/emails).
- Not counted: emails that failed, were cancelled, or were wholly suppressed; a replay of the same
  `Idempotency-Key`; an email that went out twice by accident, which counts once.
- 1,000 subscribed contacts all month is about 30,000 contact-days. Unsubscribed, bounced,
  complained and pending contacts don't count.

Usage holds no personal data: counts, never addresses.

## Where to see it

In the console: Email → Usage, by day and in total.

With an API key, `GET /usage` answers the same. It needs the `read` permission, so a `full` key
reads it; a `sending` key gets `403 permission_denied`.

```bash
curl "https://api.mainset.io/email/v1/usage?from=2026-12-01&to=2026-12-21" \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY"
```

- `from` and `to` are days (`YYYY-MM-DD`), inclusive, in UTC, `from` first. Without them: the
  current month so far. At most 366 days; anything else answers `400 invalid_period`.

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

`meters` holds every meter's total for the period, `0` included; `days` holds each day and meter
with something counted.

## How long things are kept

| What                                                                                     | Kept                                                                                             |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| An email's content (`html`, `text`)                                                      | 72 hours                                                                                         |
| A [sensitive](./02-sending.md#sensitive-content) email's content                         | Until the relay has it; it's never shown                                                         |
| An email, its recipients and events                                                      | 30 days, its `Idempotency-Key` with it                                                           |
| Webhook deliveries and their payloads                                                    | 30 days                                                                                          |
| Suppressions                                                                             | Until you remove them. Deleting a contact keeps its address's                                    |
| Contacts and their consent                                                               | Until you delete them. A `pending` contact who never confirmed: 30 days after their link expired |
| [Confirmation links](./07-contacts.md#double-opt-in)                                     | 7 days, and a re-subscription's new consent with them while it waits                             |
| Broadcasts, with their [stats](./08-broadcasts.md#stats)                                 | Until you delete them (a draft)                                                                  |
| What you wrote when asking for [production access or broadcasts](./03-sending-levels.md) | Always, for the review only                                                                      |
| Usage                                                                                    | Always: it holds no personal data                                                                |
| The console's audit log                                                                  | 400 days: who did what, with their IP address and browser                                        |

After 72 hours an email's log entry stays, without its content: `GET /emails/:id` answers `html`
and `text` as `null`. After 30 days the email is gone: `404 email_not_found`.

## How personal data is kept

- **Encrypted:** recipients, subjects and content; contacts' addresses, names and consent;
  suppressed addresses; webhook payloads and secrets. Each value is encrypted on its own
  (AES-256-GCM), and addresses are looked up by a keyed hash.
- **Links checked** with Google's Web Risk go without what could name a person: see
  [Link checks](./02-sending.md#link-checks).
- **Never in a log:** addresses, names, consent, subjects, content, API keys, webhook secrets and
  the tokens in unsubscribe, preferences and confirmation links stay out of msEmail's logs, its
  audit log and usage.
- **Link pages:** what a person does on an unsubscribe, preferences or confirmation page is in the
  audit log without their IP address. The IP of a double opt-in confirmation is kept only in the
  contact's encrypted consent, as its proof.
- **API keys** are stored as a keyed hash: msEmail can check a key, but can't show it again.
- **Sent through** Amazon SES in eu-central-1 (Frankfurt), which delivers the mail and reports
  bounces and complaints back.

To delete a person's data, delete their contact: see
[Deleting a contact](./07-contacts.md#deleting-a-contact). Their emails leave the log after 30 days.
Their address's suppressions stay, so a person who said no is never mailed again by mistake.

**To close a workspace,** an owner opens its **Settings**:
[Close a workspace](../../../../workspace/content/en/03-close.md). Everything above goes 7 days later, but usage and, for its 400
days, the audit log.
