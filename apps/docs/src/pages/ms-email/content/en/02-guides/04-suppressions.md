---
description: The addresses your workspace never sends to again - hard bounces, complaints, unsubscribes - and how to look them up, add and remove them.
sidebar:
  label: Suppressions
---

# Suppressions, bounces and complaints

A suppression is an address your workspace never sends to again. msEmail checks the list before
every send, and leaves suppressed recipients out:

- the email goes to the others, and each left-out recipient's status is `suppressed`;
- when every recipient is suppressed, nothing is sent: the email's status is `suppressed`, and it
  isn't counted as usage.

The list is your workspace's own. Someone who bounced or complained about another customer's mail
still gets yours, and your bounces never stop anyone else's mail.

A suppression stops **every** email from the workspace to that address, transactional ones
included.

## Why an address is suppressed

| Reason        | Added when                                                     | You can remove it |
| ------------- | -------------------------------------------------------------- | :---------------: |
| `hard_bounce` | A message to it bounced permanently: the address doesn't exist |         ✓         |
| `complaint`   | Its owner marked your mail as spam                             |                   |
| `unsubscribe` | Its owner unsubscribed from one of your broadcasts             |                   |
| `manual`      | You added it                                                   |         ✓         |

Only a permanent bounce suppresses the address. A temporary one (a full mailbox, a server that's
down) suppresses nothing: the recipient is `delayed` while the relay keeps trying, and `bounced` if
it gives up, with a `bounce.type` that says it wasn't permanent.

A complaint or an unsubscribe about an address that's already suppressed for another reason takes
its place, and locks it.

**Bounces and complaints come back to you** as the recipient's status (`bounced`, `complained`), as
events in `GET /emails/:id`, and as [webhooks](./06-webhooks.md) (`email.bounced`, with
`bounce.type`, and `email.complained`). A contact's status follows too: `bounced` or `complained`.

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

| Route                      | Permission | Answers                                                                      |
| -------------------------- | ---------- | ---------------------------------------------------------------------------- |
| `GET /suppressions`        | `read`     | `{ suppressions, next_cursor }`; `?email=` looks one address up              |
| `POST /suppressions`       | `manage`   | `201 { suppression }` with reason `manual`; `200` if it's suppressed already |
| `DELETE /suppressions/:id` | `manage`   | `204`. A `complaint` or `unsubscribe` answers `409 suppression_locked`       |

A suppression: `id`, `email`, `reason`, `message_id` (the email that caused it, if any),
`created_at`.

## Removing one

Remove a `hard_bounce` only when you know the address works again, such as when its owner fixed a
typo in their account. Sending to an address that bounces again counts against your bounce rate.

A `complaint` or an `unsubscribe` can't be removed through the API or the console: it's the
person's own choice, and only they can undo it, by subscribing again.

Suppressions are kept until removed. A `complaint` or an `unsubscribe` stays even when you delete
the contact: see [Contacts](./07-contacts.md#deleting-a-contact).
