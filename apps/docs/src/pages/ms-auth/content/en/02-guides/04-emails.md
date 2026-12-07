---
description: Email verification and password reset. msAuth sends the emails, their links open your pages.
---

# Emails

msAuth sends the emails; their links point to **your** pages (set in the console), with
`token=…` added to the query. Your page posts the token back.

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
