---
description: The shape of an error, every code of msPayments' API, what it means and what to do, and which requests are safe to send again.
---

# Errors

```json
{
  "error": {
    "code": "not_supported_by_gateway",
    "message": "The gateway can't do this",
    "details": { "missing": ["tax"] }
  }
}
```

Go by `code`. `message` is for people and may change. `details` is there when there is more to say.

**Is it safe to try again?** With the same `Idempotency-Key`, always: nobody is charged twice. It helps after no answer,
after `429`, `503`, and `409 payment_in_progress`. The others stay as they are until something is changed.

## The request

| Status | Code                                          | What it means, and what to do                                                                  |
| :----: | --------------------------------------------- | ---------------------------------------------------------------------------------------------- |
|  400   | `validation_failed`                           | A field breaks a rule, or isn't one. `details.issues[]` has `{ path, code, message }` for each |
|  400   | `invalid_json`                                | The body isn't JSON                                                                            |
|  400   | `idempotency_key_required`                    | [It has to be there](./01-api.md#idempotency)                                                  |
|  400   | `invalid_idempotency_key`                     | 1 to 200 characters, without spaces                                                            |
|  400   | `customer_reference_required`                 | `save_card` needs to know whose card it is                                                     |
|  400   | `invalid_cursor`                              | Not a `next_cursor` of this list                                                               |
|  400   | `invalid_date`                                | `updated_since` is a day or a time that doesn't exist                                          |
|  404   | `route_not_found`                             | No such route: check the method and the path                                                   |
|  409   | `idempotency_key_reused`                      | The key was used for another request                                                           |
|  409   | `payment_in_progress`                         | The same request is being worked on. Again after `Retry-After`                                 |
|  413   | `payload_too_large`                           | The body is over 20 KB                                                                         |
|  415   | `unsupported_encoding`, `unsupported_charset` | Send the body in UTF-8, plain or with `gzip`                                                   |
|  429   | `too_many_requests`                           | [A limit](./01-api.md#limits). Again after `Retry-After`                                       |
|  500   | `internal_error`                              | Something on our side. Again, with the same `Idempotency-Key`                                  |

## The key

| Status | Code                       | What it means, and what to do                                                                                                               |
| :----: | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
|  401   | `api_key_required`         | No key was sent                                                                                                                             |
|  401   | `invalid_api_key`          | Unknown, or revoked                                                                                                                         |
|  403   | `permission_denied`        | The key can't do this. `details.permission` says what it would need                                                                         |
|  403   | `owner_email_not_verified` | An owner of the workspace confirms their email address in the console                                                                       |
|  403   | `workspace_closing`        | An owner is [closing the workspace](../../../../workspace/content/en/03-close.md#keep-it-after-all). Keys work again once an owner keeps it |
|  403   | `account_closing`          | In the console: your account is [being deleted](../../../../workspace/content/en/03-close.md#delete-your-account). Keep it first            |
|  404   | `product_not_available`    | msPayments isn't open to this workspace yet                                                                                                 |
|  503   | `auth_unavailable`         | We can't check your workspace right now. Again in a moment                                                                                  |

## The gateway

| Status | Code                       | What it means, and what to do                                                                                                                                                       |
| :----: | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|  409   | `no_gateway`               | None takes payments of this mode. Connect one                                                                                                                                       |
|  422   | `not_supported_by_gateway` | It can't do what you asked for. `details.missing`: `tax`, `invoices`, `saved_cards`, `three_d_secure`, `currency`. For `refunds` the status is `409`                                |
|  422   | `amount_too_small`         | Less than the gateway takes, before the VAT. `details.minimum` and `details.currency` say the least                                                                                 |
|  422   | `gateway_refused`          | It said no. `details.reason` is its own code: look it up in its docs. Of a saved card it can be [one of these](../02-guides/03-saved-cards.md#when-another-amount-would-be-charged) |
|  409   | `gateway_failing`          | It doesn't take its key any more. An owner [gives it a new one](../02-guides/01-connect-stripe.md#when-a-key-stops-working)                                                         |
|  409   | `gateway_disconnected`     | What this payment needs has to be done at the gateway itself                                                                                                                        |
|  503   | `gateway_unavailable`      | It doesn't answer. Nothing was charged. Again, with the same key                                                                                                                    |

## The payment

| Status | Code                   | What it means, and what to do                                      |
| :----: | ---------------------- | ------------------------------------------------------------------ |
|  404   | `payment_not_found`    | Not in this workspace, or a test payment asked for with a real key |
|  404   | `saved_card_not_found` | The same, or it was forgotten                                      |
|  404   | `invoice_not_found`    | This payment has none                                              |
|  409   | `not_paid`             | Nothing was paid, so nothing can go back                           |
|  409   | `refund_too_large`     | More than is left. `details.left` says how much is                 |
