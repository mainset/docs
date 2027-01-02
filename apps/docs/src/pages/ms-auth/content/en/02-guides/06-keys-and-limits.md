---
description: What an app's secret key can do, when it stops working, what a paused app is, and how often you may ask msAuth.
---

# Keys and limits

## What needs a key

| What you do                                                | You send                                                                                                                                               |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Sign people up and in, refresh, sign out, reset a password | Nothing. From your server, the secret key, to [say whose request it is](../01-getting-started/01-quickstart.md#from-your-backend-forward-the-users-ip) |
| What is about the signed-in user                           | Their access token                                                                                                                                     |
| Everything under `/admin`                                  | The app's secret key                                                                                                                                   |

Secret keys are made in the console: your app → **Secret keys**. Each works for that one app.

## What a secret key can do

- See every user of the app, their email and their security log.
- Lock a user out, let them in again, and end their sessions.
- Delete a user, for good.
- Check an access token.

It can't change the app's settings, make or revoke a key, set a password or sign in as somebody.

**The workspace sees what a key did.** Each user it deletes, locks out, lets in again or signs out
everywhere is in the console under **Members** → **History**, with the key's id. The app's **Secret keys**
tab has the same id beside each key, so you see which one to revoke.

**It can't delete everybody, or lock everybody out.** An app deletes 60 users an hour at most, and locks
out 60, with all its keys together. Above that the answer is `429 too_many_requests`, and nobody more is
touched. It locks the same user out 5 times an hour. Letting users in again has no limit, so you can undo
it at once.

**The owners of the workspace get an email when it was many.** It names the app and the key, and comes
when the app reached the limit of an hour, or a tenth of its users in a day (200 at most, and 5 at
least). It comes again each time the day's number has doubled. If it wasn't your app, revoke the key at
once.

The tenth is of the users who had confirmed their address a week ago: if your app doesn't ask for that, the
email comes at five. Whoever signed up less than a day ago isn't in the day's
number, so a test that makes a user and deletes them sends no email.

## When keys stop working

- **You revoke one** in the console. It stops at once.
- **`403 owner_email_not_verified`:** no owner of the workspace has a confirmed email in the console.
  Open the console, and confirm yours. The key works again at once. You need a confirmed email to
  create an app or a key, so this is about keys from before that rule.
- **`401 invalid_api_key`, for a key that worked before:** someone else had signed up with your
  address, and you took the account over by resetting its password, by setting a new one with the
  confirmation link, or with Google. The keys from before that are revoked, since they may be in
  someone else's hands: create new ones in the console.
- **`403 app_paused`:** see below.

Signing in to your app from a browser takes no secret key, and goes on either way, unless the app is
paused.

## A paused app

If someone else had signed up with your address, they also chose where the apps they set up send
people: with a sign-in's code, or with a link that sets a new password. So when you take the account
over, the apps from before are paused: every call to them answers `403 app_paused`, they send no
emails, and the links they had emailed do nothing.

**While its workspace is being closed,** an app is paused too. Its users can still sign out. It works
again when an owner [keeps the workspace](../../../../workspace/content/en/03-close.md#keep-it-after-all).

Otherwise open the app in the console. It lists what to check: its redirect URLs and origins, the
pages its emails link to, its Google client, its sender and its users. Put right what isn't yours,
then turn the app on. Make a new secret key too: the ones from before are revoked. Each of these
takes your passkey.

In your app, treat `app_paused` as "try again later". Once the app is on, its users sign in again:
the sessions from before have ended, since a page of someone else's may hold one, and refreshing
answers `400 invalid_grant` as for any session that is over.

## Calls from a browser

A page may call msAuth only from one of the app's **allowed origins**. From any other address the
browser doesn't let your page read the answer: `fetch` fails with a network error, and there is no
code to read. So if a call works with `curl` and not on your page, look at the allowed origins first:
`https://www.shop.example` and `https://shop.example` are two.

## How often you may ask

| What                                      | Limit                                                                              |
| ----------------------------------------- | ---------------------------------------------------------------------------------- |
| Sign-up                                   | 20 per hour per IP; 300 per hour per app                                           |
| Sign-in                                   | 50 per 15 min per IP                                                               |
| Failed sign-ins                           | 10 per 15 min per account and IP; 100 per 15 min per account (existing or not)     |
| Sign-in with Google                       | 60 per 15 min per IP                                                               |
| `POST /token`                             | 300 per 15 min per IP                                                              |
| Sign-out                                  | 120 per minute per IP                                                              |
| `GET /settings`                           | 300 per minute per IP                                                              |
| What a signed-in user reads               | 300 per minute per user                                                            |
| Password reset emails                     | 10 per hour per IP; 3 per hour per account, and 1 per hour once it had 10 in a day |
| Verification emails                       | 5 per hour per user                                                                |
| Emails to one address                     | 3 per hour, per app and kind of email, and 1 per hour once it had 10 in a day      |
| Emails per app                            | 1,000 per day                                                                      |
| Confirming a link                         | 30 per 15 min per IP, or per user when signed in; 5 passwords per link             |
| Opening our link page                     | 120 per 15 min per IP                                                              |
| `POST /admin/introspect`                  | 6,000 per minute per key                                                           |
| Everything else with a secret key         | 600 per minute per key                                                             |
| Users deleted                             | 60 per hour per app                                                                |
| Users locked out                          | 60 per hour per app                                                                |
| Locking the same user out                 | 5 per hour per user                                                                |
| Requests with a wrong secret key, or none | 30 per minute per IP                                                               |

Past a limit, the answer is `429 too_many_requests`, with `Retry-After` in seconds.

- **From your backend, [forward the user's IP](../01-getting-started/01-quickstart.md#from-your-backend-forward-the-users-ip),**
  or every user counts as your server. A forwarded IP moves only the per-IP limits: the others hold
  whatever IP you send. An IPv6 address counts by its /64.
- **Only failed sign-ins count against an account:** the right password gets through until that
  account and IP (or the account) has used up its failures, so others' wrong guesses don't lock its
  owner out.
- **Past "Emails to one address" and "Emails per app" the email is skipped, not refused:** the answer is
  the same as when it goes out, so it says nothing about which accounts exist. The same goes for an email
  that can't be sent: see [When an email doesn't arrive](./04-emails.md#when-an-email-doesnt-arrive).
  Past "Password reset emails" and "Verification emails" it's `429`, as everywhere, for an address
  without an account too.

## Is it safe to send it again?

There is no `Idempotency-Key` here. Everything can be sent again after a `5xx` or no answer, except
for these:

- **A refresh:** within 10 seconds, the same token again is `400 invalid_grant` with
  `concurrent_refresh`. Later it
  [ends the session](./01-sessions.md#refresh-the-tokens).
- **A sign-up:** it may have gone through. The same again is then `409 email_taken`, or `202` in an
  app that requires a verified email. Sign them in with the same password.
- **The `code` from Google:** it works once. Start the sign-in again.
- **The link of an email:** it may have worked. The same again is then `400 invalid_link`: let them
  sign in, and send a new link only if they can't.

## Other limits

| What                                   | Limit                                                                                            |
| -------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Size of a request                      | 16 KB                                                                                            |
| Apps in a workspace                    | 20                                                                                               |
| Active secret keys of an app           | 10                                                                                               |
| Allowed origins, allowed redirect URLs | 20 of each                                                                                       |
| An app's name                          | 64 characters                                                                                    |
| A password                             | 256 characters; the least is your setting                                                        |
| `state` of a sign-in with Google       | 512 characters                                                                                   |
| A user's security log                  | 400 days. Once the user is deleted, nobody can read it, and it's gone when the 400 days are over |
