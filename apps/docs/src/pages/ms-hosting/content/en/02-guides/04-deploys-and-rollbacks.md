---
description: Prod and pre-prod, deploying a release, promoting it, rolling back, stopping and starting, and what to do when a deploy fails or waits.
---

# Deploys and rollbacks

## Two environments

`prod` and `pre-prod` are two copies of the app. Each has its own address, settings, variables, secrets and
databases, and runs its own version. A release belongs to the app, so both can run it.

`prod` is for your visitors, so what changes it asks for your passkey:
[Confirming it's you](../03-reference/01-errors.md#confirming-its-you). `pre-prod` is for trying things, and
asks for nothing.

> [!NOTE]
> `pre-prod` isn't private. Whoever has its address can open it.

## Deploying

A deploy puts one release into one environment, with the variables and settings of that moment.

| What you want                          | How                                                                                                   |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Deploy what you push                   | [The workflow](./03-releases-from-ci.md) does it                                                      |
| Take what runs in `pre-prod` to `prod` | **Prod** → **Deploys** → **Promote from Pre-prod**. It's the same image, with the variables of `prod` |
| Deploy any version                     | **Deploys** → **Deploy a release**, or **Releases** → **Deploy to …**                                 |
| Go back to an earlier version          | The same: pick the earlier release. See [Rolling back](#rolling-back)                                 |
| Apply a changed variable or setting    | **Deploys** → **Redeploy**, which the console offers when it's needed                                 |

Owners and members can do all of it. Each deploy has a page with its log, live.

One deploy runs in an environment at a time. If several wait, only the newest runs, and the others are
**Superseded**.

What happens in a deploy: [step by step](./01-web-services.md#a-deploy-step-by-step).

## Rolling back

Pick an earlier release in **Deploys** → **Deploy a release**. Nothing is built again: the very same image
starts beside what's live and takes over once it answers.

- **It runs with today's variables, secrets and settings,** not with those it had then.
- **It doesn't undo database migrations.** See [The release command](./01-web-services.md#the-release-command).
- **Its image has to be there still.** The last 10 versions each environment ran are kept, as far as
  [your storage](./03-releases-from-ci.md#images) goes. An older one is marked **Image deleted**. To go back to
  it, run the workflow for its commit again on GitHub: that makes a new release.

## Stopping and starting

**Stop** takes an environment offline: its address answers 404, and it uses no memory and no traffic.
Settings, variables and releases stay. **Start** deploys the version that ran last again, with today's
settings.

While it's stopped nothing is deployed to it, and a release from CI only waits in **Releases**.

mainset can stop an app too, when the month's
[credit or traffic is used up](./08-access-and-limits.md#when-its-used-up), or for
[what it does](./09-what-isnt-allowed.md#what-happens-then). The console says which of them it was.

## When a deploy fails

What was live goes on serving, and nothing has changed. The deploy's page says why:

| It says                                                                                              | It means                                                                                                        |
| ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `The new version wasn’t healthy within 90s: nothing answered on port 3000`                           | The app started, and doesn't listen where it should: on the port in `PORT`, on `0.0.0.0`                        |
| `The new version wasn’t healthy within 90s: /healthz answered 503`                                   | The app answered its [health check](./01-web-services.md#the-health-check), and not with what counts as healthy |
| `The new container stopped before it was healthy`                                                    | The app ended by itself, usually with an error                                                                  |
| `The release command failed (exit code 1)`                                                           | Your [release command](./01-web-services.md#the-release-command) ended with an error                            |
| `The image’s own settings … at most 32 KB here`                                                      | The labels' names, `ENV`, `EXPOSE` and `CMD` of your image are too long together. Put long values in a file     |
| `The image is too big: this server takes 2048 MB at most, unpacked`                                  | Start from a slim base, and leave the build tools out with a second stage                                       |
| `This has too many files: 200,000 at most`                                                           | The image has more, usually in `node_modules`. Leave the development dependencies out                           |
| `The environment was stopped before this deploy started`, or `… was live`, or `… during this deploy` | Someone stopped it, or the month's credit or traffic ran out meanwhile                                          |

The deploy's log has the last 50 lines the new version printed, or the last 200 of the release command. If
that ran past its 15 minutes, there are none. What the version that's live prints is in [**Logs**](./01-web-services.md#what-your-app-prints). In both, the value of
a variable or a secret shows as `[redacted]`, unless it has under 8 characters.

## When a deploy waits

**Waiting for room** means that no server has room for it right now. It starts by itself once one has, and
what was live goes on serving. You don't have to do anything.

## Deleting an app

The app → **Settings** → **Delete app**. Both environments stop at once, and their addresses, variables,
releases and history are gone for good. Nobody else ever gets the addresses. Its databases stay in the
workspace's list.
