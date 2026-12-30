---
description: The sandbox, how to ask for production access and broadcasts, growing limits, Retry-After, and why a key or your sending can be stopped.
---

# Sending levels and limits

What a workspace may send depends on its sending level. The same rules apply to the API and the
console.

| Level      | How a workspace gets there                                                                | Sends to                                                     | Per day (rolling 24 h) | Per second |
| ---------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ---------------------- | ---------- |
| `sandbox`  | Every workspace, at first                                                                 | Only its confirmed [sandbox recipients](#sandbox-recipients) | 100                    | 2          |
| `verified` | The owner [asks for production access](#leaving-the-sandbox); mainset approves. It's free | Anyone                                                       | 1,000                  | 10         |
| `grown`    | Automatically, after clean weeks: [growing](#growing)                                     | Anyone                                                       | doubles, up to 50,000  | 50         |

**The daily limit counts recipients:** one email to 3 addresses is 3. **The per-second limit counts
requests:** one `POST /emails`, or one batch, is 1 however many recipients it has. Your level and
limits are in the console: Email → Settings.

If you use msAuth, the email it sends to your apps' users counts towards your daily limit too.

## Sandbox recipients

In the sandbox, a workspace sends only to addresses that have confirmed they want its test mail.
Email → Settings → Sandbox recipients: add an address, and msEmail sends it a confirmation link.
Once its owner presses **Confirm**, you can send to it.

- Up to 10 sandbox recipients per workspace (`403 sandbox_recipient_limit_reached`).
- A link is valid for 7 days; an address still unconfirmed after 7 days is removed. Adding it again
  sends a new link, if the last went out over a minute ago.
- Confirmation emails go to people who may not know you, so they're capped: 10 a day per workspace,
  50 a day per person, and 3 in 7 days to one address, whoever asks (`429 too_many_requests`).
- They can stop your test mail at any time, from the link in that confirmation. The address is then
  gone from your list.

Sending to anyone else in the sandbox answers `403 recipient_not_allowed`, and `details.fields`
says which recipients, by position: `["to.1", "bcc.0"]`.

## Leaving the sandbox

An owner asks in the console: Email → Settings → **Request production access**. msEmail checks the
first three itself, and shows what's still missing:

- a verified domain, with its MAIL FROM;
- a DMARC record on it (see [DMARC](./01-domains.md#dmarc)): `p=none` is enough;
- your passkey: asking needs you to confirm it's you;
- what you send, to whom, and how they signed up (20–2,000 characters).

It's free. A person at mainset reads every request, usually within a working day, and the
workspace's owners get the answer by email.

**If it's declined,** Settings says why, and you can ask again 24 hours later:

| Reason                | Means                                                             |
| --------------------- | ----------------------------------------------------------------- |
| `use_case_unclear`    | It isn't clear what you'll send, or to whom                       |
| `consent_unclear`     | It isn't clear that the recipients agreed to get it               |
| `content_not_allowed` | This kind of email isn't allowed on msEmail                       |
| `domain_not_trusted`  | The domain isn't trusted enough yet, for example because it's new |
| `other`               | It can't be approved as it is                                     |

### What you may send

- **Only to people who expect it:** transactional mail answers something they did, and broadcasts go
  to people who agreed to get them. Never a list you bought, rented, scraped or guessed.
- **From a domain you control,** with a name and a subject that don't mislead, and links that go
  where they say.
- **Never phishing or malware.** Links are [checked](./02-sending.md#link-checks).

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

## A key that suddenly sends too much

A stolen API key sends more in an hour than you ever did. So msEmail compares each hour with your
busiest hour of the last 14 days. When a key sends to **more than 500 recipients in an hour, and
several times more than that busiest hour**, msEmail suspends it. The owners get an email.

- **Every call with it** answers `403 api_key_suspended`. Your other keys keep working.
- **What it queued or scheduled is held,** not sent, for up to 24 hours. It goes out if you resume
  the key, and never if you revoke it.
- **If it was you,** a launch or a new import: Email → API keys → **Resume**. That volume counts as
  normal from then on. You can resume a key once in 24 hours; after that, write to mainset.
- **If it wasn't you:** revoke the key. Then create a new one, and find out how it leaked.

When no single key explains the jump, the whole workspace is paused instead (`volume_spike`), and an
owner resumes it the same way, in Email → Settings.

Planning something big? Spread it: start with a part, and let each hour grow on the one before.

## Paused sending

When a workspace's sending is paused, every send answers `403 sending_paused`, and emails waiting
to go out fail. The owners get an email, and Email → Settings says why:

| Reason           | Paused when                                                                             | Who lifts it               |
| ---------------- | --------------------------------------------------------------------------------------- | -------------------------- |
| `bounce_rate`    | Over the last 7 days, with at least 100 sent, more than **4 %** bounced                 | mainset                    |
| `complaint_rate` | The same, with more than **0.08 %** marked as spam                                      | mainset                    |
| `unsafe_links`   | 3 emails in 24 hours were refused for a link known to be malicious                      | mainset                    |
| `volume_spike`   | The volume [jumped](#a-key-that-suddenly-sends-too-much), and no single key explains it | an owner, once in 24 hours |
| `relay`          | Amazon SES paused the workspace's tenant                                                | mainset, or SES            |
| mainset's words  | A person at mainset paused it                                                           | mainset                    |

The bounce and complaint thresholds are stricter than Amazon SES's own, so msEmail pauses before SES
would act. Emails refused or failed during a pause don't go out by themselves once it's lifted.

Because each workspace has its own tenant and its own suppression list, a pause stops only that
workspace's mail. To stay well under the thresholds:

- send only to people who asked for your mail, and confirm addresses (double opt-in for lists);
- let [suppressions](./04-suppressions.md) do their work: never re-add an address that bounced
  or complained;
- if you email what your users write (a comment, a message), check their links before you do;
- watch bounces and complaints with [webhooks](./06-webhooks.md).

## Broadcasts

[Broadcasts](./08-broadcasts.md) are asked for apart: Email → Settings → **Request broadcasts**.
msEmail checks that:

- the workspace is out of the sandbox;
- the sender profile has your company's name and postal address;
- a [link domain](./01-domains.md#link-domains) works: unsubscribe links are on it.

Then say where the list comes from (20–2,000 characters), choose how people agreed, and paste a
typical broadcast as text (20–5,000). It takes your passkey. mainset reads it, and answers as it does
for production access. Until then you can write and preview drafts.

Broadcasts count against the same daily limit as your transactional mail. To send them from an app,
its API key needs [a permission for it](./08-broadcasts.md#send-with-an-api-key).
