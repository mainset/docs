---
title: Overview
description: msPayments lets your app take payments through one HTTP API, with your own account at a payment company. The money goes straight to you.
---

msPayments takes payments for your app. You connect the account you have at a payment company, a **gateway**: Stripe
today, others later. Your app talks to one API, whichever gateway is behind it.

- **The money is yours at once.** It goes from the buyer straight to your gateway's account. mainset never has it.
- **No card ever touches your app.** Buyers pay on the gateway's own page. You send them there, and hear when it's paid.
- **Change the gateway without changing your app.** The next payment goes through the other one.
- **It's paid when the gateway says so.** msPayments asks it every time, and never believes a message or a browser.

| What     | Where                                          |
| -------- | ---------------------------------------------- |
| Base URL | `https://api.mainset.io/payments/v1`           |
| Console  | `https://my.mainset.io/w/<workspace>/payments` |

> [!NOTE]
> msPayments isn't open to everybody yet. If the console says that it isn't available in your workspace, write to
> [contact@mainset.io](mailto:contact@mainset.io) and say what you sell.

> [!TIP]
> To pay mainset for what your apps use, you want [Billing](../../../workspace/content/en/02-billing.md).

## How a payment works

```text
1. Your server        POST /payments { amount, currency, description, … }     →  { id, url }
2. The buyer          opens the url: the gateway's own page. They pay there
3. msPayments         asks the gateway whether it was paid
4. Your server        gets a signed message: payment.paid        or asks GET /payments/pmt_…
```

A buyer who comes back to your page has proven nothing: they may have typed the address. So step 4 is what counts.

## Whose is what

|                                                                     | You | The gateway | mainset |
| ------------------------------------------------------------------- | :-: | :---------: | :-----: |
| Is the seller: prices, VAT, refunds, complaints                     |  ✓  |             |         |
| Has the money, and the contract with you                            |     |      ✓      |         |
| Sees the card, the buyer's name and address                         |     |      ✓      |         |
| Knows what was paid, when, for what, and your own ids of it         |  ✓  |      ✓      |    ✓    |
| Asks a fee for each payment: [Stripe's](https://stripe.com/pricing) |     |      ✓      |         |

## Concepts

| Thing      | Looks like                       | Notes                                                                           |
| ---------- | -------------------------------- | ------------------------------------------------------------------------------- |
| Gateway    | `gtw_…`                          | Your account at a payment company, connected with a key that you made there     |
| Payment    | `pmt_…`                          | One amount for one buyer. `open` → `paid`, or `expired`                         |
| Refund     | `rfd_…`                          | Money of a payment that goes back                                               |
| Saved card | `crd_…`                          | A card that the buyer let you keep, to charge it later                          |
| API key    | `ms_pay_test_…`, `ms_pay_live_…` | **Server only.** Shown once. `full`, or `payments`, which can't send money back |
| Webhook    | `whk_…`                          | Your HTTPS address that hears what happened. Signed                             |

**Test and real payments never meet.** Each of these is one or the other, for good. A test key can't see a real payment.

## Roles

| Can                                                        | Owner | Member |
| ---------------------------------------------------------- | :---: | :----: |
| See payments, refunds, saved cards, gateways and webhooks  |   ✓   |   ✓    |
| Send money back, close a page, forget a saved card         |   ✓   |        |
| Connect gateways, make API keys and webhooks, read the log |   ✓   |        |

What moves money or keys takes the owner's passkey.

## Where to start

1. [Quickstart](./01-getting-started/01-quickstart.md): connect Stripe's test mode, and take your first payment.
2. [Payments](./02-guides/02-payments.md): every field, and what each status means.
3. [Webhooks](./02-guides/05-webhooks.md): hear that something was paid, and check the signature.

Then: [connecting Stripe](./02-guides/01-connect-stripe.md), [saved cards](./02-guides/03-saved-cards.md),
[refunds and disputes](./02-guides/04-refunds-and-disputes.md),
[changing the gateway](./02-guides/06-changing-the-gateway.md),
[keys and limits](./02-guides/07-keys-and-limits.md), and the reference: the [API](./reference/api.md), its
[events](./reference/events.md) and its [errors](./reference/errors.md). What all our APIs have in common is in
[API basics](../../../api/content/en/index.md).
