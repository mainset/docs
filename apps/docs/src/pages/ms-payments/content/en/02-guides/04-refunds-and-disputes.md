---
description: Send all or a part of a payment back, what the status of a refund means, and what happens when a buyer's bank takes the money back.
---

# Refunds and disputes

## Send money back

In the console: open the payment → **Send money back**. All of it or a part. It takes an owner's passkey.

With the API, and a key with the permission `full`:

```bash
curl https://api.mainset.io/payments/v1/payments/pmt_…/refunds \
  -H "Authorization: Bearer $MS_PAYMENTS_API_KEY" \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: order-42-refund-1' \
  -d '{ "amount": 500 }'
```

Without an `amount`, all that is left goes back. Never more than was paid: `409 refund_too_large`, with what is left in
`details.left`.

The `Idempotency-Key` is the same each time you try this refund, and another one for the next refund, also of the same
payment. [For what a key counts](./07-keys-and-limits.md#is-it-safe-to-send-it-again).

| `status`    | What it means                                                                                            |
| ----------- | -------------------------------------------------------------------------------------------------------- |
| `pending`   | On its way                                                                                               |
| `succeeded` | The gateway sent it. The buyer sees it some days later. It can still fail, when their bank sends it back |
| `failed`    | It didn't reach the buyer, and the money is yours again. `failure` is the gateway's reason               |
| `unknown`   | Rare: the gateway can't say. Look in its account before you send it a second time                        |

- **It goes back to the same card,** through the gateway that took the payment.
- **Refunds that you make at the gateway itself** show up too, in `refunded`.
- Your gateway usually keeps the fee of the payment.

> [!TIP]
> Give your app a key with the permission `payments`. It can't send money back. A thief who steals it can't either.

## When a bank takes it back

A buyer tells their bank that they didn't buy something, or never got it. The bank takes the money from you first, and
asks questions later: a **dispute**. `disputed` then has the amount, and you get `payment.disputed`.

1. Stop what they bought, if you can.
2. Answer in your gateway's account, before the date it names there. msPayments can't do that for you.
3. When you win, `disputed` is 0 again, and you get `payment.disputed` once more.

Gateways ask a fee for each dispute, and close accounts that have many. What helps before: a description that buyers
recognize, an answer to their emails, and [3-D Secure](./02-payments.md#when-a-card-is-stolen) where it's worth it.
