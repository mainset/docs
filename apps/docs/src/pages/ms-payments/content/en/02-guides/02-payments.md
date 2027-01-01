---
description: Every field of a payment, what each status means, why coming back isn't paying, test and real payments, declined cards and 3-D Secure.
---

# Payments

`POST /payments` makes one and gives you a `url`. Send the buyer there. The page belongs to the gateway, and is open for
an hour.

## What you send

```json
{
  "amount": 1900,
  "currency": "EUR",
  "description": "Two tickets",
  "reference": "order-42",
  "customer_reference": "user-7",
  "tax_mode": "added",
  "invoice": true,
  "success_url": "https://shop.example/thanks?order=42",
  "cancel_url": "https://shop.example/cart"
}
```

| Field                | Required | What it is                                                                                                                                                                                                                     |
| -------------------- | :------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `amount`             |    ✓     | In hundredths of the currency: `1900` is €19.00. A gateway has a lowest amount, [Stripe's](https://docs.stripe.com/currencies#minimum-and-maximum-charge-amounts) is €0.50: less is `422 amount_too_small`. At most `99999999` |
| `currency`           |    ✓     | EUR, USD, GBP, CHF, PLN, CZK, RON, SEK, NOK, DKK, CAD, AUD, NZD or SGD                                                                                                                                                         |
| `description`        |    ✓     | What the buyer reads on the page and the invoice. Up to 250 characters                                                                                                                                                         |
| `success_url`        |    ✓     | Where they go after paying. Up to 2,000 characters                                                                                                                                                                             |
| `cancel_url`         |    ✓     | Where they go when they don't pay                                                                                                                                                                                              |
| `reference`          |          | Your own id of the order, up to 200 characters. Never a name or an address                                                                                                                                                     |
| `customer_reference` |          | Your own id of the buyer, up to 200 characters. The same one is the same customer at the gateway                                                                                                                               |
| `tax_mode`           |          | `added`: the gateway works out the VAT and adds it on top. `none` by default. Turn on [Stripe Tax](https://docs.stripe.com/tax/set-up) in your account first                                                                   |
| `tax_code`           |          | What the gateway calls the kind of thing you sell, for its VAT                                                                                                                                                                 |
| `invoice`            |          | `true`: the gateway writes an invoice for the buyer                                                                                                                                                                            |
| `save_card`          |          | `true`: the card is kept, to [charge it later](./03-saved-cards.md)                                                                                                                                                            |
| `three_d_secure`     |          | `always`: the bank asks the card's owner each time. [When to use it](#when-a-card-is-stolen)                                                                                                                                   |

A field that isn't one of these is refused, so a typing mistake never costs anybody money. What comes back is
[a payment](../reference/payments.md#payment).

### One order, one payment

`Idempotency-Key` has to be there. Use the order's id. When your request got no answer, send it again with the same key:

- the same request answers with the payment there is, as it is now: `201` again, with the header
  `Idempotent-Replayed: true`;
- another request with that key is `409 idempotency_key_reused`.

A page that is over without being paid, after the hour or because you [closed it](#close-a-page), frees its key: the
order gets a new page with the same one.

## What became of it

| `status`  | What it means                                                          | What you do                                                         |
| --------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `open`    | The page is there, or the bank hasn't answered yet                     | Wait                                                                |
| `paid`    | The money is there                                                     | Hand over what was bought                                           |
| `expired` | Nothing was paid, and nothing can be any more                          | Offer to pay again                                                  |
| `unknown` | Rare. The gateway can't say what became of it. **It isn't "not paid"** | Look in your gateway's account before you sell the same thing again |

**Two ways to know,** and coming back to `success_url` is neither:

- a [webhook](./05-webhooks.md), `payment.paid`. It comes also when the buyer closed the browser;
- `GET /payments/pmt_…`, for the page the buyer comes back to. Ask every few seconds while it's `open`.

Make handing over safe to do twice: a webhook can come more than once, and your page may ask at the same moment.

Once it's paid, `net`, `tax` and `total` say what was really paid. They never change after that. What went back is in
`refunded`, and what a bank took back in `disputed`.

## Close a page

`POST /payments/pmt_…/cancel` closes it: the order was changed, or the last ticket is gone. When the buyer paid at that
very moment, the payment counts, and the answer says `paid`.

**After an error, such as `503 gateway_unavailable`, the page may still be open:** somebody can pay there. Cancel it again,
and sell the ticket to somebody else only once the answer says `expired`.

## When a card is stolen

- **`declined_count`** says how many cards the bank refused on this page. Three or more look like somebody who tries stolen
  ones: close the page.
- **`card_fingerprint`** is a text that is the same for the same card, in one workspace, for test and real payments apart. So
  you can see that one card pays for ten new accounts, without knowing the card.
- **`three_d_secure: "always"`** has the bank ask the card's owner each time (3-D Secure). Somebody who only has the
  number doesn't get past that. When the owner confirmed it and later says it wasn't them, the loss is usually the
  bank's, not yours. That isn't guaranteed.
  - It's one more step for the buyer, and some give up there.
  - A card whose bank can't ask is charged without it.
  - By default the gateway decides when to ask. For small amounts that's usually right.

## Test and real payments

The API key decides: `ms_pay_test_…` makes test payments, `ms_pay_live_…` real ones. They have their own gateways,
webhooks and lists, and never see each other. In the console, **Real** and **Test** switch between them.

Stripe's [test cards](https://docs.stripe.com/testing) show every case: declined, confirmed by the bank, taken back.
