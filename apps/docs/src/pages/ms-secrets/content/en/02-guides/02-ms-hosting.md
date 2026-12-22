---
description: Bind secret groups to msHosting environments, as environment variables or as files in /run/secrets, and deploy to apply a change.
---

# Secrets in msHosting

A secret group **bound** to an msHosting environment puts its secrets into that environment's
containers, every time it deploys.

> [!NOTE]
> Bindings need msHosting, which is internal for now: the console shows them only where msHosting
> is available, and elsewhere a binding answers `409 hosting_not_available`.

## Bind a group

In the group, bind it to an app's environment, and pick how its secrets arrive (below). Binding
and unbinding are an owner's, and ask you to
[confirm with your passkey](./04-passkeys-and-step-up.md).

- **Tiers match.** A prod group binds only to `prod` environments; a non-prod group only to
  `pre-prod`. Anything else is `409 tier_mismatch`.
- **A name is set once per environment.** An environment's plain variables and the secrets of every
  group bound to it share one set of names. Binding a group with a name the environment already
  has, from a variable or from another group, is refused with `409 variable_conflict`, and
  `details.names` lists them. So is adding such a secret to a bound group, or such a variable to
  the environment.
- **At most 200 names per environment**, its variables and bound secrets together
  (`403 variable_limit_reached`).

One group can be bound to many environments, and an environment can have several groups.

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

The release command, such as your migrations, gets the same files.

Files live in the server's memory only, so a server restart empties them. An app with environment
variables just starts again; an app with files is deployed again automatically, with the release
that was live, and is down until that deploy is live: usually about a minute, its release command
included. Choose environment variables where that minute matters more than keeping the value out
of the environment.

## A change needs a deploy

Secrets reach a container when it's deployed, never afterwards: a running container keeps what it
was started with. So binding, unbinding, and changing a bound group's secrets mark the environment
as **needs a deploy** in the console. Deploy it, and the new container gets the current values.

Every deploy, a rollback too, gets the values bound at that moment: rolling back doesn't bring back
an earlier value.

## In the deploy log

msHosting knows the values it injects, and replaces each one with `[redacted]` in the deploy log
and in your release command's output, before they leave the server.

- Values shorter than 8 characters are left as they are: they'd redact ordinary words.
- A value printed transformed (base64, split, hashed) isn't caught. Don't print secrets.

## Secret variables from before

Variables used to have a "secret" switch. New variables can't be secret any more
(`400 use_secret_groups`): put the value in a secret group instead.

Secret variables you already have keep deploying, are never shown, and can still be given a new
value. mainset's operators move them into msSecrets: one group per environment
(`<app>-<environment>`), of its tier and bound to it, with the same values. They arrive **sealed**:
they were never shown before, and aren't now. The environment gets the same names and values, so
nothing changes for your app.
