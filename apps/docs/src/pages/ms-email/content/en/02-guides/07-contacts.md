---
description: The people you send broadcasts to - contacts with the proof of their consent, audiences with double opt-in, topics they can leave one by one, subscribing again, and deleting their data.
sidebar:
  label: Contacts and audiences
---

# Contacts, audiences and topics

[Broadcasts](./08-broadcasts.md) go to contacts: people who agreed to hear from you, with the proof
that they did. In the console, they're all on Email → Contacts.

| Thing    | Is                                                                                    |
| -------- | ------------------------------------------------------------------------------------- |
| Contact  | `con_…`: an address, optional first and last name, the audiences it's in, its consent |
| Audience | `aud_…`: a list of contacts, such as "Newsletter" or "Customers"                      |
| Topic    | `top_…`: a kind of broadcast, such as "Product news", a contact can leave on its own  |

## Audiences

```bash
curl https://api.mainset.io/email/v1/audiences \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{ "name": "Newsletter", "double_opt_in": true, "from": "Acme <news@acme.com>" }'
```

It answers `201 { audience }`, with its `contact_count` and `subscribed_count`.

- `name` is up to 64 characters, and unique in the workspace (`409 audience_name_taken`). Up to 100
  audiences (`403 audience_limit_reached`).
- `double_opt_in` is on unless you turn it off; `from` is required while it's on (see below). It has
  to be on a verified domain of yours (`422 domain_not_verified`).
- An audience a broadcast is `scheduled` or `sending` to can't be deleted (`409 audience_in_use`,
  with `details.broadcast_id`). Deleting one keeps its contacts.

### Double opt-in

A contact added to a double opt-in audience is `pending`, and gets an email with a link to confirm;
once they press **Confirm** on the page it opens, they're `subscribed`. It proves the address is
theirs and that they meant it, which keeps typos, fake sign-ups and spam traps off your list: the
bounces and complaints that would pause your sending. Without double opt-in, a new contact is
`subscribed` at once. It's decided when the contact is added: joining such an audience later
changes nothing.

**The confirmation comes from you,** not from mainset: from the audience's `from`, an address on
one of your verified domains, naming your company from the sender profile (Email → Settings;
`422 sender_profile_required` without it). It goes out like any of your emails, through your
limits and log:

