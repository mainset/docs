---
title: Overview
description: msAuth is sign-up and sign-in for any app, through an HTTP API. You draw the screens, msAuth keeps the users, passwords and sessions.
---

Sign-up and sign-in for any app, through an HTTP API: email + password and Google today. You draw
the screens, msAuth keeps the users, passwords and sessions. Every app has its own users,
isolated from every other app's.

Access tokens are standard JWTs (ES256), so any backend, in any language, verifies them offline
with the public keys.

| What     | Where                                                  |
| -------- | ------------------------------------------------------ |
| Base URL | `https://api.mainset.io/auth/v1`                       |
| Console  | `https://my.mainset.io/w/<workspace>/auth`             |
| JWKS     | `https://api.mainset.io/auth/v1/.well-known/jwks.json` |

## Concepts

| Thing          | Looks like | Notes                                                                                                           |
| -------------- | ---------- | --------------------------------------------------------------------------------------------------------------- |
| App            | `app_…`    | Public. Your project: its users exist only in it.                                                               |
| Secret key     | `ms_sk_…`  | **Server only.** Shown once. Rotate by creating a new one, which takes your passkey, then revoking the old one. |
| User           | `usr_…`    | An end user of one app.                                                                                         |
| Session        | `ses_…`    | One sign-in on one device: 30 days with `remember_me`, 1 day without.                                           |
| Access token   | JWT        | Proves who is calling. Lives 15 minutes, unless the app is set to another time: an hour at most.                |
| Refresh token  | `ms_rt_…`  | Gets new tokens for a session. **Single use**: every refresh returns a new one.                                 |
| Security event | `sev_…`    | A line of a user's [security log](./02-guides/05-security-events.md), kept 400 days.                            |

> [!NOTE]
> The same email in two apps is two unrelated users: a token, link or key of one app does
> nothing in another.

## Where to start

1. [Quickstart](./01-getting-started/01-quickstart.md): create an app, sign a user up and in.
2. [Sessions](./02-guides/01-sessions.md): keep the user signed in, and sign them out.
3. [Verify requests](./02-guides/02-verify-requests.md): check the access token on your backend.
4. [Emails](./02-guides/04-emails.md): send them from your own address, before you launch.

Every call, with its fields and answers, is in the [API reference](./reference/api.md). What a secret
key can do, and how often you may ask: [Keys and limits](./02-guides/06-keys-and-limits.md). What all
our APIs have in common: [API basics](../../../api/content/en/index.md).
