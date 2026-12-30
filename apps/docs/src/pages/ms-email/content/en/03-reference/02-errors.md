---
description: The error shape, every msEmail error code by status with what to do about it, the limits and the rate limits.
---

# Errors and limits

## Errors

Every error has the same shape:

```json
{
  "error": {
    "code": "recipient_not_allowed",
    "message": "In the sandbox, a workspace sends only to its confirmed sandbox recipients",
    "details": { "fields": ["to.0"] }
  }
}
```

Branch on `code`; `message` is for people and may change. `details` is there when there's more to
say. Every response has an `X-Request-Id` header: include it when reporting a problem.

### 400 Bad Request

Fix the request; sending it again as it is fails the same way.

| Code                | Means                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------ |
| `validation_failed` | A field breaks a rule, or isn't a field at all. `details.issues[]`: `{ path, code, message }` for each |
| `invalid_json`      | The body isn't valid JSON                                                                              |
| `invalid_request`   | The request can't be done as asked; `message` says why                                                 |
| `invalid_cursor`    | Not a cursor msEmail gave: pass `next_cursor` as it came                                               |
| `invalid_period`    | A usage period that isn't days (`YYYY-MM-DD`), runs backwards, or is over 366 days                     |
| `public_suffix`     | A domain's `name` that many people share, such as `co.uk`: add your own below it                       |

A `validation_failed` lists every problem at once. Each issue's `path` names the field, with list
items by their index (`to.0`, `blocks.2.url`), and its `code` says what's wrong. Some you'll meet:

| Issue code                              | Means                                                                                                                          |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `required`                              | The field is missing                                                                                                           |
| `not_allowed`                           | The field can't be given here, such as a `subject` with a `template`                                                           |
| `invalid_type`                          | The wrong kind of value: a number for a string, say                                                                            |
| `invalid_address`                       | Not an address: `local@domain`                                                                                                 |
| `invalid_domain`                        | A domain's `name` that isn't a domain msEmail can add                                                                          |
| `invalid_format`                        | Not in the expected format, such as a date that isn't ISO 8601                                                                 |
| `in_the_past`, `too_far_ahead`          | A `scheduled_at` that has passed (an email's: 5 minutes ago or more), or is over 30 days ahead                                 |
| `in_the_future`                         | A `consent.at` that hasn't come yet                                                                                            |
| `invalid_ip`                            | A `consent.ip` that isn't an IPv4 or IPv6 address                                                                              |
| `invalid_variable`                      | A template's `{{` that doesn't start a variable                                                                                |
| `unknown_variable`                      | A broadcast's `{{ … }}` that isn't `first_name`, `last_name` or `email`                                                        |
| `url_not_allowed`, `invalid_url`        | A broadcast link with a scheme it can't have, or that isn't a URL                                                              |
| `invalid_subdomain`, `subdomain_in_use` | A link domain's `subdomain` that isn't one word, or that your mail uses already                                                |
| `too_large`                             | A broadcast that renders past the size of an email                                                                             |
| `not_found`                             | An id, such as an `audience_id`, that isn't one of the workspace's                                                             |
| `topic_deleted`                         | The broadcast's topic was deleted: [choose again](../02-guides/08-broadcasts.md#when-its-topic-was-deleted) before you send it |

A webhook URL has its own: see [Webhooks](../02-guides/06-webhooks.md#the-url).

### 401 Unauthorized

| Code                    | Means, and what to do                                                                         |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| `api_key_required`      | No `Authorization: Bearer ms_ek_…` header                                                     |
| `invalid_api_key`       | The key is malformed, unknown or revoked. Check your app's secret; create a new key if needed |
| `access_token_required` | In the console: you're signed out. Sign in again                                              |
| `invalid_token`         | In the console: your session expired. Sign in again                                           |
| `step_up_required`      | In the console: confirm it's you with your passkey, and the console sends the request again   |

Failed authentications are limited per IP: see [Rate limits](#rate-limits).

### 403 Forbidden

| Code                              | Means, and what to do                                                                                                                                                                                                         |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `permission_denied`               | The key, or your role, lacks the permission in `details.permission`. Use a `full` key, or ask an owner                                                                                                                        |
| `api_key_suspended`               | The key suddenly sent far more than usual, and was suspended. An owner resumes it, or revokes it if it leaked: see [a key that suddenly sends too much](../02-guides/03-sending-levels.md#a-key-that-suddenly-sends-too-much) |
| `ip_not_allowed`                  | The key works only from the addresses its owner gave, and the call came from another one: `details.ip`. If your server has moved, create a new key: see [Only from your own servers](./01-api.md#only-from-your-own-servers)  |
| `owner_email_not_verified`        | No owner of the workspace has a confirmed email. Confirm yours in the console: the key works again at once, and domains can be added                                                                                          |
| `email_not_verified`              | In the console: confirm your email before you add a domain, create an API key or a webhook, schedule an email or send a broadcast                                                                                             |
| `domain_not_allowed`              | The key is held to another domain than `from`'s; or, when adding a domain, it's one of mainset's own                                                                                                                          |
| `domain_reserved`                 | The domain you're adding is one of mainset's own                                                                                                                                                                              |
| `sending_paused`                  | The workspace's sending is paused: Email → Settings says why. See [paused sending](../02-guides/03-sending-levels.md#paused-sending)                                                                                          |
| `workspace_closing`               | An owner is [closing the workspace](../../../../workspace/content/en/03-close.md#keep-it-after-all). Keys work again, and it can be changed again, once an owner keeps it                                                     |
| `account_closing`                 | In the console: your account is [being deleted](../../../../workspace/content/en/03-close.md#delete-your-account). Keep it first                                                                                              |
| `resume_not_allowed`              | In the console: only mainset can lift this pause                                                                                                                                                                              |
| `recipient_not_allowed`           | A recipient isn't a confirmed sandbox recipient: in the sandbox, or for a broadcast's test. `details.fields` says which: `["to.1"]`                                                                                           |
| `production_access_required`      | A link domain is for workspaces out of the sandbox: [ask for production access](../02-guides/03-sending-levels.md#leaving-the-sandbox)                                                                                        |
| `broadcasts_not_enabled`          | Broadcasts aren't enabled for the workspace yet: [ask for them](../02-guides/03-sending-levels.md#broadcasts)                                                                                                                 |
| `broadcast_key_required`          | This API key can't send broadcasts. Send it in the console, or use a key that an owner [allowed to](../02-guides/08-broadcasts.md#send-with-an-api-key)                                                                       |
| `api_key_limit_reached`           | 50 active keys: revoke one first                                                                                                                                                                                              |
| `domain_limit_reached`            | 10 domains in msEmail, failed ones included, or [50 in the workspace](../../../../workspace/content/en/01-domains.md#good-to-know): delete one first                                                                          |
| `template_limit_reached`          | 200 templates: delete one first                                                                                                                                                                                               |
| `webhook_limit_reached`           | 10 webhooks: delete one first                                                                                                                                                                                                 |
| `sandbox_recipient_limit_reached` | 10 sandbox recipients: remove one first                                                                                                                                                                                       |
| `contact_limit_reached`           | 10,000 contacts, whatever their status: delete some first                                                                                                                                                                     |
| `managed_by_mainset`              | mainset looks after this one: it can't be changed or deleted in the console                                                                                                                                                   |
| `audience_limit_reached`          | 100 audiences: delete one first                                                                                                                                                                                               |
| `topic_limit_reached`             | 50 topics: delete one first                                                                                                                                                                                                   |

### 404 Not Found

| Code                    | Means                                                                                                                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `product_not_available` | The workspace can't use msEmail                                                                                                                                                                              |
| `workspace_not_found`   | In the console: no such workspace, or you're not a member of it                                                                                                                                              |
| `<thing>_not_found`     | No such id in this workspace: `email`, `domain`, `suppression`, `template`, `webhook`, `contact`, `audience`, `topic`, `broadcast`, `link_domain`, `api_key` or `sandbox_recipient`. Emails are kept 30 days |
| `route_not_found`       | No such endpoint: check the method and the path                                                                                                                                                              |
| `not_found`             | Nothing here, where no code above fits                                                                                                                                                                       |

### 409 Conflict

| Code                                                             | Means, and what to do                                                                                                                                                             |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `idempotency_key_reused`                                         | This `Idempotency-Key` went with another request, or with a batch for a single email (or the other way round). Use a new key for a new request                                    |
| `domain_exists`                                                  | Your workspace has this domain already                                                                                                                                            |
| `domain_removing`                                                | The workspace is giving this domain up right now. Try again in a minute or two                                                                                                    |
| `host_in_use`                                                    | Another product of your workspace is on this name: `details.host` and `details.product` say which. Remove it there, or take another name                                          |
| `link_domain_required`                                           | A broadcast, its test or a double opt-in confirmation needs a working [link domain](../02-guides/01-domains.md#link-domains) on its `from`'s domain (`details.domain`)            |
| `link_domain_taken`                                              | Another workspace has this link domain                                                                                                                                            |
| `not_cancellable`                                                | The email isn't `scheduled` any more, or the broadcast isn't `scheduled` or `sending`                                                                                             |
| `suppression_locked`                                             | A `complaint` or `unsubscribe` suppression: only the person can undo it                                                                                                           |
| `requirements_not_met`                                           | Asking for production access or broadcasts before everything is done: `details.missing` lists what's left                                                                         |
| `template_name_taken`, `audience_name_taken`, `topic_name_taken` | The workspace has one by that name already                                                                                                                                        |
| `audience_in_use`, `topic_in_use`                                | A `scheduled` or `sending` broadcast goes to it (`details.broadcast_id`): wait, or cancel it                                                                                      |
| `audience_sender_required`                                       | Asking to subscribe again needs one of the contact's audiences to have a `from`                                                                                                   |
| `contact_exists`                                                 | The address is a contact already: `details.contact_id` says which                                                                                                                 |
| `contact_not_confirmable`                                        | The contact `complained` or `bounced`: it can't be asked to subscribe again                                                                                                       |
| `broadcast_not_draft`                                            | Only a draft can be changed, deleted or sent                                                                                                                                      |
| `conflict`                                                       | The state doesn't allow it, such as asking for production access twice, or a draft that changed while it was being sent, or since the `updated_at` you sent: `message` says which |

### 413 Payload Too Large

`payload_too_large`: the body is over 1 MB, or 5 MB for `POST /emails/batch`; a compressed body
counts as it inflates. An email's `html` and `text` together are at most 512 KiB.

### 415 Unsupported Media Type

| Code                   | Means, and what to do                                                   |
| ---------------------- | ----------------------------------------------------------------------- |
| `unsupported_encoding` | A `Content-Encoding` msEmail can't read: send the body plain, or `gzip` |
| `unsupported_charset`  | A charset msEmail can't read: send UTF-8                                |

### 422 Unprocessable Content

| Code                        | Means, and what to do                                                                                                                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domain_not_verified`       | `from` isn't on a verified domain of the workspace. Verify it, or check its status: it may have failed later                                                                                |
| `template_variable_missing` | The template uses variables the send didn't give: `details.variables` lists them                                                                                                            |
| `template_render_failed`    | The rendered template can't be an email: an empty or too long subject, or content over 512 KiB. `details.issues` says which                                                                 |
| `unsafe_link`               | A link in the content is known to be malicious, or it links to more than 100 hosts: see [Link checks](../02-guides/02-sending.md#link-checks). In a batch, `details.index` says which email |
| `sender_profile_required`   | Broadcasts and confirmation emails need your company's name and postal address: Email → Settings                                                                                            |

### 429 Too Many Requests

Every `429` has a `Retry-After` header and `details.retry_after_seconds`: try again after that,
with the same `Idempotency-Key`.

| Code                    | Means                                                                                                 |
| ----------------------- | ----------------------------------------------------------------------------------------------------- |
| `sending_rate_exceeded` | The workspace's per-second limit. Wait a second                                                       |
| `daily_quota_exceeded`  | The workspace's daily limit, in recipients over the last 24 hours. Queue the email, and send it later |
| `too_many_requests`     | One of the API's [rate limits](#rate-limits)                                                          |

### 500 and 503

| Code                       | Means, and what to do                                                                                                             |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `internal_error`           | Something went wrong on our side. Retry with the same `Idempotency-Key`; report the `X-Request-Id` if it lasts                    |
| `relay_unavailable`        | msEmail couldn't reach the relay to add, check or delete a domain, or to remove a suppression. Nothing changed: try again shortly |
| `link_domains_unavailable` | No link domain can be added right now. Write to mainset                                                                           |
| `system_email_unavailable` | The sandbox recipient's confirmation email can't be sent right now; nothing was added. Try again later                            |
| `auth_unavailable`         | We can't check your session, or your API key, right now. Try again shortly                                                        |

Sending never waits for the relay: an accepted email waits in msEmail's queue until the relay takes
it.

### In a batch

A refused batch sends nothing. When one email is the reason, the error says which, by its index
from 0:

- **its fields:** `400 validation_failed`, each issue's `path` starting with the index: `[1].to`,
  or `[3]` for the email itself;
- **any later check:** that check's own status and code, with `details.index` added to its
  details: `{ "index": 2, "fields": ["to.0"] }`.

A refusal of the batch as a whole has no index: a body that isn't a list of 1–100 emails, a bad
`Idempotency-Key`, `409 idempotency_key_reused`, and the limits' `429`s. See
[Batches](../02-guides/02-sending.md#batches).

## Limits

| What                                     | Limit                                                                                             |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Recipients per email (`to`, `cc`, `bcc`) | 50                                                                                                |
| `reply_to`                               | 10 addresses                                                                                      |
| `html` and `text` together               | 512 KiB                                                                                           |
| `subject`                                | 998 characters                                                                                    |
| Headers, tags                            | 10 each                                                                                           |
| `scheduled_at`                           | 30 days ahead                                                                                     |
| A request body                           | 1 MB                                                                                              |
| A batch                                  | 100 emails, 5 MB                                                                                  |
| `Idempotency-Key`                        | 256 characters, kept 30 days                                                                      |
| Domains per workspace                    | 10, failed ones included                                                                          |
| Link domains                             | One per domain                                                                                    |
| API keys per workspace                   | 50 active, each named in up to 64 characters, and for up to 20 addresses or ranges                |
| Webhooks per workspace                   | 10                                                                                                |
| Templates per workspace                  | 200, each named in up to 64 characters                                                            |
| Template variables                       | 50 per template and per send, each value up to 2,000 characters                                   |
| Sandbox recipients per workspace         | 10                                                                                                |
| Audiences per workspace                  | 100, each named in up to 64 characters                                                            |
| Contacts per workspace                   | 10,000, whatever their status                                                                     |
| A contact                                | First and last name of up to 100 characters, up to 100 audiences, a `consent.text` of up to 2,000 |
| Topics per workspace                     | 50, each named in up to 64 characters, with a `description` of up to 300                          |
| The sender profile                       | A company name of up to 200 characters, a postal address of up to 500                             |
| A broadcast                              | A name of up to 100 characters, a `preview_text` of up to 300, up to 100 blocks                   |
| A broadcast's test                       | 1–5 confirmed sandbox recipients                                                                  |

What a workspace may send (recipients per day, requests per second) is its sending level's: see
[Sending levels and limits](../02-guides/03-sending-levels.md).

## Rate limits

| What                                        | Limit                                                                                 |
| ------------------------------------------- | ------------------------------------------------------------------------------------- |
| Requests                                    | 600 a minute per API key                                                              |
| Failed authentications                      | 60 per 15 minutes per IP, `ip_not_allowed` included                                   |
| Changes in the console                      | 120 per 15 minutes per person                                                         |
| Adding a domain                             | 60 in 15 minutes per workspace                                                        |
| Checking a domain                           | once per 10 s per domain                                                              |
| Sandbox confirmation emails                 | 10 a day per workspace; 50 a day per person; 3 in 7 days to one address, whoever asks |
| Changing or checking a link domain          | 20 an hour per workspace                                                              |
| Resuming a suspended key, or paused sending | once in 24 hours each                                                                 |
| Asking for access again once declined       | 24 hours later                                                                        |
| Confirmation emails to a contact            | 3 a day per contact                                                                   |
| Asking a contact to subscribe again         | 2 in 30 days per contact, within the 3 a day                                          |

Past one: `429 too_many_requests`, with `Retry-After`.