- msEmail writes it, and its link is hidden in your log (it's `sensitive`).
- Its link is on your own [link domain](./01-domains.md#link-domains)
  (`409 link_domain_required` without one). A workspace in the sandbox can't have one yet, so there
  you can't use double opt-in: leave the sandbox first.
- If it can't be sent (no link domain, a limit, a pause), the contact isn't added either.
- The link is valid for 7 days, and a new one replaces the last. To send it again:
  `POST /contacts/:id/confirmation`, at most 3 a day per contact (`429 too_many_requests`).
- A `pending` contact that never confirms is deleted 30 days after its link expired.

## Add a contact

```bash
curl https://api.mainset.io/email/v1/contacts \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "ann@example.com",
    "first_name": "Ann",
    "audience_ids": ["aud_…"],
    "topics": { "top_…": true },
    "consent": {
      "source": "form",
      "text": "Send me Acme product news by email. I can unsubscribe at any time.",
      "ip": "203.0.113.7",
      "at": "2026-12-21T10:00:00Z"
    }
  }'
```

It answers `201 { contact }`. An address that's a contact already answers `409 contact_exists`,
with `details.contact_id`. A workspace can have up to 10,000 contacts, whatever their status
(`403 contact_limit_reached`).

| Field                     | Notes                                                                                                    |
| ------------------------- | -------------------------------------------------------------------------------------------------------- |
| `email`                   | Required                                                                                                 |
| `first_name`, `last_name` | Optional, for [personalisation](./08-broadcasts.md#personalisation): one line, up to 100 characters each |
| `audience_ids`            | The audiences to add it to, up to 100                                                                    |
| `topics`                  | `{ "<topic id>": true \| false }`: in or out of each topic                                               |
| `consent`                 | Required: see below                                                                                      |

A contact: `id`, `email`, `first_name`, `last_name`, `status`, `audience_ids`, `topics` (its own
choices; a topic not there is at its default), `consent` (not in the list of `GET /contacts`),
`confirmed_at`, `unsubscribed_at`, `created_at`, `updated_at`.

**A new contact for a suppressed address** starts as the suppression says (`complained`,
`unsubscribed` or `bounced`), and nobody is mailed. An address you suppressed yourself (`manual`)
gets no status from it, but no mail reaches it, a confirmation included.

### Consent

Every contact carries the proof of its consent: where it came from, when, from which IP, and the
wording the person agreed to. Data protection law (the GDPR among others) asks you to be able to
show it; msEmail keeps it with the contact, encrypted.

| Field    | Is                                                                                 |
| -------- | ---------------------------------------------------------------------------------- |
| `source` | Required: `form` (your sign-up form), `import`, `api` or `existing_customer`       |
| `text`   | The wording next to the checkbox or button the person used, up to 2,000 characters |
| `ip`     | The IP address they agreed from, IPv4 or IPv6                                      |
| `at`     | When they agreed, in ISO 8601: now if left out, and never in the future            |

Confirming through a double opt-in link adds when and from which IP they confirmed.

## Statuses

The status is the contact's, one for all its audiences:

```
pending ──confirm──► subscribed ──unsubscribe──► unsubscribed ──confirm again──► subscribed
any ──hard bounce──► bounced        any ──complaint──► complained
```

| Status         | Means                                                                    |
| -------------- | ------------------------------------------------------------------------ |
| `pending`      | Added to a double opt-in audience, not confirmed yet: gets no broadcasts |
| `subscribed`   | Gets broadcasts                                                          |
| `unsubscribed` | Unsubscribed: gets no broadcasts, from any audience                      |
| `bounced`      | Their address bounced for good                                           |
| `complained`   | They marked your mail as spam                                            |

**Unsubscribing**, through a broadcast's link, a mail app's one-click button, or
`PATCH /contacts/:id` `{ "status": "unsubscribed" }`, takes effect at once, for every audience. It
adds an `unsubscribe` [suppression](./04-suppressions.md) of scope `broadcast`: your transactional
mail to the address still goes.

A complaint makes any contact `complained`; a hard bounce makes a `pending` or `subscribed` one
`bounced`.

## Subscribing again

Subscribing again is the person's own act, never yours: `PATCH` can't do it, and `POST /contacts`
for the same address is a `409 contact_exists`. When someone who unsubscribed signs up on your form
again:

1. Call `POST /contacts/:id/confirmation` with their new `consent`:

   ```bash
   curl https://api.mainset.io/email/v1/contacts/con_…/confirmation \
     -H "Authorization: Bearer $MS_EMAIL_API_KEY" \
     -H 'Content-Type: application/json' \
     -d '{ "consent": { "source": "form", "text": "Send me Acme product news by email.", "ip": "203.0.113.7" } }'
   ```

2. msEmail answers `202 { "status": "sent" }`, and emails them a confirmation link, from the
   `from` of one of the contact's audiences (a double opt-in one first;
   `409 audience_sender_required` if none has one). It's transactional mail, so their unsubscribe
   doesn't stop it. The contact stays `unsubscribed` meanwhile, and the new consent waits apart
   from the old one.
3. Only their press of **Confirm** makes them `subscribed` again: the new consent replaces the old,
   and the unsubscribe suppression is lifted. If they unsubscribe in between, the link stops
   working.

This mail goes past someone's unsubscribe, so it's rare by rule: at most **2 in 30 days** per
contact (`429 too_many_requests`), on top of the 3 a day every confirmation has. A `complained` or
`bounced` contact can't be asked (`409 contact_not_confirmable`).

## Topics

An audience is who; a topic is what. A topic lets a contact stop one kind of broadcast, such as
"Product news", and keep the others, such as "Security notices", from the preferences page every
broadcast links to.

```bash
curl https://api.mainset.io/email/v1/topics \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{ "name": "Product news", "description": "What we shipped this month", "default_subscribed": true }'
```

- **`default_subscribed: true`** (opt-out): every subscribed contact is in the topic until they
  leave it.
- **`default_subscribed: false`** (opt-in): only the contacts who join it, with `topics` on the
  contact or on the preferences page.

`default_subscribed` is required, and set once: `PATCH` changes only `name` and `description`.
A name is up to 64 characters and unique (`409 topic_name_taken`), a description up to 300. Up to 50
topics (`403 topic_limit_reached`).

**Deleting a topic** isn't possible while a broadcast is `scheduled` or `sending` to it
(`409 topic_in_use`). Drafts for it stay, but can't be sent until you
[choose again](./08-broadcasts.md#when-its-topic-was-deleted): they never go to the whole audience by
themselves. `GET /topics/:id` says how many there are: `{ topic, draft_broadcasts }`.

## Deleting a contact

`DELETE /contacts/:id` (`204`) erases the contact: its details, consent, audiences and topic
choices. Use it when someone asks you to delete their data.

Every suppression of the address stays (`unsubscribe`, `complaint`, `hard_bounce`, `manual`),
holding only what's needed to recognize the address: a keyed hash, and the address encrypted. The
person's no still stands: if the address comes back in a later import, the new contact starts from
those suppressions.

## Routes

| Route                                   | Permission        | Answers                                                                                                              |
| --------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------- |
| `GET /contacts`                         | `read`            | `{ contacts, next_cursor }`, newest first, without `consent`. `?audience_id=`, `?status=`, `?email=`                 |
| `POST /contacts`                        | `manage`          | `201 { contact }`                                                                                                    |
| `GET /contacts/:id`                     | `read`            | `{ contact }`, with its consent                                                                                      |
| `PATCH /contacts/:id`                   | `manage`          | `first_name`, `last_name` (`null` clears), `audience_ids` (the new set), `topics` (merged), `status: "unsubscribed"` |
| `DELETE /contacts/:id`                  | `manage`          | `204`                                                                                                                |
| `POST /contacts/:id/confirmation`       | `manage`          | `{ consent? }`. `202 { status }`: the confirmation link again, or a request to subscribe again (`consent` required)  |
| `GET /audiences`                        | `read`            | `{ audiences }`: all of them, newest first                                                                           |
| `POST /audiences`                       | `manage`          | `{ name, double_opt_in?, from? }`. `201 { audience }`                                                                |
| `GET`, `PATCH`, `DELETE /audiences/:id` | `read` / `manage` | `{ audience }`; `DELETE`: `204`                                                                                      |
| `GET /topics`                           | `read`            | `{ topics }`: all of them                                                                                            |
| `POST /topics`                          | `manage`          | `{ name, description?, default_subscribed }`. `201 { topic }`                                                        |
| `GET`, `PATCH`, `DELETE /topics/:id`    | `read` / `manage` | `{ topic }`; `GET`: `{ topic, draft_broadcasts }`; `PATCH` takes `name`, `description`; `DELETE`: `204`              |

Contacts count as usage while subscribed: see [Usage](./09-usage-and-retention.md).
[Webhooks](./06-webhooks.md) tell you as contacts subscribe and unsubscribe.
