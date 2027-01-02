---
title: Overview
description: msSecrets keeps your workspace's API keys, tokens and passwords encrypted, and hands them to your msHosting apps and GitHub Actions runs. People see a value only after confirming with a passkey.
---

msSecrets keeps your workspace's secrets (API keys, tokens, passwords) in **secret groups**, and
hands them to what may have them:

- an **msHosting app**'s environment, when it deploys, or when a timer runs: as environment variables or as files;
- a **GitHub Actions** run that proves which repository and workflow it is with its OIDC token:
  nothing is stored in GitHub.

People see a secret's name, kind and checksum. Its value, only after confirming with a passkey,
and never a value msSecrets generated.

msSecrets is free for every workspace, within [limits](./02-guides/05-limits-and-usage.md).

| What           | Where                                         |
| -------------- | --------------------------------------------- |
| Console        | `https://my.mainset.io/w/<workspace>/secrets` |
| GitHub Actions | `mainset/gh-actions/secrets@v1`               |

> [!NOTE]
> Today a group reaches msHosting apps (msHosting itself is in
> [early access](/en/docs/ms-hosting/guides/access-and-limits)) and GitHub Actions.
> Access tokens for other servers, and a CLI, aren't available yet.

## Three kinds of secrets

| Kind          | What it is                                                      | Can a person see it?                                                               |
| ------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **Generated** | A random value msSecrets makes, for what only your apps use     | Never. **Rotate** it to get a new one                                              |
| **Entered**   | A value you paste: keys other services gave you (Stripe, OAuth) | An owner, after confirming with a passkey: for 30 seconds, audited, owners emailed |
| **Sealed**    | An entered secret you sealed: one way                           | Never again. Its value can still be replaced, and stays sealed                     |

Every secret, whatever its kind, has a **checksum** (`3f9a·c21b`): the same value has the same
checksum across your workspace's groups, so you can tell whether production and staging use the same key
without seeing either. And **Check a value** answers whether a value you paste is the one stored:
✓ or ✗, nothing more.

Apps and CI runs get every value of a group they may have, generated and sealed ones too: sealing
is about people. See [Secret groups and secrets](./02-guides/01-groups-and-secrets.md).

## Tiers

A group is **prod** or **non-prod** (**Production** and **Non-production** in the console), for life.
Each tier's values are encrypted with a key of its own, and the tier decides where the group may go:

- a prod group binds only to msHosting environments
  [for visitors](/en/docs/ms-hosting/guides/deploys-and-rollbacks#environments), a non-prod group only to the
  others;
- a prod group reaches CI only through grants that pin a GitHub environment and a branch, on
  GitHub-hosted runners, never for a pull request.

## How your secrets are kept

- **Keys outside the database.** Values are encrypted by a separate key service (OpenBao) on a
  server of its own, with a key per workspace and tier that never leaves it. A copy of the
  database, or of its backups, decrypts nothing. Each value is bound to its group and name, so it
  decrypts nowhere else.
- **A passkey for every reveal and every change.** Seeing a value, and any change (a secret, a
  group, where it goes), asks you to confirm it's you with your passkey, even in a signed-in
  session. A stolen password or session cookie isn't enough. See
  [Passkeys and step-up](./02-guides/04-passkeys-and-step-up.md).
- **Reveals are loud.** Confirming to see values emails you and the workspace's other owners, and
  the console shows when each value was last revealed, and whether that was you.
- **An audit log.** Every change, reveal, check and CI fetch, allowed or refused, is in your
  workspace's audit log, which can't be edited and shows if it was tampered with. Never a value.
  In the console it's **Activity**. See [Audit log](./02-guides/06-audit-log.md).
- **Fail closed.** When the key service can't be reached, reveals, changes, checks and CI fetches
  answer `503 secrets_unavailable`, new deploys don't go ahead, and nothing changes. Running apps
  keep running.

> [!IMPORTANT]
> Once a value is inside a container or a CI job, any code there can read it. msSecrets decides
> which code gets it; nothing can take it back afterwards. If you suspect a leak, change the value
> where it was issued, then set the new one here.

## Concepts

| Thing        | Looks like   | Notes                                                                                         |
| ------------ | ------------ | --------------------------------------------------------------------------------------------- |
| Secret group | `sgr_…`      | A named set of secrets of one tier, `prod` or `non_prod`, e.g. `stripe-prod`.                 |
| Secret       | `STRIPE_KEY` | Named like an environment variable. Entered or generated; an entered one can be sealed.       |
| Binding      | —            | A group bound to an msHosting environment: its secrets go into that environment's deploys.    |
| CI access    | `sca_…`      | Lets GitHub Actions runs of one repository (and environment, branch, workflow) fetch a group. |
| Step-up      | —            | "Confirm it's you" with a passkey, right before something sensitive. Lasts 5 minutes.         |

## Roles

| Can                                                                               | Owner | Member |
| --------------------------------------------------------------------------------- | :---: | :----: |
| See groups: secrets' names, kinds and checksums, bindings, CI access              |   ✓   |   ✓    |
| See usage and the audit log                                                       |   ✓   |   ✓    |
| Check a value                                                                     |   ✓   |        |
| Reveal a value (with a passkey)                                                   |   ✓   |        |
| Create, change, delete groups and secrets; bind; grant CI access (with a passkey) |   ✓   |        |

A member who tries an owner's action gets `403 permission_denied`, never a passkey prompt.

A script or an AI agent can read which secrets there are, where each is used and who changed it, with
[an access token](../../../workspace/content/en/03-access-tokens.md): [the API](./reference/api.md). Never a value, and it
changes nothing.

## Where to start

1. [Quickstart](./01-getting-started/01-quickstart.md): a passkey, a group, a secret, and an app
   or a workflow that uses it.
2. [Secrets in msHosting](./02-guides/02-ms-hosting.md): bindings, environment variables or files,
   and deploys.
3. [GitHub Actions](./02-guides/03-github-actions.md): the access policy, and the workflow.

Everything else: [secret groups and secrets](./02-guides/01-groups-and-secrets.md),
[passkeys and step-up](./02-guides/04-passkeys-and-step-up.md),
[limits and usage](./02-guides/05-limits-and-usage.md), the [audit log](./02-guides/06-audit-log.md),
[the GitHub Action](./02-guides/08-the-github-action.md), its inputs and outputs, and
[what a refusal means](./02-guides/09-when-something-is-refused.md).
