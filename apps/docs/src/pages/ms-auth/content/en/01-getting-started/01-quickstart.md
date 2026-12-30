---
description: Create an msAuth app in the console, then sign a user up and in with two HTTP calls.
---

# Quickstart

## 1. Create an app

Confirm your own email first, with the link we send when you sign up to the console: until then you
can't create an app or a key.

In the console (your workspace → msAuth), create an app and copy its secret key. Then, as needed:

- **Allowed origins**: the web origins whose browsers may call the API directly
  (`https://shop.example`). Not needed when only your backend calls msAuth.
- **Email verification and password reset pages**: your pages the emails link to (see
  [Emails](../02-guides/04-emails.md)). No page, no email.
- **Your own address** the emails come from, before real users sign up: without it, they reach only
  your workspace's members (see
  [Send from your own address](../02-guides/04-emails.md#send-from-your-own-address)).
- **Allowed redirect URLs**: where social sign-in may return to, matched exactly (see
  [Sign in with Google](../02-guides/03-google-sign-in.md)).
- **Sign-in methods**: email + password and Google. For a password, its minimum length (10
  characters by default, from 8 to 128; 256 at most), and whether the email must be verified first.

URLs must be `https`, except on `localhost`. An app's name can't pass for a well-known brand's: it's
who its emails are from.

To change any of these, make another secret key, delete a user or delete the app, you confirm it's you
with [your passkey](/en/docs/ms-secrets/guides/passkeys-and-step-up). The workspace's owners see who
changed what in **Members**, under **History**.

## 2. Sign a user up

```js
const MS_AUTH = 'https://api.mainset.io/auth/v1';
const APP_ID = 'app_…';

const response = await fetch(`${MS_AUTH}/apps/${APP_ID}/sign-up`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email, password, remember_me: true }),
});
```

It answers `201 { user, session }`, or `202 { "status": "verification_required" }`, without a
session, when the app requires a verified email. With `remember_me` the session lasts 30 days;
without it, 1 day.

## 3. Sign them in

```js
const response = await fetch(`${MS_AUTH}/apps/${APP_ID}/sign-in`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email, password, remember_me: true }),
});

if (!response.ok) {
  const { error } = await response.json(); // error.code === 'invalid_credentials'
}

const { user, session } = await response.json();
// session.access_token, session.refresh_token,
// session.access_token_expires_at, session.expires_at
```

> [!TIP]
> Branch on `error.code`, never on `error.message`: the message is for people and may change.
> Every code is listed in [Errors](../03-reference/01-errors.md).

## Where the tokens live

Best: your backend makes these calls and keeps the refresh token in an `httpOnly`, `Secure`,
`SameSite` cookie of your own domain, so page scripts never see it. A browser-only app can call
msAuth directly from an allowed origin; it then holds the tokens itself, so keep the refresh token
out of `localStorage` where possible.

## From your backend, forward the user's IP

Rate limits count per client IP: without this, all your users share your server's. msAuth trusts
the header only together with your secret key:

```js
headers: {
  'content-type': 'application/json',
  authorization: `Bearer ${process.env.MS_AUTH_SECRET_KEY}`,
  'x-ms-client-ip': clientIp, // as your own proxy setup determines it
},
```

Next: [keep the session going](../02-guides/01-sessions.md).
