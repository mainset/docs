---
description: Secret groups and their tiers, entered, generated and sealed secrets, versions, checksums and Check a value, and what a reveal shows, emails and records.
---

# Secret groups and secrets

A secret is a value your app or your CI needs, but nobody should read off a screen: an API key, a
signing key, an OAuth client secret. Secrets live in **secret groups**, and a group goes where it's
needed as a whole: [bound to msHosting environments](./02-ms-hosting.md), or
[fetched by GitHub Actions](./03-github-actions.md).

Every change on this page is an owner's, and asks you to
[confirm it's you](./04-passkeys-and-step-up.md) with your passkey.

## Secret groups

**Secret groups** → **New group**:

| Field       | Notes                                                                     |
| ----------- | ------------------------------------------------------------------------- |
| Name        | 1–40 lowercase letters, digits and inner hyphens, unique in the workspace |
| Description | Optional, up to 200 characters                                            |
| Tier        | **Production** (`prod`) or **Non-production** (`non_prod`), for life      |

**The tier** decides which key encrypts the group's values, and where they may go:

- a **prod** group binds only to msHosting environments
  [for visitors](/en/docs/ms-hosting/guides/deploys-and-rollbacks#environments), and its CI access must pin a GitHub
  environment and a branch, on GitHub-hosted runners, never for a pull request;
- a **non-prod** group binds only to the other environments, and its CI access can be
  looser.

Keep production's values in prod groups, and give what you try things on values of its own, in a non-prod
group: `staging`, and CI runs outside the prod rules, never reach a prod group.

One group can serve many apps (e.g. `stripe-prod` bound to the `production` of your API and of your
worker), and an environment can have several groups.

A group can be renamed, and deleted once nothing uses it: unbind it and remove its CI access first
(`409 secret_group_in_use` otherwise).

## Secrets

| Field | Notes                                                                                                                                                               |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Name  | An environment variable name: upper-case letters, digits and underscores, not starting with a digit, up to 128. Not one msHosting sets itself (`PORT`, `HOSTING_…`) |
| Value | Up to 32 KiB (32,768 bytes of UTF-8)                                                                                                                                |

## Two kinds, and sealing

| Kind          | How it's made                                                                           | Can a person see it?                                                      |
| ------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| **Entered**   | You paste it: keys other services gave you                                              | An owner, after confirming with a passkey (see [Reveal](#reveal-a-value)) |
| **Generated** | msSecrets makes 32 random bytes (43 characters, base64url), for what only your apps use | Never. **Rotate** makes a new one                                         |

Generated secrets suit anything only your own apps need, such as a session or webhook signing
secret: nobody has to see them, so nobody can leak them by screenshot or copy-paste. A generated
secret can't be overwritten with a typed value (`409 secret_is_generated`): **Rotate** it instead.

**Seal** an entered secret to make it like a generated one for people: it can never be shown
again. Sealing can't be undone (`400 cannot_unseal`). A sealed secret's value can still be
replaced, and it stays sealed.

Apps and CI runs get every secret of a group they may have, generated and sealed ones too.

## Versions

Every new value, set or generated, is the secret's next **version** (1, 2, …). The console shows
when it was set, and whether by you or by another member. msSecrets keeps the current value only: there
is no earlier value to go back to.

A secret in a group bound to msHosting environments reaches them on their next deploy, a timer with its next run: see
[Secrets in msHosting](./02-ms-hosting.md#a-change-needs-a-deploy).

## You rarely need to see a value

- **The checksum** next to each secret (`3f9a·c21b`) is a keyed checksum of its value: the same
  value has the same checksum in every group of your workspace. Compare production's and staging's at a
  glance. It's keyed with your workspace's own key, so it can't be used to guess a value.
- **Check a value**: paste the key from the other service's dashboard, and msSecrets answers ✓ or ✗
  (it matches, or it doesn't), nothing more. It works for every secret, generated and sealed ones
  too, and compares keyed checksums, never decrypting the stored value.

Check a value is for owners, needs no passkey, and is limited to 30 checks per 15 minutes per
person and 20 per 15 minutes per secret. Each check is in the [audit log](./06-audit-log.md), with
whether it matched.

## Reveal a value

An owner can reveal an **entered**, unsealed secret:

1. The console asks you to confirm it's you with your passkey (or a recovery code).
2. The reveal is written to the [audit log](./06-audit-log.md) before the value leaves msSecrets.
3. The console shows the value for **30 seconds**, then hides it. The answer is never cached by
   the browser or a proxy.

Confirming to see values emails you, and the workspace's other owners, at confirmed addresses:
"ana@acme.com confirmed it's them with a passkey in the workspace "acme" on mainset, to view secret
values". A reveal is never silent: not to a co-owner, and not to someone with a stolen session. The
confirmation lasts 5 minutes, so a few reveals in a row ask once, and email once.

The secret then shows when it was last revealed, and whether by you or by another member. The email
says who.

Reveals are limited to 30 per 15 minutes per person and 200 a day per workspace. A generated or
sealed secret answers `409 secret_not_revealable`.

## When a value leaked

Changing it here isn't enough: a leaked value must be changed **where it was issued** (in Stripe's
dashboard, say). Then set the new value here (**Replace the value**), and deploy what uses it. For a
generated secret, **Rotate** is enough.

**Activity** says when each value was revealed, and which CI runs fetched it.
