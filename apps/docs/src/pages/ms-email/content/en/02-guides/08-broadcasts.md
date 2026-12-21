---
description: Send a newsletter to an audience - content built from blocks, personalisation, the footer every broadcast carries and why, the sending pace, click stats.
---

# Broadcasts

A broadcast is one email to an audience's subscribed contacts: a newsletter, a product update. You
write it from blocks; msEmail renders it to email-safe HTML, sends it to each contact at your
workspace's pace, and adds the footer and the unsubscribe headers that bulk mail needs.

## Before the first one

- **Broadcasts enabled.** mainset enables them per workspace, after looking at where your list
  comes from. Until then, sending one answers `403 broadcasts_not_enabled`.
- **A sender profile.** Email → Settings: your company's name and postal address, for the footer.
  Without them, `422 sender_profile_required`.
- **A verified domain** for `from`: see [Domains and DNS](./01-domains.md).
- **Contacts** who agreed to hear from you: see [Contacts](./07-contacts.md).

## Write it

In the console (Email → Broadcasts), or with `POST /broadcasts`:

```jsonc
{
  "name": "December update",
  "audience_id": "aud_…",
  "topic_id": "top_…",
  "from": "Acme <news@acme.com>",
  "reply_to": "hello@acme.com",
  "subject": "What we shipped in December",
  "preview_text": "Three things, and a thank-you",
  "blocks": [/* see Blocks, below */],
  "track_clicks": true,
}
```

