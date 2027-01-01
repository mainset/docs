---
description: Connect Stripe's test mode, create an API key and a webhook, and take your first payment with curl or Node, without real money.
---

# Quickstart

You'll take a test payment: nobody is charged. You need an account at [Stripe](https://dashboard.stripe.com/register);
its test mode needs no business papers.

## 1. Connect Stripe

1. Make a **restricted key** in Stripe's test mode, with the rights that
   [Connect Stripe](../02-guides/01-connect-stripe.md#the-key) lists. It begins with `rk_test_`.
2. In the console: **msPayments** → **Gateways** → **Connect Stripe for test payments**. Paste the key.

msPayments tries it, refuses one that could do too much, and sets up Stripe's messages by itself. Connecting takes a
confirmed email address and your passkey.

## 2. Create an API key

**msPayments** → **API keys** → **Make an API key**: for test payments, with the permission **Take payments**. It's shown
**once**: `ms_pay_test_…`. Keep it with your server's secrets, as `MS_PAYMENTS_API_KEY`.

> [!WARNING]
> The key is for your server only. In a browser, an app or a repository, anybody could make payments in your name.

## 3. Make a payment

```bash
curl https://api.mainset.io/payments/v1/payments \
  -H "Authorization: Bearer $MS_PAYMENTS_API_KEY" \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: order-42' \
  -d '{
    "amount": 1900,
    "currency": "EUR",
    "description": "Two tickets",
    "reference": "order-42",
    "success_url": "https://shop.example/thanks?order=42",
    "cancel_url": "https://shop.example/cart"
  }'
```

`1900` is €19.00: amounts are whole cents. The answer is `201`, with the page to pay on:

```json
{
  "id": "pmt_…",
  "object": "payment",
  "status": "open",
  "url": "https://checkout.stripe.com/…",
  "amount": 1900,
  "currency": "EUR",
  "reference": "order-42"
}
```

It has [more fields](../reference/payments.md#payment) than these.

With Node:

```js
const MS_PAYMENTS = 'https://api.mainset.io/payments/v1';

// Sends the buyer of `order` to the page to pay on
export async function startPayment(order, response) {
  const answer = await fetch(`${MS_PAYMENTS}/payments`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${process.env.MS_PAYMENTS_API_KEY}`,
      'content-type': 'application/json',
      // The same key again gives the same payment: no order is paid twice
      'idempotency-key': `order-${order.id}`,
    },
    body: JSON.stringify({
      // From your own database, never from the browser
      amount: order.total,
      currency: 'EUR',
      description: order.title,
      reference: `order-${order.id}`,
      success_url: `https://shop.example/thanks?order=${order.id}`,
      cancel_url: 'https://shop.example/cart',
    }),
  });

  if (!answer.ok) {
    throw new Error(`msPayments: ${answer.status} ${await answer.text()}`);
  }

  const payment = await answer.json();
  response.redirect(303, payment.url);
}
```

> [!IMPORTANT]
> The amount comes from your server. If the browser says what something costs, somebody will buy it for a cent.

## 4. Pay

Open the `url`, and pay with Stripe's test card `4242 4242 4242 4242`, any date to come and any three digits.

You come back to `success_url`. **That isn't the proof that it was paid:** anybody can open that address. Ask:

```bash
curl https://api.mainset.io/payments/v1/payments/pmt_… \
  -H "Authorization: Bearer $MS_PAYMENTS_API_KEY"
```

Once `status` is `paid`, hand over what was bought. It takes a moment after the buyer is back.

## 5. Hear about it

People close their browser after paying. So let msPayments tell you: **msPayments** → **Webhooks** → **Add a webhook**, with
an HTTPS address of your app and the event `payment.paid`. [Webhooks](../02-guides/05-webhooks.md) shows how to check
the signature.

## 6. Real payments

Do steps 1, 2 and 5 again for **real payments**: a key of Stripe's live mode (`rk_live_`), an API key `ms_pay_live_…`, a
webhook of its own. Nothing else in your app changes.

Before that, try what happens when it doesn't work: [Stripe has cards](https://docs.stripe.com/testing) that are
declined, that ask for a confirmation, and that are taken back later.
