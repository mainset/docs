---
description: Every call of msAuth's API - for your sign-in form, with the user's access token, and with your secret key - with its fields, its answer and the limits.
---

# API reference

**Base URL:** `https://api.mainset.io/auth/v1/apps/{appId}`, with your app's `app_…`

- **JSON in and out**, with `Content-Type: application/json`. Fields are snake_case. Unknown fields
  are refused (`400 validation_failed`), so a typo fails loudly.
- **A body** is at most 16 KB (`413 payload_too_large`).
- **Dates** are ISO 8601, in UTC: `2026-12-21T10:00:00.000Z`.
- **From a browser**, calls work on the app's allowed origins only.
- **Every response** has an `X-Request-Id` header: include it when reporting a problem.

Every error code is in [Errors and limits](./01-errors.md).

## Sign up and in

No key and no token, from a browser or your backend. From your backend,
[forward the user's IP](../01-getting-started/01-quickstart.md#from-your-backend-forward-the-users-ip).

| Call                               | Body                                                                                                  | Answer                                                                   |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `GET /settings`                    |                                                                                                       | `200 { app }`: what your sign-in form needs, see below                   |
| `POST /sign-up`                    | `email`, `password`, `remember_me` (`false` by default)                                               | `201 { user, session }`, or `202 { status: "verification_required" }`    |
| `POST /sign-in`                    | the same                                                                                              | `200 { user, session }`                                                  |
| `POST /token`                      | `grant_type: "refresh_token"`, `refresh_token`                                                        | `200 { user, session }`: [Sessions](../02-guides/01-sessions.md)         |
| `POST /token`                      | `grant_type: "authorization_code"`, `code`, `code_verifier`, `redirect_uri`                           | `200 { user, session }`: [Google](../02-guides/03-google-sign-in.md)     |
| `POST /sign-out`                   | `refresh_token`                                                                                       | `204`                                                                    |
| `POST /email-verification/confirm` | `token`, and `password` or `new_password` when [asked for](../02-guides/04-emails.md#verify-an-email) | `200 { user, passkeys_removed }`                                         |
| `POST /password-reset`             | `email`                                                                                               | `202 { status: "requested" }`                                            |
| `POST /password-reset/check`       | `token`                                                                                               | `200 { passkeys_to_remove }`: the link still works                       |
| `POST /password-reset/confirm`     | `token`, `password`                                                                                   | `200 { status: "password_updated", passkeys_removed }`                   |
| `GET /oauth/google/authorize`      | in the query: `redirect_uri`, `state`, `code_challenge`, `code_challenge_method`                      | a redirect, for the browser: [Google](../02-guides/03-google-sign-in.md) |

`passkeys_removed` and `passkeys_to_remove` are `0`: apps have
[no passkeys yet](../02-guides/05-security-events.md#passkeys-and-mfa-reset).

`GET /settings` lists only the methods that are on, so your form shows what works:

```json
{
  "app": {
    "id": "app_…",
    "name": "Acme",
    "auth_methods": {
      "password": { "min_length": 10, "require_email_verification": true },
      "google": {}
    }
  }
}
```

## The signed-in user

With the user's access token: `Authorization: Bearer <access_token>`.

| Call                           | Answer                                                                                                 |
| ------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `GET /me`                      | `200 { user }`                                                                                         |
| `GET /sessions`                | `200 { sessions }`: those still open                                                                   |
| `DELETE /sessions/{sessionId}` | `204`, or `404 session_not_found`                                                                      |
| `DELETE /sessions`             | `204`. Every other session; with `?include_current=true` this one too                                  |
| `POST /email-verification`     | `202 { status: "sent" }`, or `200 { status: "already_verified" }`                                      |
| `GET /security-events`         | `200 { events, next_cursor }`: [Security events](../02-guides/05-security-events.md), a page at a time |

## Your users, from your backend

With your secret key: `Authorization: Bearer ms_sk_…`. Never from a browser.

| Call                                        | Answer                                                                                                                    |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `POST /admin/introspect`                    | `200 { active, … }`, for a body of `token`: [Introspection](../02-guides/02-verify-requests.md#online-with-introspection) |
| `GET /admin/users`                          | `200 { users, next_cursor }`, the newest first                                                                            |
| `GET /admin/users/{userId}`                 | `200 { user }`                                                                                                            |
| `PATCH /admin/users/{userId}`               | `200 { user }`, for a body of `disabled`, `true` or `false`                                                               |
| `DELETE /admin/users/{userId}`              | `204`. For good, with their sessions                                                                                      |
| `DELETE /admin/users/{userId}/sessions`     | `204`: signed out on every device                                                                                         |
| `GET /admin/users/{userId}/security-events` | `200 { events, next_cursor }`                                                                                             |

A user who isn't in the app is `404 user_not_found`. Disabling one ends their sessions at once, and
signing in answers `403 user_disabled` until you enable them again. An access token
[checked offline](../02-guides/02-verify-requests.md) is good until it expires, 15 minutes at most.

Lists take `limit` (from 1 to 100, 20 by default) and `cursor`. While there is more, the answer has
a `next_cursor`; on the last page it's `null`:

```js
let cursor = null;
do {
  const query = new URLSearchParams({
    limit: '100',
    ...(cursor && { cursor }),
  });
  const response = await fetch(
    `${MS_AUTH}/apps/${APP_ID}/admin/users?${query}`,
    {
      headers: { authorization: `Bearer ${process.env.MS_AUTH_SECRET_KEY}` },
    },
  );
  if (!response.ok) throw new Error(`msAuth answered ${response.status}`);

  const page = await response.json();
  for (const user of page.users) console.log(user.id, user.email);
  cursor = page.next_cursor;
} while (cursor);
```

## What comes back

A user:

```json
{
  "id": "usr_…",
  "email": "anna@example.com",
  "email_verified": true,
  "has_password": true,
  "created_at": "2026-12-01T09:00:00.000Z",
  "last_sign_in_at": "2026-12-21T10:00:00.000Z",
  "disabled": false
}
```

`has_password` is `false` for someone who only signs in with Google. `last_sign_in_at` is `null`
until the first sign-in.

The `session` of a sign-in or a refresh:

```json
{
  "id": "ses_…",
  "token_type": "Bearer",
  "access_token": "eyJ…",
  "access_token_expires_at": "2026-12-21T10:15:00.000Z",
  "refresh_token": "ms_rt_…",
  "expires_at": "2027-01-20T10:00:00.000Z"
}
```

One of `GET /sessions`, without its tokens:

```json
{
  "id": "ses_…",
  "auth_method": "password",
  "user_agent": "Mozilla/5.0 …",
  "created_at": "2026-12-21T10:00:00.000Z",
  "last_refreshed_at": "2026-12-21T10:14:00.000Z",
  "expires_at": "2027-01-20T10:00:00.000Z",
  "current": true
}
```

`user_agent` is what the browser said about itself, or `null`: show it as text, never as HTML.

## Limits

| What                                   | Limit                                     |
| -------------------------------------- | ----------------------------------------- |
| Apps in a workspace                    | 20                                        |
| Active secret keys of an app           | 10                                        |
| Allowed origins, allowed redirect URLs | 20 of each                                |
| An app's name                          | 64 characters                             |
| A password                             | 256 characters; the least is your setting |
| `state` of a sign-in with Google       | 512 characters                            |

How many requests you can make is in [Rate limits](./01-errors.md#rate-limits).
