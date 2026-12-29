---
description: Bind secret groups to msHosting environments, as environment variables or as files in /run/secrets, and deploy to apply a change.
---

# Secrets in msHosting

A secret group **bound** to an msHosting environment puts its secrets into that environment's
containers, every time it deploys. A [timer](/en/docs/ms-hosting/guides/workers-and-timers) gets them at each run.

> [!NOTE]
> msHosting is in early access. You can bind a group before your workspace can run apps, but an app runs,
> and gets its secrets, only once the workspace has [started for free](/en/docs/ms-hosting/guides/free-apps) or
> [has access](/en/docs/ms-hosting/guides/access-and-limits).

## Bind a group

In the group → **Environments** → **Bind to an environment**, pick an app's environment, and how the
secrets arrive (below). Binding and unbinding are an owner's, and ask you to
[confirm with your passkey](./04-passkeys-and-step-up.md).

- **Tiers match.** A prod group binds only to environments
  [for visitors](/en/docs/ms-hosting/guides/deploys-and-rollbacks#environments), whatever they're called; a
  non-prod group only to those for trying things. Anything else is `409 tier_mismatch`.
- **A name is set once per environment.** An environment's plain variables, the URLs of its
  [databases](/en/docs/ms-hosting/guides/databases) and the secrets of every group bound to it share
  one set of names. Binding a group with a name the environment already has is refused with
  `409 variable_conflict`, and `details.names` lists them. So is adding such a secret to a bound
  group, or such a variable to the environment.
- **At most 200 names per environment**, all of these together (`403 variable_limit_reached`).

One group can be bound to many environments, and an environment can have several groups.

**[Previews of pull requests](/en/docs/ms-hosting/guides/previews)** get the groups of the environment they're copies
of. A group can't be bound to a preview itself.

> [!IMPORTANT]
> If the environment runs on [a server of your own](/en/docs/ms-hosting/guides/own-server), whoever is root there can read
> its secrets, however they arrive.

## Environment variables or files

Each binding says how the secrets arrive:

| Delivery                            | In the container                                                                                       | Who can read the value                                                      |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| **Environment variables** (default) | `NAME=value`                                                                                           | The process and its children, `docker inspect` on the server, crash reports |
| **Files**                           | `/run/secrets/NAME`, read-only, in memory (never written to a disk), and `NAME_FILE=/run/secrets/NAME` | Whoever reads the file inside the container                                 |

Environment variables are what most apps read:

```js
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
```

Files keep the value out of the process's environment, so it isn't passed on to child processes or
printed with the environment in a crash report. Read the file `NAME_FILE` names:

```js
import { readFileSync } from 'node:fs';

const stripeKey = readFileSync(process.env.STRIPE_SECRET_KEY_FILE, 'utf8');
```

The [release command](/en/docs/ms-hosting/guides/web-services#the-release-command), such as your
migrations, gets the same files.

Files live in the server's memory only, so a server restart empties them. An app with environment
variables just starts again; an app with files is deployed again automatically, with the release
that was live, and is down until that deploy is live: usually about a minute, its release command
included. Choose environment variables where that minute matters more than keeping the value out
of the environment.

## A change needs a deploy

Secrets reach a container when it's deployed, never afterwards: a running container keeps what it
was started with. So binding, unbinding, changing how the secrets arrive, and changing a bound group's
secrets mark the environment as **Needs a deploy** in the console. Press **Redeploy** there, and the new
container gets the current values.

**A timer needs no deploy:** each run is a new container, and gets the values bound when it starts.

Every deploy, a rollback too, gets the values bound at that moment: rolling back doesn't bring back
an earlier value.

<a id="in-the-deploy-log"></a>

## In the logs

msHosting knows the values it injects, and replaces each one with `[redacted]` in the deploy log, in
your release command's output, and in [what your app prints](/en/docs/ms-hosting/guides/web-services#what-your-app-prints),
before they leave the server.

- Values shorter than 8 characters are left as they are: they'd redact ordinary words.
- With more than about 300 KB of values in one environment, no output is shown at all.
- A value printed transformed (base64, split, hashed) isn't caught. Don't print secrets.

## Variables aren't secrets

Every member of the workspace can read an environment's plain variables in the console. A variable
can't be made secret (`400 use_secret_groups`): put the value in a group.
