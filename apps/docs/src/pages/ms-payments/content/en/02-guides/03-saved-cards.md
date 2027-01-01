---
description: Keep a buyer's card with their consent and charge it later without them, for subscriptions and top-ups, and what to do when the bank says no.
---

# Saved cards

For a subscription, or when somebody tops up regularly: the buyer pays once on the gateway's page, and your app charges
the same card later, without them.

## Save one

Make an ordinary [payment](./02-payments.md) with `save_card: true` and a `customer_reference`. The page tells the buyer
that the card is kept. Once it's paid, `saved_card_id` has its id, `crd_…`.

> [!IMPORTANT]
> Ask the buyer before, and say how much you'll charge, how often, and how they stop it. If they never agreed, their bank
> gives them the money back.

With `three_d_secure: "always"` the bank asks its customer once, while they are there. Later nobody can be asked.

## Charge it

```bash
curl https://api.mainset.io/payments/v1/payments \
  -H "Authorization: Bearer $MS_PAYMENTS_API_KEY" \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: user-7-2027-01' \
  -d '{
    "amount": 900,
    "currency": "EUR",
    "description": "January",
    "saved_card_id": "crd_…",
    "reference": "user-7-2027-01"
  }'
```

`saved_card_id` takes the place of the two addresses, of `customer_reference`, `save_card` and `three_d_secure`.
`tax_mode`, `tax_code` and `invoice` are as for a page. The answer is `201`, whatever the bank said, with a payment like any other,
without a `url`:

| `status`  | `failure`      | What happened, and what to do                                                                    |
| --------- | -------------- | ------------------------------------------------------------------------------------------------ |
| `paid`    |                | The money is there                                                                               |
| `expired` | `declined`     | The bank said no. Tell the buyer. Don't go on trying: banks notice                               |
| `expired` | `buyer_needed` | The bank wants the buyer to confirm it. Send them to a page: an ordinary payment                 |
| `expired` | `card_gone`    | The card has expired, or the gateway doesn't have it any more. Ask for another one, on a page    |
| `expired` | `not_charged`  | The gateway didn't answer, and the charge was closed. Nobody said no: a new one may work         |
| `open`    |                | The gateway hasn't said yet. Within minutes it's one of the others: wait for the webhook, or ask |

- **The same `Idempotency-Key` never charges twice,** and is no second try either, also after a no. For another try, take
  a new key. So a key for each user and month is right.
- **Ten charges a day** to one card. Past that: `429`.
- **Tell the buyer each time** you charge them.
- **At Stripe, each charge has an invoice.** Stripe asks its fee for invoices for it.

### When another amount would be charged

Stripe adds what a customer owes you in its books to the next charge, and takes off what they have there. msPayments looks
before the card is charged. When it would be another amount than you asked for, nothing is taken, and the answer is
`422 gateway_refused` with a `details.reason`:

| `reason`           | What it is                                                   | What you do in Stripe's Dashboard                                                                                    |
| ------------------ | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `customer_balance` | The buyer owes you there, or has something left              | On the customer's page: set the invoice balance to 0. It's the customer whose metadata has your `customer_reference` |
| `other_amount_due` | The customer has a coupon                                    | Take it off                                                                                                          |
| `other_amount_due` | The amount is too small in the currency of your bank account | Set the invoice balance back to 0, and ask for more next time                                                        |

## Show it, and forget it

`GET /saved-cards?customer_reference=user-7` has `brand`, `last4` and `expires` (`2029-04`), so that buyers know which card
it is. Each can be null: a gateway doesn't always say.

`DELETE /saved-cards/crd_…` forgets it, here and at the gateway. Do it when the buyer asks, and when they leave. In the console,
an owner does it with their passkey: only the buyer can bring the card back.

## When you change the gateway

A card is charged where it was saved, whichever gateway takes the new payments. When you disconnect that one, its cards
are gone, and the buyers save them again: see [Changing the gateway](./06-changing-the-gateway.md).
