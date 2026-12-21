---
description: The people you send broadcasts to - contacts with the proof of their consent, audiences with double opt-in, topics they can leave one by one, and deleting their data.
sidebar:
  label: Contacts and audiences
---

# Contacts, audiences and topics

[Broadcasts](./08-broadcasts.md) go to contacts: people who agreed to hear from you, with the proof
that they did.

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
  -d '{ "name": "Newsletter", "double_opt_in": true }'
```

**Double opt-in** is on by default. A contact added to such an audience is `pending`, and gets an
email with a link to confirm; once they press **Confirm**, they're `subscribed`. The link is valid
for 7 days. It proves the address is theirs and that they meant it, which keeps typos, fake
sign-ups and spam traps off your list: the bounces and complaints that would pause your sending.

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

| Field                     | Notes                                                               |
| ------------------------- | ------------------------------------------------------------------- |
| `email`                   | Required                                                            |
| `first_name`, `last_name` | Optional, for [personalisation](./08-broadcasts.md#personalisation) |
| `audience_ids`            | The audiences to add it to                                          |
| `topics`                  | `{ "<topic id>": true \| false }`: in or out of each topic          |
| `consent`                 | Required: see below                                                 |

### Consent

Every contact carries the proof of its consent: where it came from, when, from which IP, and the
wording the person agreed to. Data protection law (the GDPR among others) asks you to be able to
show it; msEmail keeps it with the contact, encrypted.

| Field    | Is                                                                           |
| -------- | ---------------------------------------------------------------------------- |
| `source` | Required: `form` (your sign-up form), `import`, `api` or `existing_customer` |
| `text`   | The wording next to the checkbox or button the person used                   |
| `ip`     | The IP address they agreed from                                              |
| `at`     | When they agreed                                                             |

`GET /contacts/:id` includes the consent.

## Statuses

| Status         | Means                                                                    |
| -------------- | ------------------------------------------------------------------------ |
| `pending`      | Added to a double opt-in audience, not confirmed yet: gets no broadcasts |
| `subscribed`   | Gets broadcasts                                                          |
| `unsubscribed` | Unsubscribed: from every audience at once                                |
| `bounced`      | Their address bounced for good                                           |
| `complained`   | They marked your mail as spam                                            |

Unsubscribing, through a broadcast's link or its one-click header, sets `unsubscribed` for every
audience, and adds an `unsubscribe` [suppression](./04-suppressions.md). Bounces and complaints set
the status from the suppression that follows them.

`PATCH /contacts/:id` changes a contact's name, audiences and topics, but it **can't subscribe
someone who unsubscribed**: only they can, by subscribing again.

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
- **`default_subscribed: false`** (opt-in): only the contacts who joined it, with `topics` on the
  contact or on the preferences page.

## Deleting a contact

`DELETE /contacts/:id` erases the contact: its address, name and consent. Use it when someone asks
you to delete their data.

If they unsubscribed or complained, that suppression stays, holding only what's needed to recognize
the address (a keyed hash, and the address encrypted). So the person won't get your mail again if
the address comes back in a later import.

## Routes

| Route                                           | Permission | Notes                                                                 |
| ----------------------------------------------- | ---------- | --------------------------------------------------------------------- |
| `GET /contacts`                                 | `read`     | Filters: `?audience_id=`, `?status=`, `?email=`                       |
| `POST /contacts`                                | `manage`   | `{ email, first_name?, last_name?, audience_ids?, topics?, consent }` |
| `GET /contacts/:id`                             | `read`     | With its consent                                                      |
| `PATCH /contacts/:id`                           | `manage`   | Name, audiences, topics                                               |
| `DELETE /contacts/:id`                          | `manage`   | Erases it                                                             |
| `GET /audiences`, `GET /audiences/:id`          | `read`     |                                                                       |
| `POST /audiences`                               | `manage`   | `{ name, double_opt_in }`                                             |
| `PATCH /audiences/:id`, `DELETE /audiences/:id` | `manage`   |                                                                       |
| `GET /topics`                                   | `read`     |                                                                       |
| `POST /topics`                                  | `manage`   | `{ name, description?, default_subscribed }`                          |
| `PATCH /topics/:id`, `DELETE /topics/:id`       | `manage`   |                                                                       |

Contacts count as usage while subscribed: see [Usage](./09-usage-and-retention.md).
[Webhooks](./06-webhooks.md) tell you as contacts subscribe and unsubscribe.
