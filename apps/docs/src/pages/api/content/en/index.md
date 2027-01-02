---
title: Overview
description: 'What the APIs of our products have in common: keys, the shape of an answer, a list and an error, sending a request again safely, and what may change.'
---

# API basics

The APIs of our products share one set of rules. Whoever knows one of them, a person or a program, finds the way in the
next.

| Product                                                                          | Base URL                              | What of this page holds there                                                                           |
| -------------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| msPayments: [its reference](../../../ms-payments/content/en/reference/api.md)    | `https://api.mainset.io/payments/v1`  | All of it                                                                                               |
| msAuth: [its reference](../../../ms-auth/content/en/reference/api.md)            | `https://api.mainset.io/auth/v1`      | All of it but the `Idempotency-Key`. Its addresses name your app, and signing people in takes no key    |
| msEmail: [its reference](../../../ms-email/content/en/reference/api.md)          | `https://api.mainset.io/email/v1`     | All of it                                                                                               |
| msHosting: [its reference](../../../ms-hosting/content/en/reference/api.md)      | `https://api.mainset.io/hosting/v1`   | All of it. It takes an [access token](#access-tokens)                                                   |
| msSecrets: [its reference](../../../ms-secrets/content/en/reference/api.md)      | `https://api.mainset.io/secrets/v1`   | All of it. It only reads, so there is nothing to send twice. It takes an [access token](#access-tokens) |
| Your workspace: [its reference](../../../workspace/content/en/reference/api.md)  | `https://api.mainset.io/workspace/v1` | The same as msSecrets                                                                                   |
| Billing: [its reference](../../../workspace/content/en/billing-reference/api.md) | `https://api.mainset.io/billing/v1`   | The same as msSecrets                                                                                   |

Requests and answers are JSON in UTF-8, with names in `snake_case`, over HTTPS only.

## Keys

msPayments, msAuth and msEmail each have keys of their own, for your app's server. You make them in the console, and a key
works for the workspace it was made in. One of msAuth works for one app.

```http
Authorization: Bearer <key>
```

- **A key is shown once.** Keep it with your server's secrets.
- **It's for servers only.** Whoever has it acts in your name: never put it in a page, in an app that people download or
  in a repository. If that happened, revoke it in the console: it stops at once.
- **Take the one that can do the least.** A key of msPayments or msEmail has a permission, and the reference says for each
  route which one it takes.

### Access tokens

msHosting, msSecrets, Billing and the workspace itself have no keys. A program works there with an **access token**, which goes into
the same header. A token is a person's own: it does no more than that person may, in one workspace, and stops when its time is
over or when they leave. What takes a passkey in the console it never does.
[How to make one, and what it can do](../../../workspace/content/en/03-access-tokens.md).

## The shape of an answer

The answer is the thing itself, and its `object` says what it is:

```json
{
  "id": "pmt_…",
  "object": "payment",
  "status": "paid",
  "amount": 1900,
  "currency": "EUR"
}
```

| You ask                       | You get                             |
| ----------------------------- | ----------------------------------- |
| `GET /payments/pmt_…`         | `200`, the thing                    |
| `GET /payments`               | `200`, [a list](#lists)             |
| `POST /payments`              | `201`, the thing that was made      |
| `POST /payments/pmt_…/cancel` | `200`, the thing as it is now       |
| `DELETE /saved-cards/crd_…`   | `204`, without a body               |
| Anything that can't be done   | `4xx` or `5xx`, [an error](#errors) |

A field that we don't know in your request is refused, with `400 validation_failed`. So you hear of a typing mistake at
once.

## Lists

```json
{
  "object": "list",
  "data": [{ "id": "pmt_…", "object": "payment" }],
  "has_more": true,
  "next_cursor": "…"
}
```

- `?limit=` says how many at most: 1 to 100, and 50 if you leave it out.
- `?cursor=` takes the `next_cursor` of the page before, as it came. Send what you filtered by again with it. On the last
  page `has_more` is `false` and `next_cursor` is `null`.
- The newest come first, unless the reference says otherwise.
- A cursor that isn't of this list is `400 invalid_cursor`. Begin again without one.

All of a list, with Node:

```js
async function* listPayments() {
  const url = new URL('https://api.mainset.io/payments/v1/payments');
  let cursor = null;

  do {
    if (cursor) url.searchParams.set('cursor', cursor);

    const answer = await fetch(url, {
      headers: { authorization: `Bearer ${process.env.MS_PAYMENTS_API_KEY}` },
    });
    if (!answer.ok) {
      throw new Error(`msPayments: ${answer.status} ${await answer.text()}`);
    }

    const page = await answer.json();
    yield* page.data;
    cursor = page.next_cursor;
  } while (cursor);
}

for await (const payment of listPayments()) console.log(payment.id);
```

## Errors

```json
{
  "error": {
    "code": "not_supported_by_gateway",
    "message": "The gateway can't do this",
    "request_id": "0b9f6a52-5c1e-4f0e-9d53-3f2f6a1c7e10",
    "details": { "missing": ["tax"] }
  }
}
```

- **Go by `code`.** It stays the same. `message` is for people and may change.
- **`details`** is there when there is more to say. The reference says what it has for each code.
- **`request_id`** is the `X-Request-Id` header of the same answer. Send it along when you write to us.
- **Something of another workspace** is a `404`, as if it weren't there.

## Sending a request again

A request can get lost, and so can its answer. Reading and deleting are safe to repeat: what is gone already is a `404`.
Where doing it twice would hurt, such as taking money, the request has an `Idempotency-Key`: a text of your own that is
the same each time you try, such as the order's id. 1 to 256 characters of ASCII, without spaces.

- **The same key, the same request:** it isn't done again. You get the same status as the first time, the thing as it is
  now, and the header `Idempotent-Replayed: true`.
- **The same key, another request:** `409 idempotency_key_reused`, and nothing is done.
- **How long it's remembered, and for what it counts,** is different for each product:
  [msPayments](../../../ms-payments/content/en/02-guides/07-keys-and-limits.md#is-it-safe-to-send-it-again),
  [msEmail](../../../ms-email/content/en/02-guides/02-sending.md#idempotency). msHosting remembers it for a week, in the whole
  workspace, when you make an app or deploy.

Running a timer at msHosting takes no such key. When no answer came, look at its runs before you ask again.

| You got                    | Send it again?                                                 |
| -------------------------- | -------------------------------------------------------------- |
| No answer                  | Yes                                                            |
| `429` or `5xx`             | Yes                                                            |
| `409` with a `Retry-After` | Yes: the first one is still being worked on                    |
| Any other `4xx`            | Not as it is: the error's `code` says what has to change first |

**Each time with the same `Idempotency-Key`, and not at once.** Wait as many seconds as `Retry-After` says. Without that
header, wait longer each time: 1 second, 2, 4, 8.

`502` and `504` may come from a server before ours, without JSON. So look at the status first, and read the body after it.

## Names and values

| What               | How                                                                                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| An id              | A prefix for its kind, then random characters: `pmt_…`. Keep it as text, and read nothing from it                                                                               |
| Another thing's id | `<thing>_id`: a refund has a `payment_id`                                                                                                                                       |
| A moment           | `<verb>_at`, ISO 8601 in UTC: `"paid_at": "2027-01-01T09:31:12.000Z"`. `null` until it happened                                                                                 |
| Money              | Whole hundredths: `1900` is €19.00. Its `currency` is beside it, as ISO 4217: `EUR`. **msHosting counts by the second, so there it's millionths of a euro:** `1500000` is €1.50 |
| Nothing            | `null`. A field of an answer is there also when it's empty, unless the reference says "Not always there"                                                                        |

## Messages to your webhooks

A product tells your app by itself what happened, with a `POST` to an address of yours:

```json
{
  "id": "whd_…",
  "object": "event",
  "type": "payment.paid",
  "created_at": "2027-01-01T09:31:12.000Z",
  "data": {
    "payment": { "id": "pmt_…", "object": "payment", "status": "paid" }
  }
}
```

Every message is signed the [Standard Webhooks](https://www.standardwebhooks.com/) way: check the signature before you
believe it. One can come twice, and then it has the same `id`.
[A complete example](../../../ms-payments/content/en/02-guides/05-webhooks.md#check-it-then-ask).

## What may change

These come without a new version, so let your program expect them:

- new routes, new fields in an answer, new types of messages;
- new fields and headers that a request _may_ have;
- a new `code` of an error, and a new word where a field has one of several: treat one you don't know as "something
  else";
- another order of the fields, another `message`.

What you rely on isn't taken away, renamed or given another meaning within `v1`.

## For programs and AI agents

- **The whole API as a file,** [OpenAPI 3.1](https://spec.openapis.org/oas/v3.1.1.html), without a key: `openapi.json`
  after the base URL of a product, such as `https://api.mainset.io/payments/v1/openapi.json`. Every
  product has one. Import it into an API client, or generate one from it.
- **Every page as Markdown:** add `.md` to its address, or use **Copy page** at its top.
- **A product's whole documentation in one file:** `https://mainset.io/en/docs/ms-payments/llms-full.txt`. So one sentence
  teaches an agent: "Read https://mainset.io/en/docs/ms-payments/llms-full.txt, then take payments in this app".
