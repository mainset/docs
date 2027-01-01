---
description: Get a signed message when a payment is paid, declined, sent back or taken back, check its signature, and handle one that comes twice.
---

# Webhooks

msPayments tells your app what happened by sending JSON to an HTTPS address of yours. Every message is signed the
[Standard Webhooks](https://www.standardwebhooks.com/) way, so your app can check that it's from msPayments.

## Add one

In the console: **msPayments** → **Webhooks** → **Add a webhook**. Choose test or real payments, the address, and what it
hears. It takes a confirmed email address and your passkey. The signing secret, `whsec_…`, is shown **once**: keep it
with your app's secrets, as `MS_PAYMENTS_WEBHOOK_SECRET`.

- The address is public, begins with `https://` and can be reached over IPv4. An address inside of a private network is
  refused.
- A workspace has up to 10 webhooks. One for test payments never hears of a real one.
- **Send a test message** on the webhook's page sends one with the type `test`, without a payment.

## What it hears

| Type               | When                                                       | `data`                |
| ------------------ | ---------------------------------------------------------- | --------------------- |
| `payment.paid`     | The buyer paid. **Usually the only one you need**          | `{ payment }`         |
| `payment.expired`  | Nothing was paid, and nothing can be any more              | `{ payment }`         |
| `payment.declined` | The bank said no to a card. The buyer may try another one  | `{ payment }`         |
| `payment.refunded` | Money went back, from here or from the gateway's own pages | `{ payment }`         |
| `payment.disputed` | A bank took money back, or gave it back to you             | `{ payment }`         |
| `payment.unknown`  | Nobody can say whether it was paid                         | `{ payment }`         |
| `refund.failed`    | Money that you sent back didn't reach the buyer            | `{ payment, refund }` |
| `refund.unknown`   | Nobody can say whether it reached them                     | `{ payment, refund }` |

`payment` is what `GET /payments/pmt_…` showed at that moment, without its `refunds`. Every field of each message:
[Events](../reference/events.md).

```http
POST /webhooks/ms-payments HTTP/1.1
Host: shop.example
Content-Type: application/json
webhook-id: whd_…
webhook-timestamp: 1798761600
webhook-signature: v1,K5oZfzN95Z9UVu1EsfQmfVNQhnkZ2pj9o9NDN/H/pI4=

{
  "id": "whd_…",
  "object": "event",
  "type": "payment.paid",
  "created_at": "2027-01-01T00:00:00.000Z",
  "data": {
    "payment": { "id": "pmt_…", "object": "payment", "status": "paid", "reference": "order-42", "total": 1900 }
  }
}
```

## Check it, then ask

1. **Check the signature** over the body's raw bytes, and refuse a timestamp more than five minutes off.
2. **Ask msPayments** what is true now: `GET /payments/pmt_…`. Messages can come late, twice, or in another order. A
   payment that was sent back stays `paid`, and `refunded` says how much went back.
3. **Hand over once.** Keep in your database that this order is done, and do nothing the second time.
4. **Answer `2xx`** within ten seconds. Do what takes longer afterwards.

```js
// webhook.mjs: node:http, and nothing to install
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';

import { handOverOrder } from './orders.mjs';

const MS_PAYMENTS = 'https://api.mainset.io/payments/v1';
const MAX_BODY_BYTES = 1024 * 1024;

const { MS_PAYMENTS_API_KEY, MS_PAYMENTS_WEBHOOK_SECRET } = process.env;
// The key is the base64 after `whsec_`, of 32 bytes
const SIGNING_KEY = Buffer.from(
  MS_PAYMENTS_WEBHOOK_SECRET?.replace(/^whsec_/, '') ?? '',
  'base64',
);
// With an empty one, anybody could sign a message: don't even start
if (!MS_PAYMENTS_API_KEY || SIGNING_KEY.length < 24) {
  throw new Error('Set MS_PAYMENTS_API_KEY and MS_PAYMENTS_WEBHOOK_SECRET');
}

function isFromMsPayments(rawBody, headers) {
  const id = headers['webhook-id'];
  const timestamp = headers['webhook-timestamp'];
  const signature = headers['webhook-signature'];
  if (!id || !signature || !/^\d+$/.test(timestamp ?? '')) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;

  const expected = createHmac('sha256', SIGNING_KEY)
    .update(`${id}.${timestamp}.`)
    .update(rawBody)
    .digest();
  const received = Buffer.from(signature.replace(/^v1,/, ''), 'base64');
  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  );
}

// Null: more than any message has
async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

// The status to answer with
async function handleMessage(request) {
  const rawBody = await readBody(request);
  if (!rawBody) return 413;
  if (!isFromMsPayments(rawBody, request.headers)) return 401;

  const { type, data } = JSON.parse(rawBody.toString('utf8'));
  if (type !== 'payment.paid') return 204;

  // What is true now, whatever the message said
  const answer = await fetch(`${MS_PAYMENTS}/payments/${data.payment.id}`, {
    headers: { authorization: `Bearer ${MS_PAYMENTS_API_KEY}` },
    signal: AbortSignal.timeout(5000),
  });
  if (!answer.ok) return 503;

  const payment = await answer.json();
  // One that was sent back stays `paid`
  if (payment.status === 'paid' && payment.refunded === 0) {
    await handOverOrder(payment.reference);
  }
  return 204;
}

createServer(async (request, response) => {
  let status;
  try {
    status = await handleMessage(request);
  } catch (error) {
    // The connection was cut, or something of yours is down. Without this, the whole server
    // would stop
    console.error(error);
    status = 503;
  }
  // After anything but 2xx, msPayments sends the message again later
  response.writeHead(status).end();
}).listen(Number(process.env.PORT) || 3000);
```

With a framework, take the **raw** body on this route: one that was parsed and written again has other bytes, and its
signature doesn't match. In Express: `express.raw({ type: 'application/json' })`.

## When your app doesn't answer

Anything but `2xx` is tried again, with the same `webhook-id`, after 5 seconds, 5 minutes, 30 minutes, 2 hours, 5 hours,
10 hours and 10 hours: eight times in 28 hours. Redirects aren't followed.

The webhook's page shows each message with what your app answered, for 30 days, and can send one again. A webhook that
only failed for five days is turned off. Turn it on again there once your app works. What happened while it was
off isn't sent.

**You missed some?** Ask for all payments that changed since: `GET /payments?updated_since=…`
([a list of your own](./07-keys-and-limits.md#a-list-of-your-own)).

## Change the secret

**Webhook** → **Change the secret**. The old one stops at once. Messages that your app refuses meanwhile are sent again, so put
the new one in place and nothing is lost.