| Field          | Is                                                                              |
| -------------- | ------------------------------------------------------------------------------- |
| `name`         | Yours, to find it again; contacts don't see it                                  |
| `audience_id`  | Who gets it                                                                     |
| `topic_id`     | Optional: only the audience's contacts in this [topic](./07-contacts.md#topics) |
| `from`         | On a verified domain                                                            |
| `reply_to`     | Optional                                                                        |
| `subject`      | The subject line                                                                |
| `preview_text` | Optional: the line mail apps show after the subject                             |
| `blocks`       | The content, see below                                                          |
| `track_clicks` | Count clicks on its links, see [Stats](#stats)                                  |

A broadcast is a draft until you send it: only a draft can be changed or deleted.

### Blocks

The content is a list of blocks, never raw HTML. msEmail renders them to HTML that mail apps
display alike (tables and inline styles), with a text version.

| Block       | Fields                                                        |
| ----------- | ------------------------------------------------------------- |
| `heading`   | `text`, `level`: 1, 2 or 3                                    |
| `paragraph` | `text`, with `**bold**`, `*italic*` and `[a link](https://…)` |
| `list`      | `items`, `ordered`                                            |
| `button`    | `text`, `url`                                                 |
| `image`     | `src` (`https:`), `alt`, `width`?, `href`?                    |
| `divider`   |                                                               |
| `spacer`    | `size`: `sm`, `md` or `lg`                                    |

- Text is always escaped: what you type is shown, never run as HTML.
- URLs are `https:` (`http:` is allowed too, and `mailto:` in links). An image's `src` is
  `https:` only.

### Personalisation

Write `{{ first_name }}`, `{{ last_name }}` or `{{ email }}` in a broadcast's text, and each contact
gets their own. Give a fallback for contacts without one: `Hi {{ first_name | there }}` is "Hi Ann"
for Ann, and "Hi there" for a contact without a first name.

## Check it, then send it

1. **Preview:** `POST /broadcasts/:id/preview` answers `{ html, text }` as a contact would get
   them, with sample values.
2. **Test:** `POST /broadcasts/:id/test` `{ "to": ["you@acme.com"] }` sends it to up to 5 of your
   confirmed [sandbox recipients](./03-sending-levels.md#sandbox-recipients). Tests count against
   your limits.
3. **Send:** `POST /broadcasts/:id/send`, now or with `{ "scheduled_at": "…" }`. In the console,
   sending asks you to confirm it's you.

Until it's all out, `POST /broadcasts/:id/cancel` stops it: a scheduled broadcast doesn't start, and
a sending one stops sending what isn't on its way yet.

## Who gets it

The audience's `subscribed` contacts, in the topic if the broadcast has one, minus every
[suppressed](./04-suppressions.md) address. `pending` contacts (not confirmed yet) and
`unsubscribed`, `bounced` and `complained` ones get nothing.

## The footer, and why it stays

Every broadcast ends with a footer you can't remove:

- your company's name and postal address, from the sender profile;
- a link to the contact's preferences, where they choose their [topics](./07-contacts.md#topics);
- an unsubscribe link.

And every message carries two headers ([RFC 8058](https://www.rfc-editor.org/rfc/rfc8058)):

```
List-Unsubscribe: <https://…/u/…>
List-Unsubscribe-Post: List-Unsubscribe=One-Click
```

They're there because the law and the mailbox providers ask for them:

- **CAN-SPAM** (US): commercial email shows the sender's postal address, and a working way to opt
  out.
- **GDPR** (EU): withdrawing consent must be as easy as giving it.
- **One-click unsubscribe:** with these headers, mail apps show their own **Unsubscribe** button,
  and Gmail and Yahoo require it of bulk senders.

They protect your reputation too: someone who can't find how to unsubscribe presses "Report spam"
instead, and complaints are what pause sending. An unsubscribe is honoured at once: the contact is
`unsubscribed` from every audience, and the address is suppressed.

The unsubscribe and preferences pages, like tracked clicks, are on a link domain of msEmail's own,
never on mainset's domains. Opening the unsubscribe or preferences link shows a page with a button;
nothing changes until the person presses it, so a mail scanner that follows links can't unsubscribe
anyone. The one-click `POST` from a mail app unsubscribes at once.

## Sending pace

msEmail sends a broadcast in batches, no faster than your workspace's per-second limit (see
[Sending levels and limits](./03-sending-levels.md)), so a large audience takes a while.

**The early stop.** The first send to a new list stops if, after 500 messages, more than 5 % have
bounced: the broadcast is `failed`, with `failure_reason: bounce_rate`. A list that bounces that
much is likely old, or wasn't collected with consent, and sending the rest would get your workspace
paused. Clean the list, and confirm it with double opt-in.

## Stats

`GET /broadcasts/:id/stats`: `recipients`, `sent`, `delivered`, `bounced`, `complained`,
`unsubscribed` and `clicked`. The console shows them on the broadcast's page.

**Clicks, not opens.** msEmail doesn't track opens. Counting opens needs a hidden image in every
email, which tracks people without asking, and mail apps that load images in advance (Apple Mail's
privacy protection, for one) make the numbers meaningless anyway. A click is something a person
did.

With `track_clicks`, each link goes through msEmail's link domain, which records the click (once
per recipient and link, as an `email.clicked` [webhook](./06-webhooks.md)) and redirects to your
URL. The link is signed, so it only ever leads where your broadcast pointed.

## Routes

| Route                          | Permission | Notes                                                                     |
| ------------------------------ | ---------- | ------------------------------------------------------------------------- |
| `GET /broadcasts`              | `read`     |                                                                           |
| `POST /broadcasts`             | `manage`   | A draft                                                                   |
| `GET /broadcasts/:id`          | `read`     |                                                                           |
| `PATCH /broadcasts/:id`        | `manage`   | Drafts only                                                               |
| `DELETE /broadcasts/:id`       | `manage`   | Drafts only                                                               |
| `POST /broadcasts/:id/preview` | `read`     | `{ html, text }`, with sample values                                      |
| `POST /broadcasts/:id/test`    | `manage`   | `{ to }`: up to 5 sandbox recipients                                      |
| `POST /broadcasts/:id/send`    | `manage`   | `{ scheduled_at? }`                                                       |
| `POST /broadcasts/:id/cancel`  | `manage`   | A scheduled one, or what a sending one hasn't sent yet                    |
| `GET /broadcasts/:id/stats`    | `read`     | `recipients, sent, delivered, bounced, complained, unsubscribed, clicked` |
