---
title: Overview
description: msEmail sends your product's email through an HTTP API, and broadcasts to your subscribers, from your own verified domains, with a reputation that is yours alone.
---

msEmail is email for your product, in two layers:

- **Transactional:** an HTTP API for the mail your app sends one person at a time: sign-in links,
  receipts, notifications. Scheduling, batches, templates and webhooks included.
- **Broadcasts:** contacts with their consent, audiences and topics, and newsletters to them, built
  from blocks, with an unsubscribe link in every one.

Emails, domains, templates, contacts, broadcasts and usage are in the API, with an API key, and in the
console. [In the console only](./02-guides/10-keys-and-limits.md#in-the-console-only): API keys, adding
webhooks, settings, sandbox recipients, the audit log, and asking to send more.

| What     | Where                                       |
| -------- | ------------------------------------------- |
| Base URL | `https://api.mainset.io/email/v1`           |
| Console  | `https://my.mainset.io/w/<workspace>/email` |

> [!NOTE]
> msEmail isn't open to everybody yet. If the console says that it isn't available in your workspace, write to
> [contact@mainset.io](mailto:contact@mainset.io) and say what you want to send.

## Your reputation is your own

Mailbox providers judge a sender by its record: how often its mail bounces, how often people mark
it as spam. msEmail keeps that record per workspace:

- **Your own sending tenant.** msEmail sends through Amazon SES in eu-central-1 (Frankfurt), and
  every workspace has a tenant of its own there. If another customer's mail bounces or draws
  complaints, only their sending is paused; yours carries on.
- **Your own suppression list.** An address that bounced or complained about your mail is
  suppressed for your workspace only. Someone who marked another customer's mail as spam still gets
  yours.
- **Unsubscribing stops broadcasts, never your product's mail.** Someone who unsubscribes from your
  newsletter still gets their password resets and receipts. See
  [Suppressions](./02-guides/04-suppressions.md).
- **Only your own domains.** You send only from domains you've verified: your DKIM signs the mail,
  bounces go to your own MAIL FROM, and DMARC aligns with your domain.
- **No shared link domains.** Unsubscribe pages and tracked clicks are on
  [a subdomain of yours](./02-guides/01-domains.md#link-domains), such as `links.acme.com`. A
  spammer's links can't get a shared domain blocklisted under your mail: there is none.
- **A stolen key is stopped.** A key that suddenly sends far more than ever before is suspended, and
  what it queued is [held until you decide](./02-guides/03-sending-levels.md#a-key-that-suddenly-sends-too-much).
  A key can work [only from your own servers](./02-guides/10-keys-and-limits.md#only-from-your-own-servers), and what it
  sends to an audience [waits for an hour](./02-guides/08-broadcasts.md#the-wait), so you can stop it.

## Sending levels

Every workspace starts in the **sandbox**: it sends only to addresses it has confirmed, up to 100
recipients a day. When you're ready, ask for production access in the console. It's free: once
mainset approves it, the workspace is **verified** and sends to anyone, up to 1,000 recipients a day. After
7 days of clean sending (few bounces, fewer complaints), the daily limit doubles, and keeps
doubling every 7 days up to 50,000 (**grown**). See
[Sending levels and limits](./02-guides/03-sending-levels.md).

## Concepts

| Thing       | Looks like | Notes                                                                                                                                                                                    |
| ----------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Domain      | `dom_…`    | A domain you send from, once its DNS records are verified.                                                                                                                               |
| API key     | `ms_ek_…`  | **Server only.** Shown once. `full`, or `sending` only (optionally held to one domain). Works only from your servers' addresses if you give them. Sends broadcasts only if you allow it. |
| Email       | `msg_…`    | One message, to up to 50 recipients, each with a delivery status of its own.                                                                                                             |
| Suppression | `sup_…`    | An address the workspace stops sending to: all mail, or broadcasts only (an unsubscribe).                                                                                                |
| Template    | `tpl_…`    | A subject and content with `{{ variables }}`, escaped for you.                                                                                                                           |
| Webhook     | `whk_…`    | Your HTTPS endpoint, told about deliveries, bounces, clicks… Signed.                                                                                                                     |
| Contact     | `con_…`    | A person you may send broadcasts to, with the proof of their consent.                                                                                                                    |
| Audience    | `aud_…`    | A list of contacts, with double opt-in by default.                                                                                                                                       |
| Topic       | `top_…`    | A kind of broadcast a contact can leave while keeping the others.                                                                                                                        |
| Broadcast   | `bro_…`    | A newsletter to an audience, built from blocks.                                                                                                                                          |

## Roles

| Can                                                                                  | Owner | Member |
| ------------------------------------------------------------------------------------ | :---: | :----: |
| See emails, domains, suppressions, templates, webhooks, contacts, broadcasts, usage  |   ✓   |   ✓    |
| Send, and cancel a scheduled email                                                   |   ✓   |        |
| Change domains, templates, webhooks, contacts, broadcasts, settings; manage API keys |   ✓   |        |

[Inviting people](/en/docs/ms-secrets/guides/members-and-invitations) is the workspace's, in the
console. API keys have permissions of their own: see [Keys and limits](./02-guides/10-keys-and-limits.md#what-a-key-can-do).

## Where to start

1. [Quickstart](./01-getting-started/01-quickstart.md): verify a domain, create a key, send.
2. [Sending](./02-guides/02-sending.md): every field, idempotency, scheduling, batches.
3. [Webhooks](./02-guides/06-webhooks.md): hear about deliveries and bounces, and verify the
   signature.
4. [Broadcasts](./02-guides/08-broadcasts.md): contacts, consent and newsletters.

Everything else: [domains and DNS](./02-guides/01-domains.md),
[suppressions](./02-guides/04-suppressions.md), [templates](./02-guides/05-templates.md),
[contacts](./02-guides/07-contacts.md), [usage and retention](./02-guides/09-usage-and-retention.md),
[keys and limits](./02-guides/10-keys-and-limits.md), the [API reference](./reference/api.md) and the
[errors](./reference/errors.md).
