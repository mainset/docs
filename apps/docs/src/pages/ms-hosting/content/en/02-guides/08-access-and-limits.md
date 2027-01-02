---
description: The two ways to run apps on msHosting - for free, or with access - what each gives a workspace, when apps stop because the month's credit or traffic is used up, and how to get more.
---

# Access and limits

msHosting is in early access, and we let workspaces in step by step. Where the console has it, there are two ways to run apps on
mainset's servers:

- **[For free](./18-free-apps.md):** small apps that sleep while nobody visits them. We open this step by step, and the console
  offers it where it's open.
- **With access:** apps that never sleep, and more of them. A person at mainset looks at each request first.

## Before you have access

A new workspace can:

- create up to 3 apps, with their addresses, settings and variables;
- connect a repository.

It can't deploy, push an image or connect a database yet. Those are refused with `access_required`, until it has access or
[starts for free](./18-free-apps.md#start-for-free).

On [a server you rent yourself](./16-own-server.md) apps run without any of this. We open that step by step, too: where it's open,
the console has a **Servers** button.

## Ask for access

**msHosting** → **Settings** → **Ask for access**. An owner of the workspace does it. It takes:

- a **confirmed email**;
- a **passkey**, to confirm it's you;
- **what you'll run:** a few sentences about what the app does and who uses it (20 to 2,000 characters);
- **a link that shows who you are:** your website, a repository or a profile;
- your yes to the terms of service and the acceptable use policy. The form links to both.

A person at mainset reads every request. We can't promise how long it takes. The workspace's owners get the
answer by email.

**If it's a no,** the console says why, and you can ask again 24 hours later:

| Reason                                       | What helps                                               |
| -------------------------------------------- | -------------------------------------------------------- |
| It isn't clear what you'll run, or for whom  | Say what the app does, and who opens it                  |
| The link doesn't show who you are            | A page that names you, or a profile with some history    |
| What you want to run isn't allowed           | [What isn't allowed](./09-what-isnt-allowed.md)          |
| There's no room for new workspaces right now | Ask again later                                          |
| It can't be approved as it is                | Write to [contact@mainset.io](mailto:contact@mainset.io) |

## What you get

Both cost nothing, and nobody asks for a card. These are the limits of a workspace, for all its apps together:

| What                                                      | With access, at first (`trial`) | [For free](./18-free-apps.md)                |
| --------------------------------------------------------- | ------------------------------- | -------------------------------------------- |
| Memory of all that runs                                   | 1 GB                            | 2 web services of 256 MB (XS)                |
| Apps                                                      | 5                               | 7: 5 static sites and 2 web services can run |
| Hours awake                                               | No limit: they never sleep      | 300 a month                                  |
| Traffic                                                   | 50 GB a month                   | 10 GB a month                                |
| Credit                                                    | €2 a month                      | None is needed                               |
| Stored images                                             | 5 GB                            | 1 GB                                         |
| Images pushed                                             | 15 GB a day                     | 3 GB a day                                   |
| Images downloaded, by your workflows and your own servers | 25 GB a day                     | 5 GB a day                                   |
| Own domains                                               | 3                               | None                                         |

