---
description: Email verification and password reset, sent from your own address. Who the emails reach without one, and why one didn't arrive.
---

# Emails

msAuth sends the emails; their links lead to **your** pages (set in the console), with
`token=…` added to the query. Your page posts the token back. Until a page is set, the emails that
need it aren't sent.

> [!IMPORTANT]
> To email the people who sign up, give your app an address of its own first. Without one, only
> your workspace's members and the addresses you confirmed get any.

## Send from your own address

1. Verify your domain in msEmail: [Domains and DNS](/en/docs/ms-email/guides/domains).
2. Take the workspace out of msEmail's sandbox:
   [ask for production access](/en/docs/ms-email/guides/sending-levels#leaving-the-sandbox). It's
   free.
3. In the console: your app → **Email** → **Send from**. Pick the domain and the name before the
   `@`, such as `no-reply`. Only verified domains are listed.

The emails are then from `Acme <no-reply@acme.com>`, where `Acme` is your app's name, and their
links go straight to your page. They are your workspace's emails in every way: in msEmail's log,
within its limits, counted in its usage, and stopped when its sending is paused.

| Without your own address                                                                                                                  | With it                                                 |
| ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| From `Acme via mainset`, on a domain every app shares                                                                                     | From `Acme`, on your domain                             |
| Reaches your workspace's members, and its [sandbox recipients](/en/docs/ms-email/guides/sending-levels#sandbox-recipients) once confirmed | Reaches everyone, within your workspace's sending level |
| The link opens a page of ours first, which names your site and asks to continue                                                           | The link opens your page                                |
| Ends with a line saying mainset sent it for an app                                                                                        | Nothing of ours in it                                   |

The shared address is enough to build with, not to launch with. Anyone can create an app, so if it
could reach strangers, one spammer would spoil it for every app.

An app that signs people in with Google only, and sends no emails, needs none of this.

### When an email doesn't arrive

A sign-up or a password reset answers the same whether or not its email could go: the answer never
says who has an account. So look in the console: your app → **Email** shows the last 7 days, and
the last problem:

| Problem                                         | What to do                                                                         |
| ----------------------------------------------- | ---------------------------------------------------------------------------------- |
| Not allowed                                     | The person is neither a member nor a confirmed address: send from your own address |
| `domain_not_verified`                           | The address's domain isn't verified in msEmail for this workspace                  |
| `product_not_available`                         | This workspace doesn't have msEmail yet                                            |
| `sending_paused`                                | msEmail paused the workspace: Email → Settings says why                            |
| `sending_rate_exceeded`, `daily_quota_exceeded` | Over the workspace's limits in msEmail                                             |
| `unsafe_link`                                   | Your page's address is on a list of malicious sites                                |
| `sender_removed`                                | The app's address was cleared before the email went                                |
| `expired`                                       | The link in it ran out before the email could go                                   |
| `delivery_failed`                               | Something on our side. If it keeps happening, write to mainset                     |

What you can fix is tried again until the link in the email runs out. msAuth never falls back to the
shared address.

## Verify an email

```js
// https://shop.example/verify?token=…
await fetch(`${MS_AUTH}/apps/${APP_ID}/email-verification/confirm`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ token }),
});
// 200 { user }
```

A signed-in user gets a new link with `POST /email-verification` (with their access token).

## Reset a password

```js
// Ask for the link: always 202, whether or not the account exists
await fetch(`${MS_AUTH}/apps/${APP_ID}/password-reset`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email }),
});

// https://shop.example/reset?token=…, once the user typed the new password
await fetch(`${MS_AUTH}/apps/${APP_ID}/password-reset/confirm`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ token, password: newPassword }),
});
// 200 { status: "password_updated" }
```

## How the links behave

- Verification links last 24 hours, reset links 30 minutes. Each works once, and only the newest
  one of its kind works.
- A reset ends every session of the user, and marks the email verified.
- With verification required, signing up with an email that's already taken answers exactly like
  a new sign-up (`202`); the owner gets a "you already have an account" email instead. Sign-in
  answers `403 email_not_verified` until the email is confirmed.
