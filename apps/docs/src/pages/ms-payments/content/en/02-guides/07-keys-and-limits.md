---
description: What each API key of msPayments can do, when keys stop working, how often you may ask, how long things are kept, and how to keep a list of payments of your own.
---

# Keys and limits

## What a key can do

Keys are made in the console: **msPayments** → **API keys**. A key is for test payments (`ms_pay_test_…`) or for real ones
(`ms_pay_live_…`), and has one of two permissions:

| It can                                              | `full` | `payments` |
| --------------------------------------------------- | :----: | :--------: |
| See payments, refunds and saved cards               |   ✓    |     ✓      |
| Make a payment, close its page, charge a saved card |   ✓    |     ✓      |
| Forget a saved card                                 |   ✓    |     ✓      |
| Send money back                                     |   ✓    |            |

No key can see or change gateways, webhooks or other keys. Give your app `payments`, and use `full` only where money goes
back.

## When keys stop working

- **You revoke one** in the console. It stops at once.
- **The owners of the workspace have no confirmed email address.** The answer is `403 owner_email_not_verified`.
- **The workspace is being closed.** [Until it's kept](../../../../workspace/content/en/04-close.md#keep-it-after-all), the
  answer is `403 workspace_closing`.
- **You took your account over from somebody else.** If someone else had signed up with your address, and you got in by
  resetting its password, by setting a new one with the confirmation link, or with Google, what was set up before that may
  be theirs. So the keys are revoked, the webhooks are off and the gateways are disconnected. Connect your own gateway,
  and make new keys.

## Limits

| What                               | How much                                                                      |
| ---------------------------------- | ----------------------------------------------------------------------------- |
| Requests of a key                  | 600 a minute                                                                  |
| Requests with a wrong key, or none | 30 a minute from an IP address                                                |
| New payments                       | 120 a minute for a workspace                                                  |
| Refunds                            | 60 an hour for a workspace                                                    |
| Charges to one saved card          | 10 in 24 hours                                                                |
| Gateways, API keys, webhooks       | 10, 50 and 10 for a workspace                                                 |
| Size of a request                  | 20 KB                                                                         |
| Kept                               | Payments: always. Pages where nobody paid: 90 days. Webhook messages: 30 days |

Past a rate, the answer is `429 too_many_requests`, with `Retry-After` in seconds.

## Is it safe to send it again?

Yes, with the same `Idempotency-Key`. When to do it, and how long to wait:
[Sending a request again](../../../../api/content/en/index.md#sending-a-request-again). `409 payment_in_progress` is the
one `409` that passes by itself. What to do about the others: [every code](../reference/errors.md).

For what a key counts:

| You send                 | The key counts for                          | It's free again                                                         |
| ------------------------ | ------------------------------------------- | ----------------------------------------------------------------------- |
| A payment on a page      | The workspace, for test and real ones apart | Once nobody paid and the page is over (`expired`)                       |
| A charge to a saved card | The same                                    | Not once the bank was asked. When it said no, a new try takes a new key |
| A refund                 | **That one payment**                        | Never. When it `failed`, a new try takes a new key                      |

- **It's remembered as long as the payment or the refund is there.** So the same order is never paid twice, also a year
  later.
- **The same key with two payments sends money back twice,** once from each. When your app tries a refund again, it has to
  name the same payment.
- **Nothing was made, nothing is remembered:** after an error, the same key is free for the next try.

## A list of your own

To have all payments in your own database, or to find what you missed while your app was down, ask for those that changed:

```bash
curl 'https://api.mainset.io/payments/v1/payments?updated_since=2027-01-01T00:00:00Z' \
  -H "Authorization: Bearer $MS_PAYMENTS_API_KEY"
```

The oldest change comes first. While `has_more` is `true`, go on with `cursor`, and send the same `updated_since` with it:
without that, the `cursor` is `400 invalid_cursor`. Next time, ask from the last `updated_at` you got.

- **None is missed, and some come twice:** a payment that changes meanwhile comes again. Keep the one with the later
  `updated_at`.
- **A change shows up ten seconds after it was made.** To know at once, use [webhooks](./05-webhooks.md).
