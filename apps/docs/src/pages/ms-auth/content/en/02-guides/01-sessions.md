---
description: Trade the refresh token for new tokens before the access token expires, and sign users out.
---

# Sessions

A session is one sign-in on one device. Its access token lives 15 minutes, or as long as the app is
set to, an hour at most: `access_token_expires_at` says until when. Its refresh token gets a new
pair until the session itself ends (`expires_at`).

## Refresh the tokens

Before `access_token_expires_at`, or after a `401`, trade the refresh token for a new pair:

```js
const response = await fetch(`${MS_AUTH}/apps/${APP_ID}/token`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ grant_type: 'refresh_token', refresh_token }),
});
// 200 → the session, as from a sign-in, with a NEW refresh_token: store it, drop the old one
// 400 invalid_grant → the session is over: sign the user in again…
//   …unless error.details.reason is "concurrent_refresh": see below
```

> [!WARNING]
> A refresh token works once. Presenting a spent one again (after a 10-second grace for retries)
> is treated as theft and **ends the session**. Run one refresh at a time per session, and share
> its result between concurrent requests.

Two tabs can still refresh with the same token at once. The first gets the new pair. The second,
within those 10 seconds, gets `400 invalid_grant` with `details.reason: "concurrent_refresh"`.
**The session goes on:** don't sign the user out. Use the tokens the first one stored.

Refreshing doesn't extend the session: `expires_at` stays where sign-in put it.

## Sign out

```js
await fetch(`${MS_AUTH}/apps/${APP_ID}/sign-out`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ refresh_token }),
});
// 204, also when the session is over already
```

After a `429` the session is still open, and after a `500` it may be: ask again.

## The user's devices

With the user's access token (`Authorization: Bearer …`):

| Call                                    | Does                                                                                         |
| --------------------------------------- | -------------------------------------------------------------------------------------------- |
| `GET /sessions`                         | [a list](../../../../api/content/en/index.md#lists) of the user's sessions, `current` marked |
| `DELETE /sessions/{session_id}`         | ends one of them                                                                             |
| `DELETE /sessions`                      | ends every other session                                                                     |
| `DELETE /sessions?include_current=true` | ends this one too                                                                            |

`user_agent` is what the browser said about itself, and anybody can send any text there: show it as
text, never as HTML.

An access token that somebody [checks with the public keys alone](./02-verify-requests.md) is good
until it expires, also when its session has ended.

Next: [verify requests on your backend](./02-verify-requests.md).
