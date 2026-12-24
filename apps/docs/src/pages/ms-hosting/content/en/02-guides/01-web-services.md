---
description: What a web service has to do on msHosting, what its container gets, its health check, files, variables and settings, and how a deploy replaces it.
---

# Web services

A web service is a program in a container that answers HTTP on one port. A Node.js app gets its container
from its `package.json`; any other from your `Dockerfile`:
[how it's built](./03-releases-from-ci.md#how-the-app-is-built).

## What it has to do

- **Listen on `PORT`,** on all interfaces (`0.0.0.0`). It's 3000, unless you change it in the settings.
- **Answer its [health check](#the-health-check)** within 90 seconds of starting.
- **Run on `linux/arm64`:** that's what msHosting's servers are. The deploy action builds for it.
- **Write to `/tmp` only.** [Files](#files) says what else can't be written to.
- **Stop when it gets `SIGTERM`.** It then has 30 seconds to finish after a deploy, and 10 when you stop
  the app. After that it's ended.
- **Bear a second copy of itself for a moment.** During a deploy the old version and the new one run side by
  side, with the same variables and the same database.
- **Do without special rights.** The container has no Linux capabilities, and can't get any. A program that
  changes its user or a file's owner when it starts won't work.

> [!NOTE]
> Without a `Dockerfile`, your app is started with `npm start`, and npm runs the script in a shell. The
> shell doesn't pass `SIGTERM` on: with `"start": "node server.js"`, the app never gets it, and is ended at
> once. If yours has something to finish, write `"start": "exec node server.js"`. (Windows' own shell has no
> `exec`, so there `npm start` no longer works on your computer.)

## The health check

msHosting asks a new container for one path before it sends visitors there. Any `2xx` or `3xx` answer is
good, and a redirect isn't followed. The path is `/healthz`, unless you set another in the app → Settings →
**Health check**.

- It has 90 seconds from its start. Each question waits 5 seconds for an answer.
- **It has to answer without a sign-in,** and whatever the `Host` header says: the check doesn't use your
  app's address. A framework with a list of allowed hosts may refuse it.
- It's asked at a deploy only, never after. An app that ends later is started again.
- A `HEALTHCHECK` in your `Dockerfile` is ignored.

A good health check answers once the app can serve, so also once it reached its database. Don't let it do
more work than that.

## Files

Nothing an app writes is kept.

- **The disk is read-only.** A program that writes beside its code fails with `EROFS` or
  `read-only file system`.
- **`/tmp` can be written to.** It has room for 256 MB, is in memory, and counts towards the app's memory.
  It can't hold programs to run, and it's empty after every start.
- **A folder the image declares with `VOLUME`** works like `/tmp`: 256 MB in memory, empty at every start. An
  image can have up to 16 of them.

Keep data in a [database](./05-databases.md), and files with an object storage service.

## What the container gets

| Variable              | Value                                                                                           |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| Your own              | The environment's [variables](#variables)                                                       |
| Your secrets          | Those of the [msSecrets](/en/docs/ms-secrets/guides/ms-hosting) groups bound to the environment |
| Your databases        | The URL of each [attached database](./05-databases.md), such as `DATABASE_URL`                  |
| `PORT`                | The port to listen on                                                                           |
| `HOSTING_ENVIRONMENT` | `prod` or `pre-prod`                                                                            |
| `HOSTING_RELEASE_ID`  | The release (`rel_…`)                                                                           |
| `HOSTING_COMMIT_SHA`  | The commit it was built from                                                                    |

Memory and CPU are those of its [size](./07-sizes-and-usage.md#sizes). There's no swap: an app that needs
more memory than it has is ended, and started again. It can have about 250 processes at once.

## Variables

The app → **Variables**, for each environment: plain settings your app reads, such as `LOG_LEVEL`.

- **Names** are upper-case letters, digits and underscores, and don't begin with a digit. `PORT` and names
  that begin with `HOSTING_` are msHosting's own.
- **Values** have up to 32,768 characters.
- **A name is there once per environment,** whether it's a variable, a secret or a database's. The second one
  is refused (`variable_conflict`). An environment can have 200 names in all.
- **A change reaches the app with its next deploy.** Until then the console says **Needs a deploy**:
  press **Redeploy**.

> [!WARNING]
> Every member of the workspace can read variables. Passwords, keys and tokens belong in
> [msSecrets](/en/docs/ms-secrets/guides/ms-hosting), which gives them to the app in the same way.

## Settings

The app → **Settings**, for each environment. They apply from the next deploy.

| Setting                  | Notes                                                                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Deploy what CI publishes | On: what a push publishes for this environment is deployed at once. Off: you deploy it. At first on for `pre-prod`, off for `prod` |
| Port                     | What the app gets as `PORT`. At first 3000                                                                                         |
| Health check             | [Its path](#the-health-check). At first `/healthz`                                                                                 |
| Size                     | [Memory and CPU](./07-sizes-and-usage.md#sizes). At first S                                                                        |
| Release command          | [What runs before a new version starts](#the-release-command), such as database migrations. At first none                          |

Only an owner can change them. For `prod`, the console asks you to
[confirm it's you](../03-reference/01-errors.md#confirming-its-you).

## A deploy, step by step

1. The server gets the new version's image.
2. It runs the release command, if you have one. The old version goes on serving.
3. The new version starts beside the old one, and has to pass its health check.
4. New requests go to the new version.
5. The old one has 10 seconds to finish the requests it has. Then it gets `SIGTERM`, and up to 30 seconds to
   stop.

If anything fails before step 4, the new version is removed, and the old one goes on serving. The deploy's
log then has the last 50 lines the app printed.

> [!IMPORTANT]
> A request that takes longer than that is cut, and so is a WebSocket. A WebSocket is cut at other customers'
> deploys too: see [Long connections](./06-network.md#long-connections).

## The release command

A command that runs in the new version, before it starts, with the environment's new variables: usually the
database's migrations. In **Settings** → **Release command**, write one argument on each line:

```
npm
run
migrate
```

- It has 15 minutes. If it fails or takes longer, nothing changes, and the old version goes on serving.
- What it prints is in the deploy's log.
- It runs again at every deploy, also when you roll back or change the size. So it must do nothing when
  there's nothing to do.
- **A migration must suit the version before it too:** that one still runs while the command does its work, and
  you may want to go back to it. Add first, and remove only once no version uses it any more.