Your own are in **msHosting** → **Settings**. How usage is counted:
[This month's usage](./07-sizes-and-usage.md#this-months-usage). What isn't in free, and why:
[Free apps](./18-free-apps.md#what-isnt-in-it).

**Do you need more?** Add credit in [Billing](../../../../workspace/content/en/02-billing.md), if it's open to you: we open that step by step. Or
write to [contact@mainset.io](mailto:contact@mainset.io), and say what for. mainset can raise the limits of a workspace.

## When it's used up

It happens in two steps, so that what has visitors goes on the longest.

### With a tenth left: only production

When 90 % of the month's credit **or** of its traffic is used, everything outside production stops, within a few minutes.
The rest is for production.

| What                                      | With less than a tenth left                                     |
| ----------------------------------------- | --------------------------------------------------------------- |
| Production                                | Goes on. You can deploy it, and start it                        |
| Other environments, like `staging`        | Stop. They can't be started or deployed (`environment_stopped`) |
| [Previews](./15-previews.md#when-it-ends) | End, and none starts                                            |
| On [your own server](./16-own-server.md)  | Goes on: it takes no credit                                     |

What doesn't run yet, or only would grow, is refused with `not_enough_credit`. An app that you have set to run on your own server,
and that is still on ours, stops here and starts there. Its `mset.to` address ends then, and its domain needs
[the other record](./16-own-server.md#a-domain).

- **They start again by themselves** as soon as more than a tenth is left: after you add credit, or on the first of the next month
  (UTC). What you stopped yourself stays stopped.
- **A workflow can still publish a release** for them. It isn't deployed.
- **With [a limit of your own](./07-sizes-and-usage.md#a-limit-of-your-own)** that is lower than your credit, it's a tenth of that
  limit. Then raise it: more credit changes nothing.
- **It isn't exact.** An app that sends a lot of traffic within minutes can use up the last tenth before it's stopped.
- **It's the same for every workspace,** also for one that has nothing in production.
- **In free** it's only about the traffic.

### With nothing left: everything

When all of the credit **or** of the traffic is used up, all apps of the workspace stop, within a few minutes.
Their addresses answer 404, a timer's run that is under way is canceled, and nothing runs at its times.

- **No image can be pushed** without credit (`not_enough_credit`). When it's only the traffic that is used up, it can.
- **Nothing is lost.** Settings, variables, releases and connected databases stay.
- **They start again by themselves** on the first of the next month (UTC), or earlier if mainset raises your
  limit. What's left of a month isn't carried over.
- **The owners get an email** at 75 % and at 90 % of the credit or the traffic, and when all apps stop.
  **msHosting** → **Usage** warns from half on.
- **A workspace that was free before** goes back to it when paid credit is used up:
  [what goes on then](./18-free-apps.md#when-the-credit-is-used-up).

To make it last, stop what you don't need, and [serve big files](./02-static-sites.md#caching) so that
browsers keep them.

**In free** there's no credit that could be used up, but [hours](./18-free-apps.md#the-months-hours-and-traffic) and traffic.

## Fixed limits

They are the same for every workspace:

| What                                                                                        | Limit                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Environments of an app                                                                      | 5                                                                                                                                                                        |
| [Previews](./15-previews.md) of an app                                                      | 10 at once, for 30 days without a push. A workspace can start 60 new ones a day                                                                                          |
| [The password](./15-previews.md#a-password) of an environment                               | 5 changes an hour: on, off, another one, and trying again                                                                                                                |
| [The log service](./17-log-service.md) of an environment                                    | 10 changes an hour: on, another address or key, and trying again. Turning it off is never refused                                                                        |
| Names of environments in a workspace                                                        | 20                                                                                                                                                                       |
| Copies of an app in an environment                                                          | [10, with 8 GB of memory together](./13-several-copies.md#how-to-get-them), also if they [come and go](./13-several-copies.md#more-while-its-busy). Of a timer never two |
| Changes of that number                                                                      | 10 an hour for an environment, and 30 for a workspace. Trying again counts too                                                                                           |
| Names in an environment: variables, secrets, databases                                      | 200                                                                                                                                                                      |
| A variable's value                                                                          | 32,768 characters                                                                                                                                                        |
| Databases of a workspace                                                                    | 20                                                                                                                                                                       |
| An image                                                                                    | 1 GB compressed, 2 GB and 200,000 files unpacked                                                                                                                         |
| What an image says about itself: the names of its labels, `ENV`, `EXPOSE`, `CMD`            | 32 KB                                                                                                                                                                    |
| Manifests pushed                                                                            | 2,000 a day. Each build pushes 3 to 5: at least 400 builds                                                                                                               |
| A static site                                                                               | 20,000 files, 512 MB                                                                                                                                                     |
| `/tmp`                                                                                      | 256 MB, in the app's memory                                                                                                                                              |
| Processes and threads of an app                                                             | About 250                                                                                                                                                                |
| What an app prints                                                                          | Kept for 7 days, the newest 50 MB of each environment                                                                                                                    |
| Output you read, in the console or with a token                                             | 500 MB a day, all members together                                                                                                                                       |
| A deploy's log, and what is kept of a timer's run                                           | 1 MB, and 256 KB                                                                                                                                                         |
| All of these logs                                                                           | 50 MB a day, 10 of them for deploys alone. Kept for 90 days, or until the newer ones have 300 MB. A deploy goes on without its log                                       |
| What waits for [a log service](./17-log-service.md#when-nothing-arrives) that takes nothing | The same: 7 days, the newest 50 MB of each environment                                                                                                                   |
| The release command                                                                         | 15 minutes                                                                                                                                                               |
| A command, a release command, a health command                                              | 32 arguments of up to 1,024 characters                                                                                                                                   |
| How often a timer runs                                                                      | Every 5 minutes at most                                                                                                                                                  |
| A timer's run                                                                               | [6 hours](./12-workers-and-timers.md#how-long-a-run-may-take)                                                                                                            |
| How long a run waits for memory or a server                                                 | 1 hour                                                                                                                                                                   |
| A timer's history                                                                           | [200 runs, and those of the last 2 days](./12-workers-and-timers.md#what-happened), for 90 days at most                                                                  |
| The health check                                                                            | 90 seconds from the start                                                                                                                                                |
| A live app that doesn't answer                                                              | [Started again](./01-web-services.md#when-the-app-hangs) after three minutes in a row                                                                                    |
| A worker's health command                                                                   | Every minute, [30 seconds at most](./12-workers-and-timers.md#a-health-command)                                                                                          |
| Requests and connections                                                                    | [Addresses and network](./06-network.md#requests)                                                                                                                        |
| How often you may ask the API                                                               | [Rate limits](./20-when-something-is-refused.md#rate-limits)                                                                                                             |

## Closing a workspace

An owner closes it in its **Settings**, and can undo that for 7 days:
[Close a workspace](../../../../workspace/content/en/04-close.md). To leave msHosting alone, delete the apps in the console.
