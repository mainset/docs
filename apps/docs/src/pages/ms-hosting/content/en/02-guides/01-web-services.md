---
description: What a web service's image needs, what its container gets, and how a deploy swaps it without downtime.
---

# Web services

A web service is your image, run as a container that answers HTTP on one port.

## What the image needs

- **Listen on `PORT`** (3000 unless the environment's settings say otherwise), on all
  interfaces (`0.0.0.0`).
- **A health check**: a path that answers `2xx` once the app can serve, `/healthz` unless the
  settings say otherwise. A new container gets 90 seconds to pass it.
- **Write only to `/tmp`**: the root filesystem is read-only. `/tmp` is 256 MB, in memory, and
  can't hold programs (`noexec`). Keep data in a [database](./05-databases.md) or object storage.
- **Run as a non-root user** (`USER` in the Dockerfile). The container has no Linux
  capabilities and can't gain privileges either way.

## What the container gets

| Variable              | Value                                                                  |
| --------------------- | ---------------------------------------------------------------------- |
| your variables        | the environment's variables, and the secrets of the groups bound to it |
| `PORT`                | the port to listen on                                                  |
| `HOSTING_ENVIRONMENT` | `prod` or `pre-prod`                                                   |
| `HOSTING_RELEASE_ID`  | the release (`rel_…`)                                                  |
| `HOSTING_COMMIT_SHA`  | the commit it was built from                                           |
| `DATABASE_URL`        | with a [database](./05-databases.md) attached                          |

Requests keep their path: a route on `/billing` sends `/billing/invoices` as it is. The visitor's
IP is in `X-Forwarded-For`, set by mainset's proxy; trust one proxy hop (in Express,
`app.set('trust proxy', 'uniquelocal')`).

## Settings

The app → Settings, per environment. They apply from the next deploy. In `prod`, changing them asks
you to [confirm it's you](../03-reference/01-errors.md#confirming-its-you).

| Setting                  | Notes                                                                                                        |
| ------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Deploy what CI publishes | On: a release CI publishes for this environment deploys at once. Default: on for `pre-prod`, off for `prod`. |
| Port, Health check       | As above.                                                                                                    |
| CPUs                     | 0.1 to 4. Default 0.5.                                                                                       |
| Memory (MB)              | 64 to 8192, no swap. Default 512.                                                                            |
| Release command          | Runs before each deploy, e.g. migrations. See below.                                                         |

Limits beyond the settings: 512 processes, and logs rotated at 10 MB × 3.

## A deploy, step by step

1. Pull the image by its digest.
2. Run the release command, if there is one: a one-off container of the new image, with the new
   variables, while the old version still serves. It may take up to 15 minutes; if it fails,
   nothing changes.
3. Start the new container next to the old one.
4. Wait for its health check, through the proxy, as visitors will reach it.
5. Switch the routes to it, gracefully: no request is dropped.
6. Let the old container finish its requests (10 seconds), then stop it.

If a step fails, the new container is removed and the old one keeps serving.

> [!IMPORTANT]
> A rollback deploys an earlier release; it never undoes a migration. Make every migration work
> with the version before it too: add first, and remove only once no running version uses it.

## Variables

The app → Variables, per environment: plain settings your app reads, such as `LOG_LEVEL`. Names are
upper-case letters, digits and underscores; `PORT`, `DATABASE_URL` and names starting with
`HOSTING_` are msHosting's own. Values are up to 32 KiB. Changes apply from the next deploy, and
each deploy records the config it ran with. In `prod`, setting or deleting a variable asks you to
[confirm it's you](../03-reference/01-errors.md#confirming-its-you).

Every member can see variables. Keep API keys, passwords and signing keys in
[msSecrets](/en/docs/ms-secrets/guides/ms-hosting) instead: a secret group bound to the
environment gives the container its secrets as variables too, or as files. A new variable can't be
secret any more (`use_secret_groups`); the secret ones you already have keep working until
mainset's operators move them into msSecrets, as
[Secret variables from before](/en/docs/ms-secrets/guides/ms-hosting#secret-variables-from-before)
explains.

A name is set once per environment: a variable and a bound secret never share one
(`409 variable_conflict`), and an environment holds up to 200 names, its variables and bound
secrets together.
