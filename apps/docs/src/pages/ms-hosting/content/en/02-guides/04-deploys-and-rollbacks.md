---
description: An app's environments, deploying a release, promoting it, rolling back, stopping and starting, and what to do when a deploy fails or waits.
---

# Deploys and rollbacks

## Environments

An environment is a copy of the app with its own address, settings, variables, secrets and databases, and it
runs its own version. (A worker and a timer have no address.) A release belongs to the app, so any environment can run it.

A new app has one, `production`, and most need no other. Each one more takes memory and credit too, a timer's only while
it runs. You name
them as you like: 1 to 20 lowercase letters, digits and hyphens, such as `prd`, `staging` or `qa`.

With each new name you say what it's for:

|                     | For visitors (production)                                                    | For trying things                             |
| ------------------- | ---------------------------------------------------------------------------- | --------------------------------------------- |
| Changes and deploys | Ask for [your passkey](./20-when-something-is-refused.md#confirming-its-you) | Ask for nothing                               |
| GitHub Actions      | Deploy from [one branch only](./03-releases-from-ci.md#who-may-deploy)       | Deploy from any branch, and for pull requests |
| Secrets             | From [production groups](/en/docs/ms-secrets/guides/ms-hosting)              | From the other groups                         |
| Address             | `my-shop-x7k2p9qd.mset.to`                                                   | `my-shop-staging-m3v8t1zc.mset.to`            |

> [!IMPORTANT]
> You can't change that later, and the name doesn't matter for it: `production` marked as one for trying things
> is one. Whoever picked wrong makes another environment.

> [!NOTE]
> None is private. Whoever has its address can open it.

**One more:** the app → **Add environment**. An app can have 5.

**One for each pull request,** made and removed by itself: [Previews](./15-previews.md).

**One less:** the app → **Settings** → **Delete environment**, with your passkey. It stops at once, and its
address, variables and history are gone for good. Its databases stay in the workspace's list. An app keeps at
least one.

**Your workspace has one list of names** for all its apps, and for msSecrets: `staging` is for the same thing in
each of them. It's in **msHosting** → **Settings** → **Environments**, with 20 names at most. A name that no app
uses can be removed there.

## Deploying

A deploy puts one release into one environment, with the variables and settings of that moment.

| What you want                               | How                                                                                                                 |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Deploy what you push                        | [The workflow](./03-releases-from-ci.md) does it                                                                    |
| Take what runs in `staging` to `production` | Pick `production` → **Deploys** → **Promote from staging**. It's the same image, with the variables of `production` |
| Deploy any version                          | **Deploys** → **Deploy a release**, or **Releases** → **Deploy to …**                                               |
| Go back to an earlier version               | The same: pick the earlier release. See [Rolling back](#rolling-back)                                               |
| Apply a changed variable or setting         | **Deploys** → **Redeploy**, which the console offers when it's needed                                               |

Owners and members can do all of it. Each deploy has a page with its log, live.

One deploy runs in an environment at a time. If several wait, only the newest runs, and the others are
**Superseded**.

What happens in a deploy: [step by step](./01-web-services.md#a-deploy-step-by-step), and
[of a worker](./12-workers-and-timers.md#when-a-new-version-takes-over).

**A timer's deploy runs nothing.** It's done at once, and says which version the next runs use. A changed variable or
setting needs no deploy there: [the next run has it](./12-workers-and-timers.md#a-timer).

## Rolling back

Pick an earlier release in **Deploys** → **Deploy a release**. Nothing is built again: the very same image
starts beside what's live and takes over once it works. A timer uses it from its next run on.

- **It runs with today's variables, secrets and settings,** not with those it had then.
- **It doesn't undo database migrations.** See [The release command](./01-web-services.md#the-release-command).
- **Its image has to be there still.** The last 10 versions each environment ran are kept, as far as
  [your storage](./03-releases-from-ci.md#images) goes. An older one is marked **Image deleted**. To go back to
  it, run the workflow for its commit again on GitHub: that makes a new release.

## Stopping and starting

**Stop** takes an environment offline: its address answers 404, and it uses no memory and no traffic.
Settings, variables and releases stay. **Start** deploys the version that ran last again, with today's
settings.

A timer that is stopped doesn't run at its times, and a run that is under way is canceled. Starting it runs nothing:
[its next run](./12-workers-and-timers.md#stop-a-timer) comes at its next time.

While it's stopped nothing is deployed to it, and a release from CI only waits in **Releases**.

mainset can stop an app too: when the month's
[credit or traffic is used up](./08-access-and-limits.md#when-its-used-up), or nearly and it runs outside production, when a free workspace has used
[its hours](./18-free-apps.md#the-months-hours-and-traffic), or for
[what it does](./09-what-isnt-allowed.md#what-happens-then). The console says which of them it was.

**Asleep is not stopped.** A [free](./18-free-apps.md#while-it-sleeps) web service that nobody visits sleeps, and the next visitor wakes it. You
can deploy to it meanwhile, change it or stop it, as if it were awake.

**Not in free** beside an environment means that it's off because [a free workspace can't run it](./18-free-apps.md#what-isnt-in-it). **Start** tells you
why.

## When a deploy fails

What was live goes on serving, and nothing has changed. The deploy's page says why:

| It says                                                                                                          | It means                                                                                                                                              |
| ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `The new version wasn’t healthy within 90s: nothing answered on port 3000`                                       | The app started, and doesn't listen where it should: on the port in `PORT`, on `0.0.0.0`                                                              |
| `The new version wasn’t healthy within 90s: /healthz answered 503`                                               | The app answered its [health check](./01-web-services.md#the-health-check), and not with what counts as healthy                                       |
| `The new container stopped before it was healthy`                                                                | The app ended by itself, usually with an error                                                                                                        |
| `The new version ended by itself within 4s. A worker has to go on until it’s stopped`                            | A worker ended in its first 10 seconds. What it printed says why: [when it has to go on](./12-workers-and-timers.md#it-has-to-end-when-it-cant-go-on) |
| `The new version wasn’t healthy within 90s: its health command ended with exit code 1`                           | A worker's [health command](./12-workers-and-timers.md#a-health-command) said that it doesn't work. What it printed is in the log                     |
| `… its health command couldn’t be started. Is that program in the image?`                                        | The first line of the command isn't a program that the image has. A shell isn't there by itself                                                       |
| `The release command failed (exit code 1)`                                                                       | Your [release command](./01-web-services.md#the-release-command) ended with an error                                                                  |
| `The image’s own settings … at most 32 KB here`                                                                  | The labels' names, `ENV`, `EXPOSE` and `CMD` of your image are too long together. Put long values in a file                                           |
| `The image is too big: this server takes 2048 MB at most, unpacked`                                              | Start from a slim base, and leave the build tools out with a second stage                                                                             |
| `This has too many files: 200,000 at most`                                                                       | The image has more, usually in `node_modules`. Leave the development dependencies out                                                                 |
| `The environment was stopped before this deploy started`, or `… before this was done`, or `… during this deploy` | Someone stopped it, or the month's credit, traffic or free hours ran out meanwhile                                                                    |

The deploy's log has the last 50 lines the new version printed, or the last 200 of the release command. If
that ran past its 15 minutes, there are none. A timer's runs have [logs of their own](./12-workers-and-timers.md#what-happened). All that every version printed in the last week is in [**Logs**](./01-web-services.md#what-your-app-prints). In both, the value of
a variable or a secret shows as `[redacted]`, unless it has under 8 characters.

## When a deploy waits

**Waiting for room** means that no server has room for it right now. It starts by itself once one has, and
what was live goes on serving. You don't have to do anything. A timer's run waits too, but
[for an hour at most](./12-workers-and-timers.md#memory-and-waiting-for-it).

**Waiting for a free place** is the same for a free app: [all places for them are taken](./18-free-apps.md#when-it-waits-for-a-free-place) right now.

## Deleting an app

The app → **Settings** → **Delete app**. All its environments stop at once, and their addresses, variables,
releases and history are gone for good. Nobody else ever gets the addresses. Its databases stay in the
workspace's list.
