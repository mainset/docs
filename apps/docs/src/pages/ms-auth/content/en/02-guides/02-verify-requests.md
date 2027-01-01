---
description: Check an access token on your backend, offline with the public keys or online with introspection.
---

# Verify requests

Your backend receives the user's access token (`Authorization: Bearer …`) and checks it in one of
two ways.

## Offline, with the public keys

Fast, with no network call per request. Works with any JWT library; with
[jose](https://github.com/panva/jose):

```js
import { createRemoteJWKSet, jwtVerify } from 'jose';

const JWKS = createRemoteJWKSet(
  new URL('https://api.mainset.io/auth/v1/.well-known/jwks.json'),
);

const { payload } = await jwtVerify(accessToken, JWKS, {
  issuer: 'https://api.mainset.io/auth/v1',
  audience: APP_ID, // tokens of other apps fail here
  algorithms: ['ES256'],
  typ: 'at+jwt',
});
// payload.sub → the user (usr_…), payload.sid → the session (ses_…)
```

Tokens carry ids only (`iss`, `aud`, `sub`, `sid`, `jti`, `iat`, `exp`): no email or other personal
data. When you need more, fetch the user: with `GET /me` and their token, or with
`GET /admin/users/{user_id}` and your secret key ([API](../reference/your-server.md#get-a-user)).

The keys change from time to time, and a new one is in the list 10 minutes before the first token
is signed with it. So don't copy a key into your code: keep the list for some minutes, and fetch it
again when a token's `kid` isn't in it. `createRemoteJWKSet` does both.

## Online, with introspection

Also sees sign-outs and revocations that happened before the token expires, for one call per
check. It needs your secret key:

```js
const result = await fetch(`${MS_AUTH}/apps/${APP_ID}/admin/introspect`, {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    authorization: `Bearer ${process.env.MS_AUTH_SECRET_KEY}`,
  },
  body: JSON.stringify({ token: accessToken }),
}).then((response) => response.json());
// { active: true, sub, sid, iat, exp, user } or { active: false }
```

| Way           | Speed                | Sees a sign-out at once   |
| ------------- | -------------------- | ------------------------- |
| Public keys   | no network call      | no, at the token's expiry |
| Introspection | one call per request | yes                       |
