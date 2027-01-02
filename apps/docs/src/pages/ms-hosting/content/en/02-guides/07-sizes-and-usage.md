---
description: The six sizes, what changing one does, the graphs of an app and the advice beside them, and how the month's credit and traffic are counted.
---

# Sizes and usage

## Sizes

A web service, a worker and a timer have a size in each environment: the memory and the CPU they may use.

| Size | Memory | CPU  |
| ---- | ------ | ---- |
| XS   | 256 MB | 0.25 |
| S    | 512 MB | 0.5  |
| M    | 1 GB   | 1    |
| L    | 2 GB   | 1    |
| XL   | 4 GB   | 2    |
| 2XL  | 8 GB   | 4    |

- **Memory is a hard limit.** An app that needs more is ended at once, and started again.
- **CPU slows down.** An app that wants more waits for its turn, and answers later.
- **Your workspace has a limit for all apps together.** The 1 GB a workspace gets at first is two apps of
  size S, or one of size M. Each environment of an app counts on its own, and each of its
  [copies](./13-several-copies.md) that is there. Stopped apps don't count, and a
  deleted one counts for the few seconds until its server has removed it.
- **A timer counts only while it runs.** If there's no memory left then, [it waits](./12-workers-and-timers.md#memory-and-waiting-for-it).
- **A static site has no size,** and uses no memory.

You pick it for a new app, and all its environments get it. S is picked already, and a small Node.js app is fine
with that. Later, each environment's size is changed on its own.

**XS is for what does little,** such as a small API or a bot. It's the one size [in free](./18-free-apps.md). An app that's idle most of the time runs in it, but
starts more slowly. A big framework's server, such as Next.js, usually
needs more.

## Changing the size

The app → **Settings** → **Size** → **Resize and deploy**. That deploys the version that's live once more: it
starts at the new size beside the old one, and takes over once it answers. For an environment for
visitors the console asks for your passkey. A timer isn't deployed for it: its next run has the new size.

It runs at one size until you change it: a size never grows by itself.

The number of **copies** can. An app can run [more than once](./13-several-copies.md), each copy with the whole size: always,
or only [while it's busy](./13-several-copies.md#more-while-its-busy). That helps a program that can't use a second CPU, such as
most in Node.js, and works without a deploy.

A bigger size is refused if your workspace hasn't got the memory (`memory_limit_reached`), or if its credit
wouldn't last a day at that size (`not_enough_credit`). With several copies, all of them count, and together they can have
8 GB: set fewer before you pick a size that's too big for so many (`too_many_copies`). What runs can always be replaced at the same size or
a smaller one, so a fix gets out in any case.

## The graphs

The app → **Usage** shows the last hour, day, 7 or 14 days:

| Graph    | What it shows                                                                                       |
| -------- | --------------------------------------------------------------------------------------------------- |
| Memory   | The most the app used at once, and the limit of its size. `/tmp` counts too                         |
| CPU      | How much it used on average, and the limit of its size                                              |
| Copies   | How many of it there were. Only if [their number](./13-several-copies.md) changed, or can by itself |
| Traffic  | What it sent: to visitors, and to the services it calls. What it gets isn't counted                 |
| Requests | How many came in                                                                                    |

It's measured every minute, and kept for 14 days. The first numbers are there a minute or two after the app starts.
**A gap isn't a zero:** the app didn't run then, or nobody measured it.

A static site has traffic and requests only. A worker and a timer have no requests. With several copies, memory and CPU are those
of all of them together, and so is the limit.

## When the size is too small

Beside the graphs, the console says when the last 24 hours show it, and which size would help:

| It says                       | When                                                                      |
| ----------------------------- | ------------------------------------------------------------------------- |
| Its memory is nearly full     | It used 85 % or more for 10 minutes in a row                              |
| It ran out of memory          | It was ended for that, once is enough                                     |
| It needs more CPU than it has | It waited for a quarter of each minute or longer, for 10 minutes in a row |

It also says when the app [hung and was started again](./01-web-services.md#when-the-app-hangs).

A bigger size isn't the only way to more CPU: [more copies](./13-several-copies.md) are another. For memory they aren't.

If its memory grows for days and never goes down, a bigger size only buys time. The app is keeping something
it should let go.

## This month's usage

**msHosting** → **Usage** shows what the workspace used this month, app by app, and what's left. Two things run
out, each on its own:

- **Traffic:** everything your apps send, to visitors and to other services.
- **Credit:** what running your apps costs mainset, in euros. You don't pay it: it's only what your use is counted
  against.

What takes credit:

| What          | Price                | How it's counted                                                                                                           |
| ------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Memory        | €1.60 a month per GB | The memory of the app's size, of each copy, for every second it's there. How much of it the app really uses doesn't matter |
| Traffic       | €1 per TB            | Everything your apps send                                                                                                  |
| A deploy      | As memory            | The new version's memory, from the deploy's start to its end                                                               |
| Pushed images | €0.005 per GB        | What a push really sends, published or not. A layer that hasn't changed isn't sent again                                   |
| Stored images | €0.02 a month per GB | Every release whose image is kept                                                                                          |
| CPU, requests | Nothing              | They're there for the graphs                                                                                               |

**Example:** `production` and `staging`, both of size S, run all month. Together that's 1 GB, so about €1.60 of the
€2 you get.

What counts, and what doesn't:

- **An app that ends and starts again counts all the time,** also while it waits for its next start. Its memory is
  kept for it.
- **A deploy costs next to nothing.** The old version and the new one run side by side for a while, and both count.
  Two minutes at 1 GB are less than a hundredth of a cent, also when the deploy fails. The wait for its turn is
  free.
- **Without a live version, the new one counts from its start,** with its release command, and even if it never gets
  healthy. So a first deploy that fails uses some credit too.
- **All that is sent is traffic,** also by a release command, and also what the
  [firewall](./06-network.md#what-an-app-can-call) then stops. What an app gets isn't.
- **A timer counts for the seconds it runs.** One of size S that takes ten minutes each night comes to less than a cent a
  month.
- **A stopped app counts nothing** but its stored images.

**In [free](./18-free-apps.md#the-months-hours-and-traffic)** there's no credit. The page shows the hours that your web services were awake,
the traffic, and how many of each kind you have.

A workspace that stays within its memory, traffic and storage doesn't use up its credit, with ten deploys a
day besides. What happens if it
does: [when it's used up](./08-access-and-limits.md#when-its-used-up).

## On a server of your own

What runs on [a server you rent](./16-own-server.md) takes no credit, no traffic and none of your workspace's memory. Its
graphs are the same. Only pushing and keeping its images takes credit.

## A limit of your own

**msHosting** → **Usage** → **A limit of your own**. An owner can set less than the month's credit. At that
amount all apps stop until the next month, or until you raise it, and at nine tenths of it
[everything outside production](./08-access-and-limits.md#with-a-tenth-left-only-production). With 0, everything stops now.
