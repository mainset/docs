---
description: The sandbox, production access and growing limits; the daily and per-second limits, Retry-After, the API's rate limits, and why sending gets paused.
---

# Sending levels and limits

What a workspace may send depends on its sending level. The same rules apply to the API and the
console.

| Level      | How a workspace gets there                                                     | Sends to                                                     | Per day (rolling 24 h) | Per second |
| ---------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------ | ---------------------- | ---------- |
| `sandbox`  | Every workspace, at first                                                      | Only its confirmed [sandbox recipients](#sandbox-recipients) | 100                    | 2          |
| `verified` | The owner [asks for production access](#leaving-the-sandbox); mainset approves | Anyone                                                       | 1,000                  | 10         |
| `grown`    | Automatically, after clean weeks: [growing](#growing)                          | Anyone                                                       | doubles, up to 50,000  | 50         |

**The daily limit counts recipients:** one email to 3 addresses is 3. **The per-second limit counts
requests:** one `POST /emails`, or one batch, is 1 however many recipients it has. Your level and
limits are in the console: Email → Settings.

## Sandbox recipients

In the sandbox, a workspace sends only to addresses that have confirmed they want its test mail.
Email → Settings → Sandbox recipients: add an address, and msEmail sends it a confirmation link.
Once its owner presses **Confirm**, you can send to it.

- Up to 10 sandbox recipients per workspace (`403 sandbox_recipient_limit_reached`).
- A link is valid for 7 days; an address still unconfirmed after 7 days is removed. Adding it again
  sends a new link, if the last went out over a minute ago.
- Confirmation emails are capped: at most 20 a day per workspace (`429 too_many_requests`).

Sending to anyone else in the sandbox answers `403 recipient_not_allowed`, and `details.fields`
says which recipients, by position: `["to.1", "bcc.0"]`.

## Leaving the sandbox

Before you ask:

- verify your domain, **with DMARC** (see [DMARC](./01-domains.md#dmarc));
- have a passkey: asking needs you to confirm it's you.

Then, as the workspace's owner: Email → Settings → **Request production access**. Describe what
you send, to whom, and how people come to be on your lists (20–2,000 characters). mainset reviews
every request, and the workspace becomes `verified` once it's approved. You can ask once, from the
sandbox only (`409 conflict` otherwise); the console shows when you asked.

## Growing

A `verified` or `grown` workspace's daily limit doubles, and a `verified` one becomes `grown`, when
all of these hold:

- 7 days have passed since its level was set, or since its limit last doubled;
- over the last 7 days it sent to at least 100 recipients, with bounces under **2 %** and
  complaints under **0.05 %**;
- in the last 24 hours, it sent at least half of its daily limit. A limit nobody uses is only room
  for a stolen key.

It's checked every 15 minutes, and goes up to 50,000 a day; beyond that, mainset raises it. The
per-second limit stays at 50.

## Over a limit

- **`429 sending_rate_exceeded`**: the per-second limit, counted in requests (a
  [batch](./02-sending.md#batches) is one).
- **`429 daily_quota_exceeded`**: the daily limit, counted in recipients of the emails accepted in
  the last 24 hours. Cancelled emails and wholly suppressed ones don't count. Broadcasts and their
  tests count like any send.

Both come with a `Retry-After` header and `details.retry_after_seconds`: when to try again. Nothing
is queued for you: retry the request then, with the same `Idempotency-Key`. The daily limit can
mean hours to wait, so keep the email in your own queue rather than holding a request open. A
retry example is in [Sending](./02-sending.md#idempotency).

A broadcast that reaches the daily limit doesn't fail: it waits, still `sending`, and goes on once
the rolling 24 hours have room. No recipient is failed or skipped for it. See
[Broadcasts](./08-broadcasts.md#sending-pace).

## The API's rate limits

These protect the API itself, whatever the sending level:

| What                   | Limit                         |
| ---------------------- | ----------------------------- |
| Requests               | 600 a minute per API key      |
| Failed authentications | 60 per 15 minutes per IP      |
| Changes in the console | 120 per 15 minutes per person |
| Checking a domain      | once per 10 s per domain      |

Past one: `429 too_many_requests`, with `Retry-After`.

## Paused sending

When a workspace's sending is paused, every send answers `403 sending_paused`, and emails waiting
to go out fail. Sending is paused:

- **by msEmail**, when over the last 7 days (with at least 100 sent) bounces passed **4 %** or
  complaints **0.08 %**. These are stricter than Amazon SES's own, so msEmail pauses before SES
  would act;
- **by the relay**, when Amazon SES pauses the workspace's tenant;
- **by mainset**, with a reason the workspace sees.

The console shows the pause and its reason (`bounce_rate`, `complaint_rate`, or mainset's words) on
Email → Settings. Only mainset lifts a pause, after looking at what happened; it never lifts by
itself.

Because each workspace has its own tenant and its own suppression list, a pause stops only that
workspace's mail. To stay well under the thresholds:

- send only to people who asked for your mail, and confirm addresses (double opt-in for lists);
- let [suppressions](./04-suppressions.md) do their work: never re-add an address that bounced
  or complained;
- watch bounces and complaints with [webhooks](./06-webhooks.md).

## Broadcasts

[Broadcasts](./08-broadcasts.md) need more than a level: mainset enables them per workspace, after
looking at where your list comes from, and they need the sender profile (your company's name and
postal address) in Email → Settings. Their messages count against the same daily limit as your
transactional mail.
