---
description: What each API key of msEmail can do and from where it works, when keys stop working, how much of everything you can have, how often you may ask, and what is wrong with a field that was refused.
---

# Keys and limits

## What a key can do

Keys are made in the console: **Email** → **API keys**. A key is `ms_ek_` and 43 characters, and has one of two permissions:

| It can                                                                                                        |                              `full`                               | `sending` |
| ------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------: | :-------: |
| Send emails, one or many at once, and cancel a scheduled one                                                  |                                 ✓                                 |     ✓     |
| See emails, domains, suppressions, templates, contacts, broadcasts, usage                                     |                                 ✓                                 |           |
| Add, change and delete domains, suppressions, templates, contacts, audiences, topics and drafts of broadcasts |                                 ✓                                 |           |
| See webhooks and what they delivered, never a secret                                                          |                                 ✓                                 |           |
| Send a broadcast                                                                                              | If an owner [allowed it](./08-broadcasts.md#send-with-an-api-key) |           |

Anything else is `403 permission_denied`, and `details.permission` says what the key would need.

No key can see or change API keys, settings or sandbox recipients, and none can add or change a webhook: a stolen key can't
make more keys, lift its own limits, or have your events sent to somebody else.

> [!IMPORTANT]
> Give each app the least it needs. An app that sends gets a `sending` key, held to its domain. A `full` key also reads and
> changes your contacts and domains: keep it for tools that look after those, and out of your app.

### What you choose for a key

| Option                       | For                   | You can choose                                                                           | If you leave it          |
| ---------------------------- | --------------------- | ---------------------------------------------------------------------------------------- | ------------------------ |
| Domain                       | `sending`             | One domain it sends from, and cancels for. With another `from`: `403 domain_not_allowed` | Any verified domain      |
| Can send broadcasts          | `full`                | Yes or no. Without it: `403 broadcast_key_required`                                      | No                       |
| How long its broadcasts wait | A key that sends them | [1 hour, 15 minutes, no wait](./08-broadcasts.md#the-wait)                               | 1 hour                   |
| Only from these addresses    | Every key             | Up to 20 addresses or ranges: [your own servers](#only-from-your-own-servers)            | It works from everywhere |

**None of them can be changed later.** To change one, make a new key, switch your app to it, and revoke the old one. A key
from before the last two options existed works from everywhere, and if it may send broadcasts, they wait 1 hour.

### Only from your own servers

Does your app run on servers with a fixed address? Give these addresses when you make its key, and the key works only from
there. It's one more protection for a key that leaks, not instead of the others: keep the key secret, and revoke it if
anybody else may have it.

- **An address or a range on each line,** 20 at most, IPv4 or IPv6: `203.0.113.7`, `203.0.113.0/24`, `2001:db8:12::/48`. A
  range is at most a `/16`, or a `/32` for IPv6.
- **The public address your server calls from,** not the one it has in its own network (`10.…`, `192.168.…`): those are
  refused.
- **IPv4 and IPv6:** a server with both may call from either. Give both.

The addresses on this page are examples, from ranges reserved for documentation, and are refused too: put your own in their
place.

From any other address, every call is `403 ip_not_allowed`, whatever it asks for, and nothing is read, sent or changed.
`details.ip` is the address the call came from:

```json
{
  "error": {
    "code": "ip_not_allowed",
    "message": "This API key works only from the addresses its owner gave it, and this call came from 198.51.100.24. If your server has moved, make a new key in the console",
    "request_id": "0b9f6a52-5c1e-4f0e-9d53-3f2f6a1c7e10",
    "details": { "ip": "198.51.100.24" }
  }
}
```

**When your server moves,** make a key for the new address first, then switch, then revoke the old one.

**Leave it empty** where nothing has a fixed address of its own: on most serverless platforms, and in GitHub Actions on
GitHub's own runners.

## When keys stop working

- **You revoke one** in the console. It stops at once.
- **It suddenly sends too much.** Then it's suspended, `403 api_key_suspended`, until an owner resumes it: see
  [a key that suddenly sends too much](./03-sending-levels.md#a-key-that-suddenly-sends-too-much).
- **Its domain is deleted.** A key held to that domain is deleted with it.
- **The owners of the workspace have no confirmed email address.** The answer is `403 owner_email_not_verified`. Confirm
  yours in the console, and the keys work again at once.
- **The workspace is being closed.** [Until it's kept](../../../../workspace/content/en/03-close.md#keep-it-after-all), the
  answer is `403 workspace_closing`.
- **You took your account over from somebody else.** If someone else had signed up with your address, and you got in by
  resetting its password, by setting a new one with the confirmation link, or with Google, what was set up before that may
  be theirs. So the keys are revoked, the webhooks are [off](./06-webhooks.md#retries), and scheduled emails and broadcasts
  are [cancelled](./02-sending.md#scheduling). Make new keys.

The beginning of a key, `ms_ek_`, lets secret scanners find one that leaked into a repository. If one does, make a new key,
switch your app to it, and revoke the old one.

## In the console only

These are at `my.mainset.io/w/<workspace>/email`, and no API key reaches them:

| What                                                       | Owner | Member |
| ---------------------------------------------------------- | :---: | :----: |
| API keys                                                   |   ✓   |        |
| Adding, changing and deleting webhooks, and their secrets  |   ✓   | to see |
| The audit log: who changed what                            |   ✓   |        |
| Sending level, limits and pause                            |   ✓   | to see |
| Sender profile; asking for production access or broadcasts |   ✓   | to see |
| Resuming a suspended key, or sending paused for its volume |   ✓   |        |
| Sandbox recipients                                         |   ✓   | to see |

The audit log lists actions and ids, and who did them, with their IP address and browser. It's kept for 400 days. When a
person at mainset decided something, it says `mainset`.

### Confirming it's you

In the console, a few actions ask for your passkey first: making an API key or resuming a suspended one, adding, changing or
deleting a webhook or making its new secret, asking for production access or broadcasts, resuming paused sending, and
sending a broadcast. A confirmation counts only in the workspace you made it in.

Add a passkey before you need one: the account menu → **Security**
([Passkeys and step-up](/en/docs/ms-secrets/guides/passkeys-and-step-up)).

## Limits

What a workspace may send, recipients a day and requests a second, is its sending level's:
[Sending levels and limits](./03-sending-levels.md). The rest is the same for everybody.

| An email                                | Limit                           |
| --------------------------------------- | ------------------------------- |
| Recipients (`to`, `cc`, `bcc` together) | 50                              |
| `reply_to`                              | 10 addresses                    |
| `subject`                               | 998 characters                  |
| `html` and `text` together              | 512 KiB                         |
| Headers, tags                           | 10 each                         |
| Values for a template                   | 50, each up to 2,000 characters |
| `scheduled_at`                          | 30 days ahead                   |

| A request         | Limit                                        |
| ----------------- | -------------------------------------------- |
| Its body          | 1 MB. A compressed one counts as it inflates |
| A batch           | 100 emails, 5 MB                             |
| `Idempotency-Key` | 256 characters, kept for 30 days             |

| A workspace        | Limit                                                                 |
| ------------------ | --------------------------------------------------------------------- |
| Domains            | 10, failed ones included, each with one link domain                   |
| API keys           | 50 active, each for up to 20 addresses or ranges                      |
| Webhooks           | 10                                                                    |
| Templates          | 200, each with up to 50 variables                                     |
| Sandbox recipients | 10                                                                    |
| Contacts           | 10,000, whatever their status                                         |
| Audiences          | 100                                                                   |
| Topics             | 50                                                                    |
| The sender profile | A company name of up to 200 characters, a postal address of up to 500 |
| A broadcast        | 100 blocks. Its test goes to 1–5 confirmed sandbox recipients         |

One more than a workspace can have is `403 …_limit_reached`, such as `template_limit_reached`: delete one first. How long
things are kept: [Usage and retention](./09-usage-and-retention.md#how-long-things-are-kept).

## Rate limits

| What                                                                          | How often                                                                                     |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Requests                                                                      | 600 a minute for an API key                                                                   |
| Requests with a wrong key, with none, or from an address that isn't the key's | 60 in 15 minutes from an IP address                                                           |
| Changes in the console                                                        | 120 in 15 minutes for a person                                                                |
| Adding a domain                                                               | 60 in 15 minutes for a workspace                                                              |
| Checking a domain                                                             | Once in 10 seconds for a domain                                                               |
| Changing or checking a link domain                                            | 20 an hour for a workspace                                                                    |
| Confirmation emails to a contact                                              | 3 a day for a contact                                                                         |
| Asking a contact to subscribe again                                           | 2 in 30 days for a contact, within the 3 a day                                                |
| Confirmation emails to sandbox recipients                                     | 10 a day for a workspace, 50 a day for a person, and 3 in 7 days to one address, whoever asks |
| Resuming a suspended key, or paused sending                                   | Once in 24 hours each                                                                         |
| Asking for access again once declined                                         | 24 hours later                                                                                |

Past one, the answer is `429 too_many_requests`, with `Retry-After` in seconds.

## What's wrong with a field

A `400 validation_failed` has every problem at once in `details.issues`. Each one's `path` names the field, with the place
in a list by its number (`to.0`, `blocks.2.url`, and `[1].to` in a batch), and its `code` says what's wrong. Some you may
meet:

| `code`                                                      | Means                                                                                                               |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `required`                                                  | The field is missing                                                                                                |
| `unknown_key`                                               | There is no such field                                                                                              |
| `not_allowed`                                               | The field can't be given here, such as a `subject` with a `template`                                                |
| `invalid_type`                                              | The wrong kind of value: a number for a text, say                                                                   |
| `invalid_value`                                             | Not one of the values the field can have                                                                            |
| `too_long`, `too_short`, `too_many`, `too_big`, `too_small` | Past a limit: `message` says which                                                                                  |
| `invalid_address`                                           | Not an address: `local@domain`                                                                                      |
| `duplicate_address`                                         | An address that is there twice, in `to`, `cc` and `bcc` together                                                    |
| `invalid_domain`                                            | A domain's `name` that isn't a domain msEmail can add                                                               |
| `invalid_format`                                            | Not in the expected format, such as a moment that isn't ISO 8601                                                    |
| `in_the_past`, `too_far_ahead`                              | A `scheduled_at` that has passed (an email's: 5 minutes ago or more), or is over 30 days ahead                      |
| `in_the_future`                                             | A `consent.given_at` or a `counted_at` that hasn't come yet                                                         |
| `invalid_ip`                                                | A `consent.ip` that isn't an IPv4 or IPv6 address                                                                   |
| `invalid_variable`                                          | A template's `{{` that doesn't start a variable                                                                     |
| `unknown_variable`                                          | A broadcast's `{{ … }}` that isn't `first_name`, `last_name` or `email`                                             |
| `url_not_allowed`, `invalid_url`                            | A broadcast link with a scheme it can't have, or that isn't a URL                                                   |
| `invalid_subdomain`, `subdomain_in_use`                     | A link domain's `subdomain` that isn't one word, or that your mail uses already                                     |
| `too_large`                                                 | Content over 512 KiB, or a broadcast that renders past the size of an email                                         |
| `not_found`                                                 | An id, such as an `audience_id`, that isn't one of the workspace's                                                  |
| `topic_deleted`                                             | The broadcast's topic was deleted: [choose again](./08-broadcasts.md#when-its-topic-was-deleted) before you send it |

The URL of a webhook has its own: [the URL](./06-webhooks.md#the-url). All other errors: [every code](../reference/errors.md).
