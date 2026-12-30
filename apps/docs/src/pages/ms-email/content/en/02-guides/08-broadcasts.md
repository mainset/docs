---
description: Send a newsletter to an audience - content built from blocks, personalisation, tests, the footer every broadcast carries and why, the sending pace, click stats.
---

# Broadcasts

A broadcast is one email to an audience's subscribed contacts: a newsletter, a product update. You
write it from blocks; msEmail renders it to email-safe HTML and a text part, sends one message to
each contact at your workspace's pace, and adds the footer and the unsubscribe headers that bulk
mail needs.

## Before the first one

- **Broadcasts enabled.** You [ask for them](./03-sending-levels.md#broadcasts) in Email → Settings,
  and mainset looks at where your list comes from. Until then, you can write, preview and test
  drafts, but sending one answers `403 broadcasts_not_enabled`.
- **A sender profile.** Email → Settings → Sender profile: your company's name and postal address,
  for the footer. Without them, `422 sender_profile_required`.
- **A verified domain** for `from`, with a [link domain](./01-domains.md#link-domains), where the
  unsubscribe pages and tracked links live (`409 link_domain_required`). You can write and preview
  without one.
- **Contacts** who agreed to hear from you: see [Contacts](./07-contacts.md).

## Write it

In the console (Email → Broadcasts → **New broadcast**), or with `POST /broadcasts`, which answers
`201 { broadcast }`, a draft:

```json
{
  "name": "December news",
  "audience_id": "aud_…",
  "topic_id": "top_…",
  "from": "Acme <news@acme.com>",
  "reply_to": "support@acme.com",
  "subject": "{{ first_name | Hello }}, what's new in December",
  "preview_text": "Three things we shipped this month",
  "track_clicks": true,
  "blocks": [
    { "type": "heading", "text": "Hi {{ first_name | there }}", "level": 1 },
    {
      "type": "paragraph",
      "text": "We shipped **three** things this month.\nThe [release notes](https://acme.com/notes) have the details."
    },
    {
      "type": "list",
      "items": ["Faster *search*", "Dark mode", "CSV exports"],
      "ordered": false
    },
    {
      "type": "image",
      "src": "https://cdn.acme.com/december.png",
      "alt": "The new dashboard",
      "width": 560,
      "href": "https://acme.com/dashboard"
    },
    { "type": "button", "text": "Try it", "url": "https://acme.com/app" },
    { "type": "divider" },
    { "type": "spacer", "size": "sm" },
    {
      "type": "paragraph",
      "text": "Questions? [Write to us](mailto:support@acme.com?subject=December)."
    }
  ]
}
```

Only `name` is required at first; the rest can come later, with `PATCH /broadcasts/:id` (`null`
clears a field). Only a draft can be changed or deleted (`409 broadcast_not_draft`).

| Field          | Is                                                                                                          |
| -------------- | ----------------------------------------------------------------------------------------------------------- |
| `name`         | Yours, to find it again; never sent. 1–100 characters                                                       |
| `audience_id`  | Who gets it: one of your workspace's audiences (else a `not_found` issue)                                   |
| `topic_id`     | Optional: only the audience's contacts in this [topic](./07-contacts.md#topics)                             |
| `from`         | `address` or `Name <address>`, on a verified domain. Checked when saved, and again for every message        |
| `reply_to`     | One address, optional                                                                                       |
| `subject`      | One line of plain text, up to 998 characters, [personalised](#personalisation)                              |
| `preview_text` | Optional: the line mail apps show after the subject, hidden in the body. Up to 300 characters, personalised |
| `blocks`       | The content: up to 100 [blocks](#blocks)                                                                    |
| `track_clicks` | Count clicks on its links (off by default): see [Stats](#stats)                                             |

A broadcast also has `id`, `status`, `scheduled_at`, `confirmed_at` (when it was
[confirmed](#once-its-confirmed)), `api_key_id` (the key that sent it, or `null` for a person), `started_at`,
`finished_at`, `recipient_count` (messages enqueued so far, one per contact), `paused_reason` (what it
[waits for](#when-it-waits)), `failure_reason`, `topic_deleted`, `created_at` and `updated_at`.

### When its topic was deleted

A draft whose topic was deleted has `topic_deleted: true` and no `topic_id`. It can't be sent until
you say who it's for (`400 validation_failed`, with a `topic_deleted` issue on `topic_id`):
otherwise it would reach everyone, the people who had left the topic included. With
`PATCH /broadcasts/:id`, send either:

- `{ "topic_id": "top_…" }`: another topic;
- `{ "topic_id": null, "topic_deleted": false }`: the whole audience.

`{ "topic_id": null }` alone doesn't choose anything, and `{ "topic_deleted": false }` without a
`topic_id` is refused (`400 validation_failed`). You can still preview and test the draft.

### Blocks

The content is a list of blocks, each an object with a `type`, never raw HTML. msEmail renders them
to HTML that mail apps display alike (tables and inline styles), and the text part from the same
blocks.

| `type`      | Fields                                                                                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `heading`   | `text`: one line, up to 300 characters. `level`: `1`, `2` or `3` (default `2`)                                                                          |
| `paragraph` | `text`: up to 5,000 characters, with inline markup and line breaks (`\n`)                                                                               |
| `list`      | `items`: 1–50, each one line of up to 1,000 characters, with inline markup. `ordered`: default `false`                                                  |
| `button`    | `text`: one line, up to 100 characters. `url`: a link                                                                                                   |
| `image`     | `src`: an `https:` URL. `alt`: one line, up to 300 characters (empty for a decorative image). `width`: 1–600 pixels, optional. `href`: a link, optional |
| `divider`   | None                                                                                                                                                    |
| `spacer`    | `size`: `sm`, `md` or `lg` (default `md`)                                                                                                               |

- **Text is plain text,** always escaped: what you type is shown, never run as HTML.
- **Inline markup**, in paragraphs and list items: `**bold**`, `*italic*` and `[text](url)`. Write
  `\*`, `\[`, `\]`, `\{`, `\}` or `\\` for the character itself; markup left open stays as typed.
  Markup is read from what you wrote, before contacts' values go in: a contact named
  `[win](https://…)` or `<b>` shows as text.
- **Links and buttons** take `https:`, `http:` or `mailto:` (an address, with `subject` and `body`
  only); **images** `https:` only. A web URL names a domain (never an IP address or a single label),
  has no user name or password, and no spaces, quotes, angle brackets, backslashes or control
  characters, so a scheme can't hide behind one. Up to 2,048 characters. Anything else is a `url_not_allowed` or
  `invalid_url` issue.
- **Size:** the rendered HTML and text together fit in 512 KiB, or 384 KiB with `track_clicks`
  (tracked links are longer). Checked when you send: a `too_large` issue on `blocks`.

A block that breaks a rule is a `400 validation_failed`, with an issue per field and its path:
`blocks.2.url`.

### Personalisation

Write `{{ first_name }}`, `{{ last_name }}` or `{{ email }}` in the `subject`, the `preview_text` or
any block's text (never in a URL), and each contact gets their own.

Give a fallback for contacts without one: `Hi {{ first_name | there }}` is "Hi Ann" for Ann, and
"Hi there" for a contact whose first name is missing or blank. A fallback is plain text, up to 100
characters, without `{`, `}` or `|`; without one, nothing stands in. A name with a link or an address
in it (`acme.com`, `www.…`, `ann@acme.com`) counts as missing too, so leave a space after an initial:
`J. Smith`, not `J.Smith`. Any other `{{ … }}` is an `unknown_variable` issue when
you save.

## Check it, then send it

1. **Preview:** `POST /broadcasts/:id/preview` answers `{ subject, html, text }` as a contact gets
   them: a sample person (Jane Doe), or the contact you name with `{ "contact_id": "con_…" }`.
   Links aren't tracked in a preview, and its footer's links are a test's.
2. **Test:** `POST /broadcasts/:id/test` `{ "to": ["you@acme.com"] }`, below.
3. **See how many people get it:** `GET /broadcasts/:id/recipients`, below.
4. **Send:** `POST /broadcasts/:id/send`, below.

### Tests

A test sends the broadcast as it will go, one email to each of 1–5 addresses:
`202 { "data": [{ "id": "msg_…", "status": "queued" }] }`.

- Tests go only to your workspace's **confirmed sandbox recipients**, at every sending level: you
  test on addresses you've shown you hold, never on your list (`403 recipient_not_allowed`, with
  `details.fields`). Add them in Email → Settings → Sandbox recipients.
- A test needs a complete draft, the sender profile, a verified `from` and its link domain, but not
  broadcasts to be enabled. A workspace in the sandbox can't have a link domain yet, so there it has
  the preview only.
- It's personalised as the sample person, but `{{ email }}` is the recipient's. Its subject starts
  `[Test] `.
- It goes out like any email: your pause, limits, suppressions (both scopes) and log. It counts
  against your daily limit and as usage.
- Its footer links say it's a test, and change nothing. Tests aren't in the stats.

### How many people get it

`GET /broadcasts/:id/recipients` counts them, as of now:

```json
{
  "recipients": {
    "count": 1240,
    "added_since_last": 310,
    "last_sent_at": "2026-12-03T09:00:00.000Z",
    "added_after": 0,
    "counted_at": "2027-01-20T08:31:00.000Z"
  }
}
```

| Field              | Is                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| `count`            | Who gets it                                                                                            |
| `added_since_last` | How many of them are new since the last broadcast to them. All of them, if there was none              |
| `last_sent_at`     | When that last one started, or `null` if there was none                                                |
| `added_after`      | Who joined [after this one was confirmed](#once-its-confirmed), and gets the next one. `0` for a draft |
| `counted_at`       | When this was counted. [Send it along](#send), and whoever joins after that moment gets the next one   |

A draft without an audience, or whose topic was deleted, has zeros. Once a broadcast is `sending`, its
[stats](#stats) say who got it.

The console shows these numbers before you confirm. When more than half of the people are new, it says
so: if you didn't expect so many, look at your contacts first. For a first broadcast it says when the
audience was made, and the topic if it has one. While a broadcast waits, its page shows how many people get
it, and for one that a key sent also how many are new.

**Who counts as new:** everybody who [joined or came back](#once-its-confirmed), however that happened, since
the last broadcast to the whole audience or to the same topic of it.

### Send

`POST /broadcasts/:id/send` sends a draft now, or at `{ "scheduled_at": "…" }` (in the future, at
most 30 days ahead). In the console (**Send…**), it takes a confirmed email
(`403 email_not_verified`) and asks you to confirm it's you. An API key needs
[a permission for it](#send-with-an-api-key). It answers `202 { broadcast }`, now
`scheduled`. The first check that fails answers:

1. the draft is complete: `audience_id`, `from`, `subject` and at least one block
   (`400 validation_failed`, a `required` issue each), and
   [its topic wasn't deleted](#when-its-topic-was-deleted) (a `topic_deleted` issue);
2. broadcasts are enabled (`403 broadcasts_not_enabled`);
3. the sender profile has your company's name and postal address (`422 sender_profile_required`);
4. sending isn't paused (`403 sending_paused`);
5. `from` is on a verified domain (`422 domain_not_verified`, `403 domain_not_allowed`);
6. `from`'s domain has a working link domain (`409 link_domain_required`, with `details.domain`);
7. the rendered size (`too_large`), and no link known to be malicious (`422 unsafe_link`);
8. nobody changed the draft meanwhile (`409 conflict`): look at it, and send it again.

Send the draft's `updated_at` along, as you read it: `{ "updated_at": "2027-01-20T08:30:00.000Z" }`. If
the draft was changed since then, it isn't sent, and the answer is `409 conflict`. With an API key it's
required (`400 validation_failed`, a `required` issue); the console does it for you.

Send `counted_at` along too, exactly as you got it with [the numbers](#how-many-people-get-it), so that the
broadcast goes to the people you saw counted: whoever joins after that moment gets the next one. It's
optional: without it, the moment you send counts. If the draft was changed after the count, the moment of
that change does. A time that isn't ISO 8601 is an `invalid_format` issue, one that hasn't come yet an
`in_the_future` issue (`400 validation_failed`).

### Send with an API key

In the console a person confirms each broadcast. An app can't, so an API key sends broadcasts only
if an owner allowed it when they created the key:

1. Email → API keys → **Create API key**.
2. Choose **Full access**, and tick **Can send broadcasts**.
3. Choose [how long its broadcasts wait](#the-wait), so that you can stop one you didn't expect.
4. If your app has a fixed address, [write it in](../03-reference/01-api.md#only-from-your-own-servers):
   the key then works only from there.
5. Confirm it's you, and give the key to the one app that needs it, as a secret on its server.

Your app reads the draft, then sends it:

```bash
curl https://api.mainset.io/email/v1/broadcasts/bro_… \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY"

curl https://api.mainset.io/email/v1/broadcasts/bro_…/send \
  -H "Authorization: Bearer $MS_EMAIL_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{ "updated_at": "2027-01-20T08:30:00.000Z", "scheduled_at": "2027-01-24T09:00:00Z" }'
```

`updated_at` is the one your app read with the draft: this way, a draft that somebody edits in between
isn't sent before your app has seen it again.

- **Any other key** gets `403 broadcast_key_required`, to send now or later. A `full` key can still
  write, preview, test and cancel broadcasts: your app prepares one, and an owner sends it in the
  console.
- **The permission can't be added to a key, or taken away,** and neither can the wait be changed. Create a
  new key, and revoke the old one. A key from before this permission existed (December 2026) has to be
  replaced too, to send broadcasts.

### The wait

What a key sends waits before it goes. The owners get an email the moment the key asks, and until the wait
is over, they can stop it and nobody gets it. You choose how long when you create the key:

| Wait           | It goes                                                                        |
| -------------- | ------------------------------------------------------------------------------ |
| **1 hour**     | One hour after the key asked, at the earliest. The default                     |
| **15 minutes** | 15 minutes after, at the earliest                                              |
| **No wait**    | At once, or at the time it asked for. By the time you read the email, it's out |

The wait is the earliest moment, and isn't added to a later one. With a wait of 1 hour, at 10:00:

| Your app asks for | It goes          |
| ----------------- | ---------------- |
| No `scheduled_at` | At 11:00         |
| Today at 10:20    | At 11:00         |
| Tomorrow at 9:00  | Tomorrow at 9:00 |

Nothing is refused for being too early. **The answer's `scheduled_at` is when it goes,** so read it there:

```json
{
  "broadcast": {
    "id": "bro_…",
    "status": "scheduled",
    "scheduled_at": "2027-01-20T11:00:00.000Z",
    "confirmed_at": "2027-01-20T10:00:00.000Z",
    "api_key_id": "ekey_…"
  }
}
```

(The answer has all of the broadcast's fields; these are the ones to look at.)

**To send at an exact time,** ask earlier than the wait: for a newsletter at 9:00, with a wait of 1 hour,
your app asks before 8:00, with `"scheduled_at"` at 9:00. The day before is fine too, up to 30 days.

What a person sends in the console never waits.

### If a key sent one you didn't expect

**The email to the owners** comes each time a key sends or schedules a broadcast. It names the key by its
last characters and the broadcast by its id, and says until when it can be stopped, how many people get it,
and how many of them are new. Each owner gets up to 10 of these a day, then one that says there are more.

**To stop that one broadcast,** open it in the console and press **Cancel broadcast**. Its page says which
API key sent it, by its name and last characters, and until when you can cancel it. For a member, or once the
key is revoked, it only says that a key did.

**To stop the key too, revoke it and tick Also cancel them**: the console says
how many broadcasts the key has scheduled or is sending, and cancels them all in the same step. What has
already left can't be taken back. Without the tick they still go out, so that replacing a key doesn't stop
next week's newsletter.

## Statuses

```
draft ──send──► scheduled ──due──► sending ──► sent
                    │                 ├──► cancelled
                    └──► cancelled    └──► failed (failure_reason)
```

| Status      | Means                                                                                                                                           |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `draft`     | Being written: the only status that can be changed or deleted                                                                                   |
| `scheduled` | Waiting for `scheduled_at` ([a key's wait](#the-wait) included), or for the job to start it within seconds                                      |
| `sending`   | Its messages are being enqueued, batch by batch (`started_at`)                                                                                  |
| `sent`      | Every recipient has a message (`finished_at`). How they fare is in the stats                                                                    |
| `cancelled` | You cancelled it, on its own or [with its key](#send-with-an-api-key) (`failure_reason` is `api_key_revoked`), or msEmail did (`owner_changed`) |
| `failed`    | Stopped: `failure_reason` says why                                                                                                              |

`failure_reason` is the code of what stopped it: `broadcasts_not_enabled`,
`sender_profile_required`, `sending_paused`, `domain_not_verified`, `domain_not_allowed`,
`unsafe_link`, `validation_failed` (its content can't be sent as it is), `audience_deleted`,
`bounce_rate` (the [early stop](#the-early-stop)), `link_domain_required`, `api_key_suspended` or `workspace_closing` (it
[waited](#when-it-waits) 24 hours), or `api_key_revoked` (its key was suspended, then revoked).

**Cancel** a `scheduled` or `sending` broadcast with `POST /broadcasts/:id/cancel`: it answers
`{ broadcast }`, now `cancelled`; any other answers `409 not_cancellable`. A sending broadcast stops
enqueuing; the batch already enqueued (at most 5 seconds' worth) still goes, unless you cancel it with its
key.

**`owner_changed`** is a broadcast from before you
[took the account over](./02-sending.md#scheduling) from someone who had signed up with your address:
msEmail cancels it, as they may have sent it.

## Once it's confirmed

A broadcast is confirmed when a person sends it in the console, or when a key sends it. What you confirmed is
what is sent, also if it goes only next week, and to nobody new:

| What changes after that                                                      | This broadcast                | The next one                  |
| ---------------------------------------------------------------------------- | ----------------------------- | ----------------------------- |
| Its content, subject, audience or topic                                      | Can't be changed              | —                             |
| Somebody joins or comes back, however that happens                           | They don't get it             | They get it, and count as new |
| Somebody unsubscribes, leaves the topic, is taken off, suppressed or deleted | They don't get it             | They don't get it             |
| You change somebody's name                                                   | Has the fallback in its place | Has the new name              |

- **Joining or coming back** is all of these: you add somebody to the audience or the topic, they confirm with
  the link of a double opt-in email, they choose the topic on their preferences page, or you remove their
  `manual` [suppression](./04-suppressions.md#removing-one).
- **Leaving works at once,** until the moment it's their turn.
- **`confirmed_at` is the moment that counts:** when it was sent, or the [`counted_at`](#send) that was sent
  along.
- **A newsletter you schedule days ahead** doesn't go to the people who subscribe in between. They get the next
  one. If you want them in it, schedule it later, closer to its time.
- **Only a real change counts.** If your app writes the same audiences, topics and names again every night,
  nothing changes for anybody.
- **`added_after`** in [the numbers](#how-many-people-get-it) says how many people wait for the next one, and
  so does the broadcast's page in the console.
- **Forgot somebody?** Cancel the broadcast, and send a new one.

## Who gets it

When it starts, msEmail checks the send's conditions again, and a broadcast that fails them now is
`failed`. Then it goes to the audience's `subscribed` contacts, in the topic if it has one (an
opt-out topic: unless they left it; an opt-in one: if they joined it), whose address has no
[suppression](./04-suppressions.md) of either scope.

Contacts are read batch by batch: one who unsubscribes before their turn is skipped, and one
who [joined after it was confirmed](#once-its-confirmed) gets the next one. `pending`, `unsubscribed`,
`bounced` and `complained` contacts get nothing.

## The footer, and why it stays

Every broadcast ends with a footer you can't remove:

- your company's name and postal address, from the sender profile;
- a link to the contact's preferences, where they choose their [topics](./07-contacts.md#topics),
  or unsubscribe from everything;
- an unsubscribe link.

And every message carries two headers ([RFC 8058](https://www.rfc-editor.org/rfc/rfc8058)), which
you can't set yourself:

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
instead, and complaints are what pause sending.

**An unsubscribe is honoured at once, and stops broadcasts only.** The contact is `unsubscribed`
from every audience, and the address gets a suppression of scope `broadcast`: your transactional
mail, a password reset or a receipt, still reaches them. See
[Suppressions](./04-suppressions.md#two-scopes-all-mail-or-broadcasts-only).

The unsubscribe and preferences pages, like tracked clicks, are on your own
[link domain](./01-domains.md#link-domains), which nobody else's mail shares. They name your company, never the person's address, so a forwarded
email's links reveal nothing about who it was for. The preferences page lets a subscribed contact
choose topics; it never subscribes anyone again. Opening the unsubscribe or preferences link
shows a page with a button; nothing changes until the person presses it, so a mail scanner that
follows links can't unsubscribe anyone. The one-click `POST` from a mail app unsubscribes at once.

## Sending pace

A broadcast goes out at up to half of your workspace's per-second limit, so your transactional mail
always has the other half: a password reset never waits behind a newsletter. When your API sends
more, the broadcast slows down. A workspace sends one broadcast at a time; the next waits for it.

**The daily limit** counts broadcast messages like any send. When it runs out, the broadcast waits,
still `sending`, and goes on once the rolling 24 hours have room. No recipient is failed or skipped
for it. See [Sending levels and limits](./03-sending-levels.md).

**It stops** (`failed`, with the reason) if, while it's sending, the workspace is paused, broadcasts
are turned off, the sender profile is cleared or the domain is gone. Messages already enqueued go
on as [any email](./02-sending.md#statuses) (a pause fails them).

### When it waits

Three things hold a broadcast instead of failing it. `paused_reason` says which, and the console too:

| `paused_reason`        | It goes on once                                                                                                |
| ---------------------- | -------------------------------------------------------------------------------------------------------------- |
| `link_domain_required` | `from`'s domain has a working link domain again                                                                |
| `api_key_suspended`    | the API key that sent it, [suspended](./03-sending-levels.md#a-key-that-suddenly-sends-too-much), is resumed   |
| `workspace_closing`    | an owner [keeps the workspace](../../../../workspace/content/en/03-close.md#keep-it-after-all) that is closing |

After 24 hours it's `failed`: a newsletter nobody expects days later is worse. Revoking a suspended
key fails its broadcasts at once (`api_key_revoked`).

### The early stop

The first broadcast to an audience that no broadcast was `sent` to before holds after its first 500
messages, for 10 minutes and until the relay has answered for them. If more than 5 % of its sent
messages bounced, then or before any later batch, it stops: `failed`, with
`failure_reason: bounce_rate`. A list that bounces that much is likely old, or wasn't collected
with consent, and sending the rest would get your workspace paused. Clean the list, and confirm it
with double opt-in.

## Stats

`GET /broadcasts/:id/stats` answers `{ stats }`, counting the broadcast's messages to contacts
(never its tests). The console shows them on the broadcast's page.

| Field          | Counts                                                                   |
| -------------- | ------------------------------------------------------------------------ |
| `recipients`   | Messages enqueued: one per contact                                       |
| `sent`         | Handed to the relay                                                      |
| `delivered`    | Delivered (the ones marked as spam too: they arrived)                    |
| `bounced`      | Bounced                                                                  |
| `complained`   | Marked as spam                                                           |
| `unsubscribed` | Unsubscribed through this broadcast: its link, or a mail app's one-click |
| `clicked`      | Contacts who followed a tracked link at least once                       |

The numbers stay with the broadcast. Its messages leave the log after 30 days, and a delivery, a
complaint or a click after that isn't counted any more.

**Clicks, not opens.** msEmail doesn't track opens. Counting opens needs a hidden image in every
email, which tracks people without asking, and mail apps that load images in advance (Apple Mail's
privacy protection, for one) make the numbers meaningless anyway. A click is something a person
did.

With `track_clicks`, each link in the blocks goes through your link domain (`mailto:` links and the
footer's never do), which records the click (once per recipient and link, as an
`email.clicked` [webhook](./06-webhooks.md)) and redirects to your URL. The link is signed, so it
only ever leads where your broadcast pointed.

## Routes

| Route                            | Permission | Answers                                                                             |
| -------------------------------- | ---------- | ----------------------------------------------------------------------------------- |
| `GET /broadcasts`                | `read`     | `{ broadcasts, next_cursor }`, newest first                                         |
| `POST /broadcasts`               | `manage`   | `201 { broadcast }`, a draft                                                        |
| `GET /broadcasts/:id`            | `read`     | `{ broadcast }`                                                                     |
| `PATCH /broadcasts/:id`          | `manage`   | `{ broadcast }`. A draft only (`409 broadcast_not_draft`)                           |
| `DELETE /broadcasts/:id`         | `manage`   | `204`. A draft only                                                                 |
| `POST /broadcasts/:id/preview`   | `read`     | `{ contact_id? }`. `{ subject, html, text }`                                        |
| `GET /broadcasts/:id/recipients` | `read`     | `{ recipients }`: [how many people get it](#how-many-people-get-it)                 |
| `POST /broadcasts/:id/test`      | `manage`   | `{ to }`: 1–5 confirmed sandbox recipients. `202 { data: [{ id, status }] }`        |
| `POST /broadcasts/:id/send`      | `manage`   | `{ scheduled_at?, updated_at?, counted_at? }`. `202 { broadcast }`, now `scheduled` |
| `POST /broadcasts/:id/cancel`    | `manage`   | `{ broadcast }`, now `cancelled`. Else `409 not_cancellable`                        |
| `GET /broadcasts/:id/stats`      | `read`     | `{ stats }`                                                                         |
