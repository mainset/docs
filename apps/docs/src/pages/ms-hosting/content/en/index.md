---
title: Overview
description: msHosting runs your web services, static sites, workers and timers on mainset's servers, in Node.js, Bun, Deno, Python, Ruby, PHP, Elixir, Java, .NET, Go, Rust or any container, deployed from GitHub Actions or GitLab CI without a key.
---

msHosting runs your app on mainset's servers. An app is one of four kinds:

- **Web service:** a program that answers HTTP requests, such as an API or a website with a backend.
- **Static site:** ready-made files: HTML, styles, scripts, images.
- **Worker:** a program that runs all the time in the background, such as a queue's consumer or a bot.
- **Timer:** a program that runs at set times and ends, such as a nightly clean-up.

A program in Node.js, Bun, Deno, Python, Ruby, PHP, Elixir, Java, .NET, Go or Rust [needs no Dockerfile](./02-guides/14-without-a-dockerfile.md).
Anything else that runs in a container works with one.

A pull request can have [a copy of the app](./02-guides/15-previews.md) to itself, until it's closed.

You push to GitHub, and GitHub Actions builds the app and deploys it. Or you push to gitlab.com, and
[GitLab CI](./02-guides/19-deploy-from-gitlab.md) does. There's no deploy key to store:
the two vouch for your repository on every run. The new version of a web service starts beside the
old one, and takes over only once it answers. If it doesn't, the old one goes on serving.

| What          | Where                                                                                                                            |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Console       | `https://my.mainset.io/w/<workspace>/hosting`                                                                                    |
| Your app      | `https://<app>-<random>.mset.to`, and [your own domain](./02-guides/11-your-own-domain.md). A worker and a timer have no address |
| Deploy action | `mainset/gh-actions/deploy@v1`                                                                                                   |

It runs on mainset's servers, or on [a server you rent yourself](./02-guides/16-own-server.md).

## Early access

msHosting is in early access, and we let workspaces in step by step. If the console says that it isn't available in yours,
write to [contact@mainset.io](mailto:contact@mainset.io) and say what you want to run.

To run apps on mainset's servers there are two ways, and neither needs a card:

- **[For free](./02-guides/18-free-apps.md):** a small app or two, that sleep while nobody visits them. The next visitor wakes one,
  and waits a moment. It takes a GitHub account that is at least 90 days old.
- **With access:** apps that never sleep. An owner asks for it in the console, and a person at mainset reads every request. We can't
  promise how long that takes.

> [!NOTE]
> We open free apps and [servers of your own](./02-guides/16-own-server.md) step by step, too. Where they're open, the console offers
> **Start for free** and **Servers**.

A workspace gets this much, for all its apps together:

| What                                    | For free                                       | With access, at first              |
| --------------------------------------- | ---------------------------------------------- | ---------------------------------- |
| Web services                            | 2 of size XS (256 MB), 300 hours awake a month | As many as fit into 1 GB of memory |
| Static sites                            | 5                                              | 5 apps of any kind in all          |
| Workers, timers, previews, larger sizes | No                                             | Yes                                |
| Traffic                                 | 10 GB a month                                  | 50 GB a month                      |
| Credit                                  | None is needed                                 | €2 a month                         |
| Stored images                           | 1 GB                                           | 5 GB                               |
| Own domains                             | None                                           | 3                                  |

When the month's credit or traffic is used up, all your apps stop, and with a tenth left everything outside production. When the hours
are used up, the free web services stop. They start again by themselves with the new month. [Access and limits](./02-guides/08-access-and-limits.md) has the details.

## Concepts

| Thing       | Looks like | Notes                                                                                                                        |
| ----------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------- |
| App         | `hap_…`    | A web service, a static site, a worker or a timer, in one workspace.                                                         |
| Environment | `env_…`    | Where the app runs: `production`, and others if you like. Each has its own settings, and its own address if the app has one. |
| Release     | `rel_…`    | One built version of the app: its image and its commit. Any release can run in any environment.                              |
| Deploy      | `dep_…`    | A release put into an environment, with the variables and settings of that moment. It has a log.                             |
| Run         | `run_…`    | One time that a timer ran. It has a log.                                                                                     |
| Image       | `sha256:…` | What a release is made of: the app and all it needs, packed. The deploy action builds it.                                    |
| Database    | `pgd_…`    | The URL of a database you have elsewhere, given to one environment as a variable.                                            |

