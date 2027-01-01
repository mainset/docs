---
description: The addresses your workspace stops sending to - hard bounces and complaints stop all mail, an unsubscribe stops broadcasts only - and how to look them up, add and remove them.
sidebar:
  label: Suppressions
---

# Suppressions, bounces and complaints

A suppression is an address your workspace stops sending to. msEmail checks the list before every
send, and leaves suppressed recipients out:

- the email goes to the others, and each left-out recipient's status is `suppressed`;
- when every recipient is suppressed, nothing is sent: the email's status is `suppressed`, and it
  isn't counted as usage.

The list is your workspace's own. Someone who bounced or complained about another customer's mail
still gets yours, and your bounces never stop anyone else's mail.

## Two scopes: all mail, or broadcasts only

Every suppression has a `scope`:

| Scope       | Stops                                                        | Reasons                              |
| ----------- | ------------------------------------------------------------ | ------------------------------------ |
| `all`       | Every email from the workspace: transactional and broadcasts | `hard_bounce`, `complaint`, `manual` |
| `broadcast` | Broadcasts only. Your transactional mail still goes          | `unsubscribe`                        |

**Unsubscribing from your newsletter never cuts anyone off from your product.** Someone who
unsubscribes still gets their password resets, receipts and sign-in links: an unsubscribe is from
marketing, as CAN-SPAM and one-click unsubscribe (RFC 8058) mean it.

- Emails you send with `POST /emails` and `POST /emails/batch` check scope `all` only, when they're
  accepted and again just before they go out.
- A broadcast's messages, and its tests, check both scopes.

One address can have both kinds: an unsubscribe and, later, a hard bounce. They live side by side:
an unsubscribe never replaces or weakens an `all` suppression, and removing a `manual` or
`hard_bounce` one never lifts an unsubscribe.

## Why an address is suppressed

| Reason        | Scope       | Added when                                                  | You can remove it |
| ------------- | ----------- | ----------------------------------------------------------- | :---------------: |
| `hard_bounce` | `all`       | A message to it bounced permanently                         |         ✓         |
| `complaint`   | `all`       | Its owner marked your mail as spam                          |                   |
| `manual`      | `all`       | You added it                                                |         ✓         |
| `unsubscribe` | `broadcast` | Its owner unsubscribed, or you set a contact `unsubscribed` |                   |

Only a permanent bounce suppresses the address. A temporary one (a full mailbox, a server that's
down) suppresses nothing: the recipient is `delayed` while the relay keeps trying, and `bounced` if
it gives up, with `bounce.type` `transient` (or `undetermined`) rather than `permanent`.

A complaint about an address you suppressed already (`manual`, or a `hard_bounce`) takes that
suppression's place, and locks it.

**Bounces and complaints come back to you** as the recipient's status (`bounced`, `complained`), as
events in `GET /emails/:id`, and as [webhooks](./06-webhooks.md) (`email.bounced`, with `bounce`,
and `email.complained`). A [contact's](./07-contacts.md#statuses) status follows too: a complaint
makes it `complained`, a hard bounce `bounced`.

## Look up, add, remove

In the console: Email → Suppressions. With the API:

```bash
# Is this address suppressed?
curl 'https://api.mainset.io/email/v1/suppressions?email=ann@example.com' \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY"

# Never send to it again
curl https://api.mainset.io/email/v1/suppressions \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{ "email": "ann@example.com" }'

# Send to it again
curl -X DELETE https://api.mainset.io/email/v1/suppressions/sup_… \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY"
```

| Route                      | Permission | Answers                                                                                        |
| -------------------------- | ---------- | ---------------------------------------------------------------------------------------------- |
| `GET /suppressions`        | `read`     | `{ suppressions, next_cursor }`; `?email=` looks one address up (up to one per scope)          |
| `POST /suppressions`       | `manage`   | `201 { suppression }`, reason `manual`, scope `all`; `200` if it's suppressed in `all` already |
| `DELETE /suppressions/:id` | `manage`   | `204`. A `complaint` or an `unsubscribe` answers `409 suppression_locked`                      |

A suppression: `id`, `email`, `scope`, `reason`, `message_id` (the email that caused it, if any),
`is_removable`, `created_at`. When `is_removable` is `false`, deleting it answers `409`.

## Removing one

Remove a `hard_bounce` only when you know the address works again, such as when its owner fixed a
typo in their account. Sending to an address that bounces again counts against your bounce rate.
msEmail lifts it at Amazon SES too; if SES doesn't answer, nothing changes and you get
`503 relay_unavailable`: try again.

A contact whose `manual` suppression you remove gets your next broadcast, and counts as new in it. One that was
[confirmed before](./08-broadcasts.md#once-its-confirmed) stays as it was, so they don't get that one.

A `complaint` or an `unsubscribe` can't be removed through the API or the console: it's the
person's own choice.

- **An unsubscribe** is lifted only by the person, when they confirm a subscription again through
  a link you ask msEmail to send them: see [Subscribing again](./07-contacts.md#subscribing-again).
- **A complaint** is never lifted.

Suppressions are kept until removed. Deleting a contact keeps every suppression of its address:
see [Deleting a contact](./07-contacts.md#deleting-a-contact).
