---
description: Put a small app online for nothing, without a card. What you get and how to start, why a web service falls asleep and what is lost while it does, how the hours are counted, what isn't in it, and what changes with credit.
sidebar:
  order: 7.8
---

# Free apps

Put a small app online and show it to people. It costs nothing, needs no card, and isn't a trial that ends. In return, a web
service **falls asleep** while nobody visits it. The next visitor wakes it, and waits a moment.

> [!NOTE]
> We open this step by step. If you see no **Start for free** in **msHosting**, it isn't open yet:
> [ask for access](./08-access-and-limits.md#ask-for-access) instead.

## What you get

For the whole workspace, all its apps together:

| What         | How much                                                          |
| ------------ | ----------------------------------------------------------------- |
| Static sites | 5. They never sleep                                               |
| Web services | 2 of [size XS](./07-sizes-and-usage.md#sizes), with one copy each |
| Hours awake  | 300 a month                                                       |
| Traffic      | 10 GB a month, the static sites' too                              |

- **Each environment counts.** `production` and `staging` of one app are two.
- **What you stopped doesn't count.** So you can stop one, and start another.
- **14 new addresses in any 24 hours.** An environment gets its address when it's made or first deployed, and keeps it. Those
  of deleted apps count too. After the 14th you can still set up an app: the console says from when on you can deploy it.
- **10 tries to push in 24 hours,** if not one layer of them arrives. As soon as one does, you have all 10 again. This is about
  pushes that break off again and again: [what to do](./20-when-something-is-refused.md#from-github-actions).
- **XS is 256 MB of memory and a quarter of a CPU.** That's enough for a small API or a small website with a backend. The
  server of a big framework, such as Next.js, usually needs more. If your site can be built as ready-made files, make it
  a [static site](./02-static-sites.md): it needs no memory, and never sleeps.

The rest is as for everybody: an address on `mset.to` with HTTPS, deploys from GitHub, variables, secrets, connected
databases, logs. The other limits, such as the 1 GB for your images, are in [Access and limits](./08-access-and-limits.md#what-you-get).

## Start for free

An owner of the workspace does it. It takes:

- a **confirmed email**;
- your yes to the **terms of service** and the acceptable use policy;
- a **GitHub account that is at least 90 days old.** You sign in to it, so that each person gets this once. We keep the
  account's number, and see none of your repositories.

1. **msHosting** → **Start for free**.
2. Accept the terms, and choose **Sign in to GitHub**. Say yes there, and you come back by yourself.
3. The console checks that you're a person. Then your workspace is free, and what you deploy runs.
4. [Create an app and connect its repository](../01-getting-started/01-quickstart.md#3-create-an-app).

**If the console asks what you'll run,** a person at mainset reads your answer first. The owners get an email then. We
can't promise how long that takes, and you can set up your apps meanwhile.

**One GitHub account, one workspace.** It can't give free apps to a second one. If you have the first one closed, the
account can be used again from the next month on.

If it says no, look up [what helps](./20-when-something-is-refused.md#starting-for-free).

## While it sleeps

When nobody has visited a web service for 15 minutes, it falls asleep. It can be sooner when many apps on its server are awake,
but never while somebody uses it. The console then says **Asleep**, and since when. Nothing is wrong with it, and there's
nothing you have to do.

### What the next visitor notices

**They wait until your app has started,** usually for a few seconds. Then they get its answer, as always. Nothing they sent is
lost: a form or a call to your API arrives whole.

- **How long it takes is mostly up to your app.** What it does at its start, it does while somebody waits. So let it load
  only what it needs, and do database migrations in the [release command](./01-web-services.md#the-release-command).
- **If it takes longer than 30 seconds,** they get a page, "This app is waking up", which tries again by itself. A program gets it with the
  status 503, and `Retry-After` says when to ask again.
- **If its server is full of apps that somebody uses,** they get another page after half a minute, "This app has to wait". It tries again by
  itself too, with the same status 503.
- **If it doesn't start,** they get a page that says so. What the app printed is in its [**Logs**](./01-web-services.md#what-your-app-prints).

### What is lost

> [!WARNING]
> **Nothing in the app runs while it sleeps, and what it had in memory is gone.** An app that has to do something at set
> times, or that waits for jobs, doesn't work this way.

It's stopped, and it starts again as if for the first time:

| Gone                                                                                | Still there                             |
| ----------------------------------------------------------------------------------- | --------------------------------------- |
| What was in its memory: sign-ins, a cache, jobs that waited                         | Its variables, secrets and secret files |
| What it wrote to [`/tmp`](./01-web-services.md#files), or to a folder from `VOLUME` | Its address, settings and version       |
| Timers inside the program, such as `setInterval` or a cron library                  | What it printed, in **Logs**            |
| Its open connections, such as those to a database                                   | What is in its databases                |

So before you show it to people:

- **Keep what has to stay in a [database](./05-databases.md).** That goes for people's sign-ins too, or they have to sign in
  again after each sleep. A signed cookie does it as well.
- **Finish on `SIGTERM`.** The app gets it before it falls asleep, and has
  [10 seconds to end](./01-web-services.md#how-an-app-is-told-to-stop).

### What keeps it awake

- **Any request does, and any wakes it:** a person's, a search engine's, a monitor's.
- **An open connection does,** for as long as it's there: a WebSocket, a stream, a long download.
- **An answer with 401 doesn't.** Whoever is only told to sign in is no visitor.

> [!TIP]
> Don't let a monitor or a script visit the app every few minutes, just to keep it awake. That takes hours like any visitor. One
> app that never sleeps uses up all 300 in twelve and a half days.

## The month's hours and traffic

**Hours** are counted while a web service is awake, for all of them together. Two that are awake at the same time take two hours in
an hour.

- **The 15 minutes after the last visitor count too.** So one visit takes about a quarter of an hour.
- **A deploy counts,** for as long as it takes.
- **Static sites take none.**

300 hours are about ten a day for one app. **Traffic** is everything your apps send, static sites too.

**msHosting** → **Usage** has both, and what each app took. The owners get an email at 75 % and at 90 %, and when it's used up:

| What is used up | What stops                            | Its visitors see                |
| --------------- | ------------------------------------- | ------------------------------- |
| The hours       | Your web services. Static sites go on | A page that says when it's back |
| The traffic     | All your apps, the static sites too   | A 404                           |

With less than a tenth of the traffic left, what you have outside production stops already:
[the rest is for production](./08-access-and-limits.md#with-a-tenth-left-only-production).

**On the 1st of the month (UTC) all of it starts again by itself.** That can take a quarter of an hour. Until then nothing
wakes, and what stopped can't be deployed. Nothing is lost. If you can't wait, [add credit](#when-you-add-credit).

## When it waits for a free place

There are only so many places for free apps. When all are taken, a deploy says **Waiting for a free place**. It starts by itself as
soon as there's one, and what was live goes on until then. You don't have to do anything.

The run on GitHub waits 15 minutes and then fails. The deploy goes on all the same: look in the console how it ends.

## What isn't in it

| Not in free                                      | What you can do in free                                                                        |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| A third web service, a sixth static site         | Stop one you don't need                                                                        |
| [Sizes](./07-sizes-and-usage.md) above XS        | Make the app need less, or make it a static site                                               |
| [Several copies](./13-several-copies.md)         | Run one                                                                                        |
| [Workers and timers](./12-workers-and-timers.md) | Let a workflow on GitHub call an address of your web service at set times                      |
| [Previews](./15-previews.md) of pull requests    | Have a `staging` beside `production`. It counts as one of your two web services, or five sites |
| [Your own domain](./11-your-own-domain.md)       | Use the address on `mset.to`                                                                   |

You can set such an app up, 7 apps in all. When it's deployed, that's refused with `not_in_free`, and the console says why. **What
runs already can always get a new version.**

**For more there are two ways:**

- **[Credit](#when-you-add-credit).** The same app goes on at the same address, and never sleeps again.
- **[A server you rent yourself](./16-own-server.md).** What runs there never sleeps, and isn't bound by any of this. The others
  stay free beside it.

## When you add credit

You add it in your workspace → [**Billing**](../../../../workspace/content/en/02-billing.md). We open that step by step, too: until it's open to you,
[ask for access](./08-access-and-limits.md#ask-for-access), which does the same for your apps.

- **Your apps never sleep again.** Each moves to a server where nothing sleeps, usually within a few minutes. It stays online meanwhile,
  and keeps its address.
- **What was off starts:** what had no hours left, and what isn't in free.
- **Larger sizes, copies, workers, timers, previews and your own domain** are possible, within
  [your limits](./08-access-and-limits.md#what-you-get).
- **There's no limit of new addresses a day.**
- **What you used for free isn't taken from it.** €10 are €10.

### When the credit is used up

When credit you paid for is used up, a workspace that was free before goes back to it. **Everything stops for a minute or two,** then
what is in free goes on. The owners get an email that says what is off. `production` comes first, then what is oldest.

| What                                                     | Then                                                                                                                                                                    |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Up to 5 static sites, and 2 web services of XS, one copy | Go on. The web services sleep when nobody visits them                                                                                                                   |
| More of them                                             | Off. Stop another one, and press **Start**                                                                                                                              |
| A larger size, or several copies                         | Off. We don't make an app smaller by ourselves, as it could run out of memory. Set XS and one copy, and press **Start**. A range that starts at 1 goes on with one copy |
| Workers and timers                                       | Off. What a timer had to do meanwhile isn't done later                                                                                                                  |
| Previews                                                 | Have ended                                                                                                                                                              |
| Your own domains                                         | Offline, and kept. The app is at its address on `mset.to`                                                                                                               |

- **With credit all of it starts again.** Settings, variables, databases and domains stay for as long as you like.
- **The versions of what is off are deleted** 30 days later at the earliest. The owners get two emails before. After that it takes a new
  push to start it.
- **Did your apps send more than 10 GB this month?** Then all of them stay stopped until the 1st, and are free from then on.
- **A limit you set yourself** isn't the end of your credit: at that amount
  [your apps stop](./07-sizes-and-usage.md#a-limit-of-your-own), and don't go back to free.
- **A workspace that was never free** doesn't go back to it: [its apps stop](./08-access-and-limits.md#when-its-used-up).
