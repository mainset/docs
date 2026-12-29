---
description: Add a passkey, create a secret group, add a secret, then bind it to an msHosting environment and deploy, or fetch it in GitHub Actions.
---

# Quickstart

Everything here is an owner's: members see groups, but don't change them.

## 1. Add a passkey

Every change in msSecrets asks you to confirm it's you with a passkey, so add one first: account
menu → **Security**. A passkey is a key your device keeps (Touch ID, Windows Hello, your phone, a
security key), unlocked by your fingerprint, face or device PIN.

- Adding your first passkey needs a recent sign-in, in the last 15 minutes. If the console says so,
  sign out and in again.
- With it you get **10 recovery codes**, shown once. Each works once, in place of a passkey: keep
  them offline (printed, or in your password manager).
- Add a second passkey on another device, so losing one doesn't lock you out.

From now on, signing in to mainset asks for your passkey too. See
[Passkeys and step-up](../02-guides/04-passkeys-and-step-up.md).

## 2. Create a group

In the console (your workspace → msSecrets), choose **New group**:

- **Name**: 1–40 lowercase letters, digits and inner hyphens, unique in the workspace:
  `stripe-prod`.
- **Tier**: **Production** for production's values, **Non-production** for everything else. It never
  changes: a production group (**prod** in these docs) goes only to environments for visitors.

The console asks you to confirm with your passkey. The confirmation lasts 5 minutes: changes you
make within them don't ask again.

## 3. Add a secret

In the group, choose **Add a secret**:

- **Name**: an environment variable name, upper-case letters, digits and underscores:
  `STRIPE_SECRET_KEY`. That's the name your app reads.
- **Value**: paste the key from the other service's dashboard (up to 32 KiB). Or, for a value only
  your own apps use, such as a session signing secret, choose **Generate a random one**: nobody ever
  sees it.

The secret shows its name, kind and a checksum (`3f9a·c21b`), never its value.

Then use it in an msHosting app (4a), in GitHub Actions (4b), or both.

## 4a. Bind it to an msHosting environment

> [!NOTE]
> This takes an app in msHosting. Its [quickstart](/en/docs/ms-hosting/getting-started/quickstart) makes
> one.

In the group → **Environments**, choose **Bind to an environment**: a prod group to one for
visitors, such as `production`, a non-prod group to any other, such as `staging`. Keep the default delivery, **environment variables**.

Your app reads the secret like any other variable:

```js
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
```

A running container keeps the environment it started with, so msHosting now says **Needs a deploy**:
the app → Deploys → **Redeploy** (for `production`, your passkey again). The new container gets the group's
secrets. If nothing runs there yet, the first deploy brings them. See
[Secrets in msHosting](../02-guides/02-ms-hosting.md).

## 4b. Fetch it in GitHub Actions

In the group → **CI access**, choose **Grant CI access**. It takes a confirmed email of yours. The
console asks for your repository, and its numeric ids:

```bash
gh api repos/acme/web --jq '.id, .owner.id'
```

For a prod group, also name the GitHub environment (`production`) and the branch
(`refs/heads/main`) the run must come from.

Then, in the workflow, run the action with the group's id (`sgr_…`, in the console):

```yaml
permissions:
  id-token: write # the OIDC token msSecrets checks
  contents: read

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - uses: mainset/gh-actions/secrets@v1
        with:
          group: sgr_0123456789abcdef
      - run: ./deploy.sh # STRIPE_SECRET_KEY is in its environment
```

The action masks every value in the log, and the steps after it get the group's secrets as
environment variables. No token or key is stored in GitHub. See
[GitHub Actions](../02-guides/03-github-actions.md).

Next: [the three kinds of secrets, checksums and reveals](../02-guides/01-groups-and-secrets.md),
and [what's in the audit log](../02-guides/06-audit-log.md).
