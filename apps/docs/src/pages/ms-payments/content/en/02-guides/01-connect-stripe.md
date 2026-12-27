---
description: Make a restricted key in Stripe with only the rights msPayments needs, connect it, and what msPayments sets up in your account.
---

# Connect Stripe

**msPayments** → **Gateways** has one part for real payments and one for test payments. Each takes a key of its own, from
the same Stripe account if you like.

## The key

A **restricted key** can only do what you tick. In [Stripe](https://dashboard.stripe.com/apikeys): **Developers** →
**API keys** → **Create restricted key**. Leave everything at **None**, but for these:

| Right             | Set it to | What msPayments does with it                           |
| ----------------- | --------- | ------------------------------------------------------ |
| Checkout Sessions | Write     | Opens the page to pay on, and closes it                |
| Customers         | Write     | The same buyer stays the same customer                 |
| Charges, Refunds  | Write     | Sends money back                                       |
| Webhook Endpoints | Write     | Sets up Stripe's messages to msPayments                |
| PaymentIntents    | Read      | Sees what a card was charged                           |
| Invoices          | Write     | Charges a saved card, and links to the buyer's invoice |
| Payment Methods   | Write     | Forgets a saved card                                   |
| Disputes          | Read      | Sees what a bank took back                             |

**Leave Payouts and Transfers at None.** They could send your money somewhere else. msPayments refuses a key that has one
of them, and it refuses Stripe's secret key (`sk_…`), which can do everything.

Paste the key in the console. It's kept encrypted, and nobody sees it again, neither here nor at mainset: only its last
characters are shown.

## What msPayments does in your account

- **One webhook endpoint,** "msPayments (mainset.io)". Leave it there: without it, payments are noticed later.
- **A customer** for each `customer_reference` that your app sends.
- **What belongs to a payment:** its page, its invoice, its refunds. Each has msPayments' id in its metadata.

You can use the same account for other things. msPayments only looks at what is its own.

## When a key stops working

A key expires, or somebody deletes it at Stripe. The gateway is then **Not working**, and the workspace's owners get an
email. New payments answer `409 gateway_failing` until it has a key that works: **Gateways** → **Change the key**. It has
to be of the same Stripe account. What was open meanwhile is caught up with.

## Disconnect it

**Gateways** → **⋯** → **Disconnect**. Open pages are closed first, then the key is forgotten, and the endpoint at Stripe
is removed. Your payments stay in msPayments, and you can still read them. Money can only be sent back at Stripe then.

The console warns you, and you can go on all the same, when:

- **A real payment is younger than 120 days.** A bank can take it back that long, and msPayments wouldn't hear of it.
- **Something is unfinished:** Stripe hasn't said yet what became of a payment or a refund. An hour later it usually has.

Saved cards belong to the gateway where they were saved: they are gone with it.
