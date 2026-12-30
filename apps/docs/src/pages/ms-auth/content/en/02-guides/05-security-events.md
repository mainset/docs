---
description: Every user's security log - sign-ins, failed sign-ins, password resets, sessions ended - for the user to see, and for your backend.
---

# Security events

msAuth keeps a security log for every user of your app: what happened to their account, when, and
from where. Show it to the user, so they spot a sign-in that wasn't them, or read it from your
backend, for support.

## Read it

The user's own, with their access token:

```js
const response = await fetch(
  `${MS_AUTH}/apps/${APP_ID}/security-events?limit=20`,
  {
    headers: { authorization: `Bearer ${accessToken}` },
  },
);
const { events, next_cursor } = await response.json(); // newest first
```

Any of your users', from your backend, with your secret key:

```js
const response = await fetch(
  `${MS_AUTH}/apps/${APP_ID}/admin/users/${userId}/security-events?limit=20`,
  { headers: { authorization: `Bearer ${process.env.MS_AUTH_SECRET_KEY}` } },
);
```

`limit` is from 1 to 100, 20 by default. For the next page, pass `next_cursor` as `cursor`; on the
last one it's `null`. Nobody reads another user's log, or another app's.

## An event

```json
{
  "id": "1042",
  "event": "sign_in",
  "created_at": "2026-12-22T09:14:03.000Z",
  "ip": "203.0.113.7",
  "browser": "Chrome on macOS",
  "client": { "browser": "Chrome", "os": "macOS" },
  "data": { "session_id": "ses_…", "method": "password", "second_factor": null }
}
```

- **`ip`** is the IP of the person's request that did it: `null` when no person's request did, such
  as your backend's.
- **`browser`** is named from a fixed list, never the User-Agent as it was sent: a failed sign-in's
  User-Agent is whoever tried's own words, and the log is shown to their target. `null` without
  one.
- **`client`** is the same in two parts, for a text in your user's language. A part we don't know is
  `null`.
- **`data`** holds ids, names and counts. Never a password, a code, a token or a secret.

## The events

| Event              | When                                                                                                                                | `data`                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `sign_in`          | A new session: a sign-in of any kind, or a sign-up that signs in                                                                    | `session_id`, `method` (`password`, `google`), `second_factor`                                                           |
| `sign_in_failed`   | An existing account's wrong password. **Never for an email with no account**                                                        | `method`, `failed`                                                                                                       |
| `password_reset`   | A reset link, or a verification link, set a new password and ended every session                                                    | `sessions_revoked`, `passkeys_removed`, `recovery_codes_removed`                                                         |
| `password_removed` | A never-verified account was signed in to by the address's verified owner, through [Google](./03-google-sign-in.md)                 | `reason` (`unverified_account_claimed`), `provider`, `sessions_revoked`, `passkeys_removed`, `recovery_codes_removed`    |
| `sessions_revoked` | Sessions ended as an act of their own: by the user (one, or all), by your app, by disabling the user, or by a refresh token's reuse | `reason` (`revoked_by_user`, `revoked_by_app`, `user_disabled`, `refresh_token_reuse`), `count`, `session_id` (when one) |

One event per act: a password reset counts the sessions it ended in its own event, not in a
`sessions_revoked` of its own. A sign-out, which ends the session making the request, isn't an
event, and neither is a refresh.

## How it's kept

- **Written with the act**, in the same transaction: no change without its event, no event without
  its change. One exception: a wrong password's event is written beside the answer, so that a
  sign-in takes as long for an existing account as for an unknown email. It may appear a moment
  later.
- **Append-only, for 400 days.** Nothing rewrites the log, not even msAuth's own database role;
  events older than 400 days are deleted.
- **It outlives the user.** A deleted user's events stay until their 400 days are over.

## Passkeys and MFA reset

Passkeys, a second factor at sign-in, and MFA reset are on the mainset console only, for now: an
app's passkey routes answer `403 passkeys_unavailable`. So in your app, `second_factor` is `null`,
and `passkeys_removed` and `recovery_codes_removed` are `0`.

The console's accounts also log their passkeys (`passkey_added`, `passkey_removed`), recovery codes
(`recovery_codes_generated`, `recovery_code_used`), confirmations (`step_up`), a refused second
factor (`sign_in_failed`), and MFA resets: `mfa_reset_requested`, `mfa_reset_cancelled`,
`mfa_reset_completed`.

An **MFA reset** is for someone who lost every passkey and every recovery code. Support asks for
it, and it takes effect **72 hours** later: it removes the account's passkeys and recovery codes,
and ends every session. Meanwhile the account's owner is emailed at once, with a link that cancels
it in one click, and signing in or confirming with a passkey or a recovery code cancels it too.
Nothing shortens the wait. For your own mainset account, see
[Passkeys and step-up](/en/docs/ms-secrets/guides/passkeys-and-step-up#lost-every-passkey-and-every-recovery-code).
