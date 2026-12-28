---
description: How to ask for access to msHosting, what it gives, when apps stop because the month's credit or traffic is used up, and how to get more.
---

# Access and limits

msHosting is in early access. Anyone can sign up and set up apps, but what runs on mainset's servers is
looked at by a person first.

## Before you have access

A new workspace can:

- create up to 3 apps, with their addresses, settings and variables;
- connect a repository.

It can't deploy, push an image or connect a database yet. Those are refused with `access_required`.

On [a server you rent yourself](./16-own-server.md) apps run without any of this: nobody has to give you access for it.

## Ask for access

**Hosting** → **Settings** → **Ask for access**. An owner of the workspace does it. It takes:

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

Access is free. There are no payments yet, and nobody asks for a card. These are the limits of a workspace,
for all its apps together:

| What                                                      | At first (`trial`) |
| --------------------------------------------------------- | ------------------ |
| Memory of all that runs                                   | 1 GB               |
| Apps                                                      | 5                  |
| Traffic                                                   | 50 GB a month      |
| Credit                                                    | €2 a month         |
| Stored images                                             | 5 GB               |
| Images pushed                                             | 15 GB a day        |
| Images downloaded, by your workflows and your own servers | 25 GB a day        |
| Own domains                                               | 3                  |

Your own are in **Hosting** → **Settings** → **Your limits**. How usage is counted:
[This month's usage](./07-sizes-and-usage.md#this-months-usage).

**Do you need more?** Write to [contact@mainset.io](mailto:contact@mainset.io), and say what for. mainset can
raise the limits of a workspace.

## When it's used up

When the month's credit **or** its traffic is used up, all apps of the workspace stop, within a few minutes.
Their addresses answer 404, a timer's run that is under way is canceled, and nothing runs at its times.

- **No image can be pushed** without credit (`not_enough_credit`). When it's only the traffic that is used up, it can.
- **Nothing is lost.** Settings, variables, releases and connected databases stay.
- **They start again by themselves** on the first of the next month (UTC), or earlier if mainset raises your
  limit. What's left of a month isn't carried over.
- **The owners get an email** at 75 % and at 90 % of the credit or the traffic, and when the apps stop.
  **Hosting** → **Usage** warns from half on.

To make it last, stop what you don't need, and [serve big files](./02-static-sites.md#caching) so that
browsers keep them.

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
| How often you may ask the API                                                               | [Rate limits](../03-reference/01-errors.md#rate-limits)                                                                                                                  |

## Closing a workspace

To have everything of your workspace deleted, write to [contact@mainset.io](mailto:contact@mainset.io) from an
owner's address. To leave msHosting alone, delete the apps in the console.
