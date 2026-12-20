---
description: Keep API keys and other secrets in secret groups, bind them to environments, and see or check a value safely.
---

# Secrets

A secret is a value your app reads from its environment but nobody should read off a screen: an
API key, a signing key, an OAuth client secret. Secrets live in **secret groups**; a group is
**bound** to environments, and every environment it's bound to gets its secrets as environment
variables on its next deploy.

```js
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
```

## Secret groups

Hosting → Secrets → new group. A group belongs to the workspace and has a **tier**:

- **prod**: can be bound only to `prod` environments;
- **non-prod**: can be bound only to the others (`pre-prod`).

The tier never changes, and the two are encrypted with different keys. Give production and
pre-production their own values, in two groups: a release built from any branch can reach
pre-prod, so pre-prod must never hold a production key.

One group can serve many apps (e.g. `payments` bound to the `prod` of your API and of your
worker), and an environment can have several groups. A name must be unique in each environment:
binding a group whose secret clashes with another group's or with a plain variable is refused
(`variable_conflict`, with the names), and so is adding a clashing secret to a bound group.

Changes reach an environment on its **next deploy**.

## Two kinds of secrets

| Kind          | How it's made                                                       | Can you see it?                            |
| ------------- | ------------------------------------------------------------------- | ------------------------------------------ |
| **Entered**   | you paste it: keys other services gave you                          | yes, after confirming it's you (see below) |
| **Generated** | **Generate** makes a random 32-byte value (base64url) your app uses | never: **Generate** again to rotate it     |

Generated secrets suit anything only your own apps need, such as a session or webhook signing
secret: nobody has to see them, so nobody can leak them by screenshot or copy-paste.

**Seal** an entered secret to make it like a generated one: it can never be shown again, only
replaced. Sealing can't be undone.

## See a value

Owners can show an entered, unsealed secret. mainset asks you to confirm it's you with your
passkey (Touch ID, Windows Hello, your phone…), then shows the value for 30 seconds. Every view
is in Activity, and each confirmation is emailed to you.

Most of the time you don't need to see a value at all:

- **The checksum** next to each secret (`3f9a·c21b`) is the same for the same value across the
  workspace's groups: compare prod's and pre-prod's at a glance. It's a keyed checksum, so it
  can't be used to guess a value.
- **Check a value**: paste the key from the other service's dashboard; mainset answers whether it
  matches, without showing anything.

## Confirming it's you

Showing a value, binding or unbinding a group, deleting a group and changing which CI may publish
releases ask you to confirm with your passkey (or a recovery code). The confirmation lasts 5
minutes, for this browser tab only.

Add a passkey first: account menu → **Security**. A passkey is a key your device keeps (Touch ID,
Windows Hello, Android or Samsung Pass, a security key) and unlocks with your fingerprint, face or
device PIN. mainset never gets the key or your fingerprint, only a signature. It works only on
`my.mainset.io`, so a look-alike site can't phish it.

- With your first passkey you get **10 recovery codes**. Each works once, in place of a passkey:
  keep them offline (printed, or in your password manager).
- Add a second passkey on another device, so losing one device doesn't lock you out.
- Once you have a passkey, signing in to mainset asks for it too, after your password or Google.
- Adding or removing a passkey, new recovery codes and every use of one are emailed to you.

## How secrets are kept

- Every value is encrypted before it's stored, with keys held by a separate key service
  (OpenBao) on its own server: the database alone can't decrypt anything, and every decryption is
  logged there.
- Values exist in plain text only in the deploy that starts your container, and in your
  container's environment. The deploy log masks every value of 8 characters or more, in what your
  release command and a failing container print too.
- Activity records every change, view and check: who, when, from where — never a value.

## Migrating from secret variables

Variables used to have a "secret" switch. New variables can't be secret any more
(`use_secret_groups`). Secret variables you already have keep working: mainset's operators move
them into one group per environment, bound to it, with the same values. They arrive **sealed**:
they were never shown before, and aren't now. Running containers aren't touched, and the next
deploy reads the values from the group.