## Roles

| Can                                                                                                                                                                                                         | Owner | Member |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---: | :----: |
| See apps, variables, deploys, logs, databases, usage, Activity                                                                                                                                              |   ✓   |   ✓    |
| Deploy a release, roll back, promote, stop, start, run a timer now, end a preview                                                                                                                           |   ✓   |   ✓    |
| Create, change and delete apps, variables, databases; connect a repository; turn previews on, and a password for them; send what an app prints to a log service; connect a server, choose where an app runs |   ✓   |        |
| Start for free, ask for access, accept the terms, set a limit for the month                                                                                                                                 |   ✓   |        |

A change to an environment for visitors also asks you to confirm it's you, with your passkey:
[what asks for it](./02-guides/20-when-something-is-refused.md#confirming-its-you). Every change, whoever made it, is in
**msHosting** → **Activity**. It also says when a program did it, with [an access token](../../../workspace/content/en/03-access-tokens.md).

Members see the values of variables. Passwords and keys belong in [msSecrets](/en/docs/ms-secrets),
which [gives them to your app](/en/docs/ms-secrets/guides/ms-hosting).

## What it doesn't do yet

- **Databases.** mainset doesn't run one for you. [Connect one you have](./02-guides/05-databases.md) by
  its URL.
- **Disks.** What an app writes is gone when it restarts. Keep files and data elsewhere.
- **More than one server for an app.** It can run as [several copies](./02-guides/13-several-copies.md), and they're
  all on one server. There can be [more of them while it's busy](./02-guides/13-several-copies.md#more-while-its-busy).
- **Choosing a region.** You can't pick where on mainset's servers an app runs. [A server of your own](./02-guides/16-own-server.md)
  can be anywhere.
- **Keeping logs for longer than 7 days.** For a week you can [read and search](./02-guides/01-web-services.md#what-your-app-prints)
  what an app printed. To keep it longer, send it to [a log service of your own](./02-guides/17-log-service.md).
- **Deploying from anywhere but GitHub Actions and [GitLab CI](./02-guides/19-deploy-from-gitlab.md).**

## Where to start

1. [Quickstart](./01-getting-started/01-quickstart.md): from sign-up to a live URL.
2. [Web services](./02-guides/01-web-services.md), [static sites](./02-guides/02-static-sites.md) or
   [workers and timers](./02-guides/12-workers-and-timers.md): what your app gets, and what it has to do.
3. [Releases from CI](./02-guides/03-releases-from-ci.md): the workflow file, the build, and who may
   deploy. [Apps without a Dockerfile](./02-guides/14-without-a-dockerfile.md): each language, and its frameworks.
4. [What isn't allowed](./02-guides/09-what-isnt-allowed.md), and how to report an app.
5. For your scripts and AI agents: [the API](./reference/api.md), with
   [an access token](../../../workspace/content/en/03-access-tokens.md). It reads how your apps are, never a value, and deploys,
   starts and stops what isn't for visitors.

Everything else: [deploys and rollbacks](./02-guides/04-deploys-and-rollbacks.md),
[previews of pull requests](./02-guides/15-previews.md),
[databases](./02-guides/05-databases.md), [your own domain](./02-guides/11-your-own-domain.md),
[addresses and network](./02-guides/06-network.md),
[sizes and usage](./02-guides/07-sizes-and-usage.md),
[several copies of an app](./02-guides/13-several-copies.md),
[free apps](./02-guides/18-free-apps.md),
[access and limits](./02-guides/08-access-and-limits.md),
[your own server](./02-guides/16-own-server.md),
[a log service of your own](./02-guides/17-log-service.md),
[security checks](./02-guides/10-security-checks.md) of what you run, and
[what a refusal means](./02-guides/20-when-something-is-refused.md).
