---
description: The error shape, every error code by status, and the rate limits.
---

# Errors and limits

## Errors

Every error has the same shape:

```json
{
  "error": {
    "code": "invalid_credentials",
    "message": "Email or password is incorrect"
  }
}
```

Branch on `code`; `message` is for people and may change. Every response has an `X-Request-Id`
header: include it when reporting a problem.

| Status | Codes                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 400    | `validation_failed` (with `details.issues[]`), `invalid_json`, `invalid_cursor`, `weak_password`, `invalid_grant`, `invalid_request`, `invalid_token` (a link's: used, replaced or expired), `invalid_redirect_uri`, `invalid_code_challenge` and `invalid_state` ([Google](../02-guides/03-google-sign-in.md#when-it-fails)), `password_reset_not_configured` and `email_verification_not_configured` (the app has no page for that email yet: set it in the console) |
| 401    | `invalid_credentials`, `access_token_required` (none was sent: sign in), `invalid_token` (invalid, expired or its session ended: refresh), `api_key_required`, `invalid_api_key`                                                                                                                                                                                                                                                                                       |
| 403    | `email_not_verified`, `password_required` and `too_many_attempts` ([verifying an email](../02-guides/04-emails.md#verify-an-email)), `user_disabled`, `method_disabled`, `origin_not_allowed`, `owner_email_not_verified` ([your key](#your-secret-key-and-your-email)), `app_paused` ([a paused app](#a-paused-app)), `passkeys_unavailable` ([not for apps yet](../02-guides/05-security-events.md#passkeys-and-mfa-reset))                                          |
| 404    | `app_not_found`, `user_not_found`, `session_not_found`, `unknown_provider`, `route_not_found`                                                                                                                                                                                                                                                                                                                                                                          |
| 409    | `email_taken` (only when the app doesn't require verification)                                                                                                                                                                                                                                                                                                                                                                                                         |
| 413    | `payload_too_large`                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 415    | `unsupported_encoding`, `unsupported_charset`                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 429    | `too_many_requests`, with `Retry-After` and `details.retry_after_seconds`                                                                                                                                                                                                                                                                                                                                                                                              |
| 500    | `internal_error`                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

Sign-in answers `invalid_credentials` alike for an unknown email and a wrong password, and takes
the same time for both.

### Your secret key and your email

A secret key works only while an owner of its workspace has a confirmed email in the console. You
need one to create an app or a key, so this is about keys from before that rule:

- **`403 owner_email_not_verified`**: open the console, and confirm your email. The key works again
  at once.
- **`401 invalid_api_key`**, for a key that worked before: someone else had signed up with your
  address, and you took the account over by resetting its password, by setting a new one with the
  confirmation link, or with Google. The keys from before that are revoked, since they may be in
  someone else's hands: create new ones in the console.

Signing in to your app from a browser takes no secret key, and goes on either way, unless the app
is [paused](#a-paused-app).

### A paused app

If someone else had signed up with your address, they also chose where the apps they set up send
people: with a sign-in's code, or with a link that sets a new password. So when you take the account
over, the apps from before are paused: every call to them answers `403 app_paused`, they send no
emails, and the links they had emailed do nothing.

**While its workspace is being closed,** an app is paused too. Its users can still sign out. It works again when an owner
[keeps the workspace](../../../../workspace/content/en/03-close.md#keep-it-after-all).

Otherwise open the app in the console. It lists what to check: its redirect URLs and origins, the pages its
emails link to, its Google client, its sender and its users. Put right what isn't yours, then turn
the app on. Make a new secret key too: the ones from before are revoked. Each of these takes your
passkey.

In your app, treat `app_paused` as "try again later". Once the app is on, its users sign in again:
the sessions from before have ended, since a page of someone else's may hold one, and refreshing
answers `400 invalid_grant` as for any session that is over.

## Rate limits

| What                  | Limit                                                                              |
| --------------------- | ---------------------------------------------------------------------------------- |
| Sign-up               | 20 per hour per IP; 300 per hour per app                                           |
| Sign-in               | 50 per 15 min per IP                                                               |
| Failed sign-ins       | 10 per 15 min per account and IP; 100 per 15 min per account (existing or not)     |
| Password reset emails | 10 per hour per IP; 3 per hour per account, and 1 per hour once it had 10 in a day |
| Emails to one address | 3 per hour, per app and kind of email, and 1 per hour once it had 10 in a day      |
| Emails per app        | 1,000 per day                                                                      |
| Verification emails   | 5 per hour per user                                                                |
| Confirming a link     | 30 per 15 min per IP, or per user when signed in; 5 passwords per link             |
| Opening our link page | 120 per 15 min per IP                                                              |
| Token endpoint        | 300 per 15 min per IP                                                              |
| Social sign-in        | 60 per 15 min per IP                                                               |

From your backend, [forward the user's IP](../01-getting-started/01-quickstart.md#from-your-backend-forward-the-users-ip),
or every user counts as your server. A forwarded IP moves only the per-IP limits: the per-app and
per-address ones hold whatever IP you send. An IPv6 address counts by its /64.

Only failed sign-ins count against an account: the right password gets through until that account
and IP (or the account) has used up its failures, so others' wrong guesses don't lock its owner
out. Past an email limit the email is skipped, not refused: the answer is the same as when it goes
out, so it says nothing about which accounts exist. The same goes for an email that can't be sent:
see [When an email doesn't arrive](../02-guides/04-emails.md#when-an-email-doesnt-arrive).
