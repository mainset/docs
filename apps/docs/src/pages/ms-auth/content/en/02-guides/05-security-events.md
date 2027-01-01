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
const { data, has_more, next_cursor } = await response.json(); // newest first
```

Any of your users', from your backend, with your secret key:

```js
const response = await fetch(
  `${MS_AUTH}/apps/${APP_ID}/admin/users/${userId}/security-events?limit=20`,
  { headers: { authorization: `Bearer ${process.env.MS_AUTH_SECRET_KEY}` } },
);
```

It's [a list like all others](../../../../api/content/en/index.md#lists): `limit` is from 1 to 100, 50 by
default, and `cursor` takes the `next_cursor` of the page before. Nobody reads another user's log, or
another app's.

## An event

```json
{
  "id": "sev_…",
  "object": "security_event",
  "type": "user.signed_in",
  "created_at": "2027-01-01T09:14:03.000Z",
  "ip": "203.0.113.7",
  "client": { "browser": "Chrome", "os": "macOS" },
  "data": {
    "session_id": "ses_…",
    "auth_method": "password",
    "second_factor": null
  }
}
```

- **`ip`** is the IP of the person's request that did it: `null` when no person's request did, such
  as your backend's.
- **`client`** has names from a fixed list, never the User-Agent as it was sent: a failed sign-in's
  User-Agent is whoever tried's own words, and the log is shown to their target. A part we don't
  know is `null`, and so is all of it when there was no User-Agent. They're apart so that you can
  write "Chrome on macOS" in your user's language.
- **`data`** holds ids, names and counts. Never a password, a code, a token or a secret.

## The types

| `type`                | When                                                                                                                                | `data`                                                                                                                                   |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `user.signed_in`      | A new session: a sign-in of any kind, or a sign-up that signs in                                                                    | `session_id`, `auth_method` (`password`, `google`), `second_factor`                                                                      |
| `user.sign_in_failed` | An existing account's wrong password. **Never for an email with no account**                                                        | `auth_method`, `failed`                                                                                                                  |
| `password.reset`      | A reset link, or a verification link, set a new password and ended every session                                                    | `revoked_session_count`                                                                                                                  |
| `password.removed`    | A never-verified account was signed in to by the address's verified owner, through [Google](./03-google-sign-in.md)                 | `reason` (`unverified_account_claimed`), `provider`, `revoked_session_count`                                                             |
| `session.revoked`     | Sessions ended as an act of their own: by the user (one, or all), by your app, by disabling the user, or by a refresh token's reuse | `reason` (`revoked_by_user`, `revoked_by_app`, `user_disabled`, `refresh_token_reuse`), `revoked_session_count`, `session_id` (when one) |

More types may come: let the ones you don't know be.

One event per act: a password reset counts the sessions it ended in its own event, not in a
`session.revoked` of its own. A sign-out, which ends the session making the request, isn't an
event, and neither is a refresh.

## How it's kept

- **Written with the act**, in the same transaction: no change without its event, no event without
  its change. One exception: a wrong password's event is written beside the answer, so that a
  sign-in takes as long for an existing account as for an unknown email. It may appear a moment
  later.
- **Append-only, for 400 days.** Nothing rewrites the log, not even msAuth's own database role;
  events older than 400 days are deleted.
- **It's the user's.** Once they are deleted, nobody can read it any more, your backend neither. What
  was written is deleted when its 400 days are over. So save what you need before you delete somebody.

## Passkeys and MFA reset

Passkeys, a second factor at sign-in, and MFA reset are on the mainset console only, for now. So in
your app, `second_factor` is always `null`.

Your own mainset account logs them too, in the console under **Security**: each passkey and recovery
code added, used or removed, each time you confirmed that it's you, a refused second factor, and MFA
resets.

An **MFA reset** is for someone who lost every passkey and every recovery code. Support asks for
it, and it takes effect **72 hours** later: it removes the account's passkeys and recovery codes,
and ends every session. Meanwhile the account's owner is emailed at once, with a link that cancels
it in one click, and signing in or confirming with a passkey or a recovery code cancels it too.
Nothing shortens the wait. For your own mainset account, see
[Passkeys and step-up](/en/docs/ms-secrets/guides/passkeys-and-step-up#lost-every-passkey-and-every-recovery-code).
