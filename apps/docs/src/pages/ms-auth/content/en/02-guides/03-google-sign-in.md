---
description: The authorization code flow with PKCE, through msAuth and Google, back to your page with a one-time code.
---

# Sign in with Google

The authorization code flow with PKCE: the browser goes through msAuth and Google, comes back to
your page with a one-time code, and your code trades it for a session.

## Set it up once

1. In the Google Cloud console, create an OAuth client (web application). Add the **callback URL
   the msAuth console shows** for your app
   (`https://api.mainset.io/auth/v1/apps/<app>/oauth/google/callback`) to its authorized redirect
   URIs.
2. In the msAuth console, enter the client's id and secret, enable Google, and add your page's URL
   to the allowed redirect URLs.

## Each sign-in

```js
const base64url = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');

// 1. A random verifier, which stays in this browser, and its S256 challenge, which goes out
const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
const challenge = base64url(
  new Uint8Array(
    await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)),
  ),
);
const state = base64url(crypto.getRandomValues(new Uint8Array(16)));
sessionStorage.setItem('ms_auth_oauth', JSON.stringify({ verifier, state }));

// 2. Off to msAuth (and Google)
location.assign(
  `${MS_AUTH}/apps/${APP_ID}/oauth/google/authorize?` +
    new URLSearchParams({
      redirect_uri: 'https://shop.example/auth/callback', // registered, exactly
      state,
      code_challenge: challenge,
      code_challenge_method: 'S256',
    }),
);
```

Back on `https://shop.example/auth/callback?code=…&state=…`, within 60 seconds:

```js
// 3. The same browser, the same state
const params = new URLSearchParams(location.search);
const saved = JSON.parse(sessionStorage.getItem('ms_auth_oauth'));
if (params.get('state') !== saved.state) throw new Error('state mismatch');
if (params.get('error')) throw new Error(params.get('error'));

// 4. The code for a session, from the browser or your backend
const response = await fetch(`${MS_AUTH}/apps/${APP_ID}/token`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    grant_type: 'authorization_code',
    code: params.get('code'),
    code_verifier: saved.verifier,
    redirect_uri: 'https://shop.example/auth/callback',
  }),
});
// → the session, as from /sign-in with remember_me: 30 days. Look at its `object` first,
//   as there: whatever isn't a `session` is nobody signed in
```

The code works once. Used twice, too old, or with another `code_verifier` or `redirect_uri`, it's
`400 invalid_grant`: start the sign-in again.

## When it fails

The redirect carries `error` instead of `code`, and your `state`:

| `error`              | Means                                                                |
| -------------------- | -------------------------------------------------------------------- |
| `access_denied`      | the user cancelled                                                   |
| `invalid_request`    | the user came back in another browser, or this one blocks our cookie |
| `method_disabled`    | Google sign-in is off for the app                                    |
| `email_not_verified` | Google hasn't verified that address                                  |
| `user_disabled`      | the user is disabled                                                 |
| `provider_error`     | Google failed                                                        |

Some failures have no page to go back to. The browser then shows our answer, in JSON:

| Answer                       | Means                                                                                                    |
| ---------------------------- | -------------------------------------------------------------------------------------------------------- |
| `400 invalid_redirect_uri`   | `redirect_uri` isn't one of the app's allowed redirect URLs, letter for letter                           |
| `400 invalid_code_challenge` | `code_challenge` isn't an S256 one (43 characters of base64url), or `code_challenge_method` isn't `S256` |
| `403 method_disabled`        | Google was off before the sign-in began                                                                  |
| `400 invalid_state`          | the user took more than 10 minutes, or went back and used the same link twice: start again               |

> [!IMPORTANT]
> A Google account whose verified email matches an existing user signs in as that user. If that
> user had never verified their email, its password and sessions are removed first: whoever
> registered the address before its owner can't keep a way in.
