---
description: Connect a second gateway or another Stripe account, switch the new payments to it at a click, and what stays with the old one.
---

# Changing the gateway

Your app never names a gateway. So another one takes over without a change in your code.

1. **Gateways** → **Connect** the other one. It takes nothing yet.
2. Try it: connect its test mode too, and take a test payment.
3. On its card: **⋯** → **Let it take the new payments**. It takes your passkey.

From that moment new payments go there. A buyer who is on a page of the old one can still pay on it.

**Keep the old one connected for a while.** It's still needed for what it took:

| What                              | Where it stays                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------ |
| Refunds                           | At the gateway that took the payment                                                 |
| Disputes                          | The same: a bank can take money back for about 120 days                              |
| Saved cards                       | At the gateway where they were saved. Buyers save them again, the next time they pay |
| Your payments' history            | In msPayments, all of it, whichever gateway took them                                |
| `card`, the text of the same card | Is another one at another gateway                                                    |

**Not every gateway can do everything.** Its card in the console says what it does: refunds, VAT, invoices, saved cards,
3-D Secure. When your app asks for something that the gateway can't do, the answer is `422 not_supported_by_gateway`, and
nothing is charged. So look at that before you switch.

Today there is Stripe. Others follow.
