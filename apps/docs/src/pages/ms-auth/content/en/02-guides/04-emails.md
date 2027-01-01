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

| Problem                                         | What to do                                                                                 |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Not allowed                                     | The person is neither a member nor a confirmed address: send from your own address         |
| `domain_not_verified`                           | The address's domain isn't verified in msEmail for this workspace                          |
| `product_not_available`                         | This workspace doesn't have msEmail yet                                                    |
| `sending_paused`                                | msEmail paused the workspace: Email → Settings says why                                    |
| `sending_rate_exceeded`, `daily_quota_exceeded` | Over the workspace's limits in msEmail                                                     |
| `unsafe_link`                                   | Your page's address is on a list of malicious sites                                        |
| `sender_removed`                                | The app's address was cleared before the email went                                        |
| `app_paused`                                    | It was written before you had checked a [paused app](./06-keys-and-limits.md#a-paused-app) |
| `expired`                                       | The link in it ran out before the email could go                                           |
| `delivery_failed`                               | Something on our side. If it keeps happening, write to mainset                             |

What you can fix is tried again: over a limit, until the link in the email runs out; for the rest,
for about 7 hours, and never after the link ran out. msAuth never falls back to the shared address.

## Verify an email

The link proves whose inbox it is, not who signed up: anyone can sign up with someone else's
address. If the link alone were enough, the address's owner would confirm a stranger's account with
one click. So your page sends the token **with one of these**:

| Send                                   | When                                                                                                                   |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| The user's access token, as a `Bearer` | They're signed in to that account in this browser: one click, nothing to type                                          |
| `password`                             | They aren't: they type the account's password                                                                          |
| `new_password`                         | They don't know it: they forgot it, or someone else signed up with their address. It ends every session of the account |

Try without a password first. If one is needed, the answer is `403 password_required`, and the link
still works:

```js
// https://shop.example/verify?token=…
const confirm = (proof = {}) =>
  fetch(`${MS_AUTH}/apps/${APP_ID}/email-verification/confirm`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      // Only when someone is signed in
      ...(accessToken && { authorization: `Bearer ${accessToken}` }),
    },
    body: JSON.stringify({ token, ...proof }),
  });

const response = await confirm(); // 200, and the user: done
if (response.status === 403) {
  const { error } = await response.json();
  if (error.code === 'password_required') {
    // Show a form: the password for error.details.email, and next to it
    // "I don't know the password", which asks for a new one. Then:
    await confirm({ password });
    // or
    await confirm({ new_password: newPassword });
  }
}
```

| Answer                    | What to do                                                                                           |
| ------------------------- | ---------------------------------------------------------------------------------------------------- |
| `401 invalid_credentials` | A wrong password. The link isn't used up: ask again                                                  |
| `403 too_many_attempts`   | Five wrong passwords: this link takes only a `new_password` now                                      |
| `400 weak_password`       | The new password is too short or too long (`details.min_length`, `max_length`). The link still works |
| `401 invalid_token`       | The access token has expired: [refresh it](./01-sessions.md), then try again                         |
| `400 invalid_link`        | The link was used, replaced or has expired: send a new one                                           |

A signed-in user gets a new link with `POST /email-verification` (with their access token): `202` and
`"status": "requested"`, or `200` and `"status": "already_verified"` when there is nothing to do.

## Reset a password

```js
// Ask for the link: 202, whether or not the account exists. 429 if they ask too often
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
// 200 { object: "password_reset", status: "password_updated" }: they sign in with it next
```

`400 invalid_link` means that the link was used, replaced or has expired: ask for a new one. After
`400 weak_password` the link still works. To know before you show the form, post the token alone to
`/password-reset/check`: `200`, or the same `400 invalid_link`. It doesn't use the link up.

## How the links behave

- Verification links last 24 hours, reset links 30 minutes. Each works once, and only the newest
  one of its kind works.
- A reset ends every session of the user, and marks the email verified. So does a `new_password`
  sent with a verification link, which is only for an account that was never verified: on a verified
  one it's `400 invalid_link`.
- With verification required, signing up with an email that's already taken answers exactly like
  a new sign-up (`202`); the owner gets a "you already have an account" email instead. Sign-in
  answers `403 email_not_verified` until the email is confirmed.
