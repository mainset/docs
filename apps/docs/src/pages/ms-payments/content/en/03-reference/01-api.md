---
description: Every route of msPayments' API with its permission and answer, API keys, lists, idempotency and the limits.
---

# API reference

**Base URL:** `https://api.mainset.io/payments/v1`

- **JSON in and out,** snake_case. An unknown field is refused, and so is a body over 20 KB.
- **Amounts** are whole hundredths of the currency: `1900` is €19.00.
- **Dates** are ISO 8601, in UTC.
- **Every answer** has an `X-Request-Id` header. Send it along when you report a problem.

## API keys

```http
Authorization: Bearer ms_pay_live_…
```

Keys are made in the console: **msPayments** → **API keys**. A key is for test payments or for real ones, and has one of
two permissions:

| It can                                              | `full` | `payments` |
| --------------------------------------------------- | :----: | :--------: |
| See payments, refunds and saved cards               |   ✓    |     ✓      |
| Make a payment, close its page, charge a saved card |   ✓    |     ✓      |
| Forget a saved card                                 |   ✓    |     ✓      |
| Send money back                                     |   ✓    |            |

No key can see or change gateways, webhooks or other keys. Give your app `payments`, and use `full` only where money goes
back.

If someone else had signed up with your address, and you took the account over (by resetting its password, by setting a
new one with the confirmation link, or with Google), what was set up before that stops, since it may be theirs: the keys
are revoked, the webhooks are off and the gateways are disconnected. Connect your own gateway, and make new keys.

## Payments

| Route                        | What                                                                                                                              |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `POST /payments`             | [Makes one](../02-guides/02-payments.md), or [charges a saved card](../02-guides/03-saved-cards.md#charge-it) → `201 { payment }` |
| `GET /payments`              | `{ payments, next_cursor }`. `?status=`, `?reference=`, `?updated_since=`                                                         |
| `GET /payments/:id`          | `{ payment, refunds }`                                                                                                            |
| `POST /payments/:id/cancel`  | Closes the page → `{ payment }`                                                                                                   |
| `GET /payments/:id/invoice`  | `{ url }` of the buyer's invoice. The link works for a while: ask each time                                                       |
| `POST /payments/:id/refunds` | [Sends money back](../02-guides/04-refunds-and-disputes.md) → `201 { refund }`                                                    |

**A payment:**

| Field                                                                                                               | What it is                                                                              |
| ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `url`                                                                                                               | The page to pay on. Null once nothing can be paid                                       |
| `status`                                                                                                            | [`open`, `paid`, `expired` or `unknown`](../02-guides/02-payments.md#what-became-of-it) |
| `amount`, `currency`, `tax_added`                                                                                   | What you asked for                                                                      |
| `net`, `tax`, `total`                                                                                               | What was paid. Null until then, and the same ever after                                 |
| `refunded`, `disputed`                                                                                              | What went back, and what a bank took back. With the VAT                                 |
| `declined`                                                                                                          | How many cards the bank refused on the page                                             |
| `card`                                                                                                              | A text that is the same for the same card. Not its number, nor a part of it             |
| `saved_card`                                                                                                        | Of a payment with `save_card`, once it's paid                                           |
| `charged_card`, `failure`                                                                                           | Of a charge to a saved card                                                             |
| `gateway`                                                                                                           | `{ id, kind }` of the one that took it                                                  |
| `has_invoice`                                                                                                       | Whether there is an invoice                                                             |
| `id`, `mode`, `description`, `reference`, `customer_reference`, `created_at`, `updated_at`, `expires_at`, `paid_at` | What their names say                                                                    |

**A refund** has `id`, `payment_id`, `amount`, [`status`](../02-guides/04-refunds-and-disputes.md#send-money-back),
`failure` (the gateway's reason, or null), `created_at` and `updated_at`.

## Saved cards

| Route                     | What                                                   |
| ------------------------- | ------------------------------------------------------ |
| `GET /saved-cards`        | `{ saved_cards, next_cursor }`. `?customer_reference=` |
| `GET /saved-cards/:id`    | `{ saved_card }`                                       |
| `DELETE /saved-cards/:id` | Forgets it, here and at the gateway → `204`            |

A saved card has `id`, `mode`, `customer_reference`, `brand`, `last4`, `expires`, `gateway_id`, `payment_id` (the payment
it was saved with) and `created_at`.

## Idempotency

Making a payment and sending money back need an `Idempotency-Key`: 1 to 200 characters of ASCII without spaces, such
as the order's id. When you got no answer, send the same request with the same key: it's done once, whatever happened.

## Lists

The newest first. `?limit=` is 1 to 100, 50 by default. `?cursor=` takes the last answer's `next_cursor`, which is null on
the last page.

**To keep a list of your own,** ask with `?updated_since=2027-01-01T00:00:00Z`, a time in UTC: the payments that changed
since then, the oldest change first. Next time, ask from the last `updated_at` you got. A payment that changes meanwhile
comes twice, and none is missed. A change shows up ten seconds after it was made.

## Limits

| What                               | How much                                                                      |
| ---------------------------------- | ----------------------------------------------------------------------------- |
| Requests of a key                  | 600 a minute                                                                  |
| Requests with a wrong key, or none | 30 a minute from an IP address                                                |
| New payments                       | 120 a minute for a workspace                                                  |
| Refunds                            | 60 an hour for a workspace                                                    |
| Charges to one saved card          | 10 in 24 hours                                                                |
| Gateways, API keys, webhooks       | 10, 50 and 10 for a workspace                                                 |
| Kept                               | Payments: always. Pages where nobody paid: 90 days. Webhook messages: 30 days |

Past a rate, the answer is `429 too_many_requests`, with `Retry-After` in seconds.
