---
description: Run your apps on a server you rent yourself. What to rent, the command that connects it, what it changes there, domains and previews, what mainset sees, what to do when it goes quiet, and how to take everything off again.
---

# Your own server

Your apps can run on a server that you rent, instead of on mainset's. You pay your provider for it, and mainset does the rest:
it deploys, restarts, shows logs and graphs, gets certificates, and keeps its own software there up to date.

> [!NOTE]
> We open this step by step, so not every workspace has it yet. If you see no **Servers** button in **msHosting**, yours doesn't.
> Write to [contact@mainset.io](mailto:contact@mainset.io) if you'd like to be among the first.

|                      | On mainset's servers                                                                                                                                 | On your own                                                         |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Before you can start | A person at mainset [gives you access](./08-access-and-limits.md), or you [start for free](./18-free-apps.md)                                        | Nobody has to                                                       |
| Memory               | 1 GB at first, for all your apps. In free 2 web services of 256 MB                                                                                   | What the server has                                                 |
| What runs there      | Takes [credit](./07-sizes-and-usage.md#this-months-usage) and traffic. In free [it sleeps](./18-free-apps.md#while-it-sleeps) while nobody visits it | Takes neither, never stops for it, and never sleeps                 |
| Address              | One on `mset.to`, and domains of yours                                                                                                               | [Domains of yours](#a-domain) only                                  |
| Visitors             | Come through Cloudflare                                                                                                                              | Come straight to your server                                        |
| Your app calls from  | [Addresses](./05-databases.md#let-your-app-in) it shares with other people                                                                           | The server's own address                                            |
| Who looks after it   | mainset                                                                                                                                              | You and your provider. mainset looks after [its software](#updates) |
| Security checks      | [For each version](./10-security-checks.md)                                                                                                          | None. Look for vulnerabilities in your project, such as `npm audit` |

Everything else is the same: the workflow file, releases, rollbacks, variables, secrets, databases, workers, timers, copies and
previews. You can have apps on both, and move one from here to there. A workspace that is [free](./18-free-apps.md) on
mainset's servers can run workers, timers, larger sizes and more apps on a server of its own.

> [!WARNING]
> **Whoever is root on the server can read the secrets of every app on it.** Connect only a server where you trust
> everybody who can sign in.

## What to rent

Any provider will do, as long as it's:

- **a new server with Ubuntu 24.04,** and nothing else on it. No Docker, no web server, no control panel;
- **a virtual or a real machine.** A container that is sold as a server (LXC, OpenVZ) can't keep apps apart from each other;
- **2 GB of memory or more, and 20 GB of disk;**
- **with an IPv4 address of its own** that the internet can reach;
- **Intel, AMD or Arm,** 64 bits. The deploy action builds for the one you have. For Arm, write `runs-on: ubuntu-24.04-arm` in
  your workflow file: on `ubuntu-24.04` the build takes much longer. An app with one environment on Arm and another on Intel
  or AMD needs `platforms: linux/amd64,linux/arm64`, one of the [action's inputs](./03-releases-from-ci.md#the-actions-inputs-and-outputs).

If your provider has a firewall in front of the server, open the ports **80** and **443** for everybody there, and let the server
itself call out. Keep SSH as you like it.

### How big

Some of the memory is for the system, and some is kept free: a new version starts there, beside the one that still runs. The rest
is for your apps.

| A server with | Has for your apps | The biggest size of one app |
| ------------- | ----------------- | --------------------------- |
| 2 GB          | about 0.9 GB      | S                           |
| 4 GB          | about 2.2 GB      | M                           |
| 8 GB          | about 4.5 GB      | L                           |
| 16 GB         | about 9 GB        | XL                          |
| 32 GB         | about 18 GB       | 2XL                         |

The console shows the exact numbers. [What the sizes are](./07-sizes-and-usage.md#sizes).

## Connect it

An owner of the workspace does it, with a confirmed email and a passkey.

1. **msHosting** → **Servers** → **Connect a server** → **Make the command**.
2. Sign in to the server, over IPv4 and as a user who may use `sudo`. Paste the command there. It looks like this:

   ```sh
   curl -4fsSL https://api.mainset.io/hosting/v1/agent/install | sudo bash -s -- ms_jt_…
   ```

3. Wait a few minutes. It says what it does, and ends with **Ready**. The server is in the console then.

- **The command is good for one server, and for an hour.** It's shown once. Three can be open at a time, and
  you can take each of them back on the same page.
- **It looks before it changes anything.** If the server doesn't fit, it says why and leaves it as it is.
- **If it breaks off later,** run the same command again. It goes on from there.
- **Every owner gets an email** when a server is connected. If it wasn't one of you, [remove it](#remove-it).
- A workspace can have 3 servers.

Do you want to read it first? `curl -4fsSL https://api.mainset.io/hosting/v1/agent/install | less` shows the script that the
command runs. It downloads the rest, and checks our signature on it.

### What it changes there

- **It installs** Docker, [gVisor](https://gvisor.dev) and three small containers of ours: one is the front door for your visitors, one
  leads them to the right app, and one is the agent, which asks mainset what to do.
- **It adds a firewall for the apps,** beside yours. It keeps your apps apart from each other, from the server and from private
  networks. It has no rules about SSH, nor about your users and their keys.
- **It turns off IPv6 and swap.** Your apps' secrets are in memory, and swap would write them to the disk.
- **It installs Ubuntu's security updates by itself.** If one needs a restart, that's at 02:00 UTC.

Leave the server to msHosting: nothing else should run there. Another firewall or another program on port 80 or 443 would keep your
visitors out.

## Run an app there

- **A new app:** choose the server under **Where it runs**.
- **One you have:** the app → **Settings** → **Where it runs**, for each environment. It moves with its next deploy, a timer with its
  next run. Until then it stays where it is.

An owner does it, and confirms it with a passkey each time, as the app's secrets go to that server.

**It runs there or nowhere.** If the server has no room, or isn't connected, a deploy waits, and [its log](./04-deploys-and-rollbacks.md)
says for what. It never goes to another server by itself.

**All copies of an app** are on one server, here too. They can also [come and go](./13-several-copies.md#more-while-its-busy) with what
the app has to do, for as long as the server has room. Together they can be as big as [the biggest size](#how-big) of one app there: with 2 GB
that's two of size XS, and with 8 GB four of size S.

### Move a live site

A domain needs [another record](#a-domain) on your own server, so there's a moment in between. Done in this order it's a short one:

1. The day before, lower the `TTL` of the domain's record to 60 seconds.
2. Set **Where it runs**, and deploy. The console now shows the new record.
3. Change the record at once. Until DNS has the new one everywhere, some visitors can't open your site. So pick a quiet hour.

The app's `mset.to` address ends once it has moved. The way back to mainset's servers goes the same way, and
[needs access](./08-access-and-limits.md).

## A domain

On your own server an app has no address on `mset.to`. **Without a domain of yours nobody can open it.**

The app → **Settings** → **Domains**: choose one of your workspace's domains or type a new one, and press
**Add domain**. The console shows two records to add at your DNS provider:

| Type | Name                          | Value                          | What it does                                                                                             |
| ---- | ----------------------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------- |
| TXT  | `_mainset-challenge.acme.com` | Your workspace's own           | Proves that the domain is yours, [once for all products](../../../../workspace/content/en/01-domains.md) |
| A    | `shop.acme.com`               | Your server's address: copy it | Leads visitors to your server                                                                            |

- **A root domain works too:** `acme.com` can have an `A` record.
- **No `AAAA` record, and no second `A` record** beside it. Some of your visitors would end up there.
- **On Cloudflare, set it to "DNS only",** the grey cloud. With the orange one we can't see that the domain leads to your server, and
  the console goes on waiting.
- **Your server gets the certificate itself,** from Let's Encrypt, and renews it. The ports 80 and 443 have to be open for that. A
  `CAA` record, if you have one, has to allow `letsencrypt.org`.

They don't count towards the domains of your access. A workspace with a server can have 20.

| The console says                           | What to do                                                                                                                                                      |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Waiting for DNS** for hours              | Compare the record with the console's, and look for a second one: `dig +short A shop.acme.com` shows one address, `dig +short AAAA shop.acme.com` shows nothing |
| **Setting up** for more than a few minutes | See if the ports 80 and 443 are open, also in your provider's firewall                                                                                          |
| That nothing proves it's yours             | The domain left your workspace: an owner removed it on the page **Domains**, or somebody else proved it. **Check again** starts over                            |

The rest is as for [any domain of yours](./11-your-own-domain.md).

## Previews

[Previews of pull requests](./15-previews.md) run where the environment does that they're copies of. For their addresses the server
needs a domain, once:

1. Add this record at your DNS provider, with your server's address:

   | Type | Name                     | Value                          |
   | ---- | ------------------------ | ------------------------------ |
   | A    | `*.previews.example.com` | Your server's address: copy it |

2. Your workspace has to have [proven the domain](../../../../workspace/content/en/01-domains.md). If it hasn't, the next step shows the record for
   that too.
3. **msHosting** → **Servers** → your server's menu → **Domain for previews**: `previews.example.com`.

A preview is then at an address such as `my-shop-pr-12-k4w7n2xb.previews.example.com`. Previews from before that get one with their
next push. Without a domain they run, and nobody can open them.

> [!IMPORTANT]
> **Take a domain you use for nothing else.** A preview runs code that nobody has reviewed yet, and it can set cookies for the
> domains above its own: under `previews.acme.com` it could set one for `acme.com`. Besides, Let's Encrypt gives a domain 50 new
> certificates a week, and each preview takes one. Your shop's would wait with them.

## What your app gets

As on mainset's servers, with these differences:

- **`HOSTING_URL`** is there only in a preview that has an address. Elsewhere, write your domain into a variable of yours.
- **The visitor's address** is in `X-Forwarded-For`, as [always](./06-network.md#requests).
- **Nothing is cached** between your visitors and your app, and nobody but your provider stops a flood of requests. An address can
  open 100 connections a second and have 500 at once.
- **What your app can call** is [the same](./06-network.md#what-an-app-can-call). So it reaches a database only at a public address: not at
  one in your provider's private network, and not on the server itself. Where your database lets in only addresses you list, add your
  server's.

## What it costs here

What runs on your server is free here. mainset keeps your images, and those have limits:

| What                         | A workspace with a server | When it's too much                                                      |
| ---------------------------- | ------------------------- | ----------------------------------------------------------------------- |
| Apps                         | 20                        | Delete one you don't need                                               |
| Stored images                | 2 GB, compressed          | [Older ones are deleted](./03-releases-from-ci.md#images) by themselves |
| Images pushed                | 6 GB a day                | It goes on after midnight UTC                                           |
| Images your servers download | 10 GB a day               | A new version waits until midnight UTC. What runs there goes on         |

If your access gives you more, you have more. Pushed and stored images take
[credit](./07-sizes-and-usage.md#this-months-usage), and nothing on your own server stops when that is used up.

## What mainset sees

Our agent calls mainset. mainset never connects to your server, and nobody at mainset can sign in there.

| mainset gets                                                                                                                                              | mainset doesn't get                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| The server's address, processor, memory and free disk                                                                                                     | Any way to sign in                          |
| How each deploy and each run went, and its log                                                                                                            | Your files, or your visitors' requests      |
| How much memory, CPU and traffic each app uses, and how many requests it gets                                                                             | What is in your databases                   |
| What an app prints, while somebody looks at its **Logs**. It stays on your server. To [your log service](./17-log-service.md) it goes straight from there | Anything about what else runs on the server |

- **Our software is root there,** as it starts and stops containers, and it updates itself. So you trust mainset with this server. That's one
  more reason to keep nothing else on it.
- **The variables and secrets of an app are kept at mainset,** as for any app, and go to your server when it starts there.
- **mainset can start and stop apps there.** It stops one that does [what isn't allowed](./09-what-isnt-allowed.md), on your own server too.
- **Each app runs in a sandbox** (gVisor), as on mainset's servers. If one is broken into, the others and the server are still behind a
  wall.

## Updates

Each night, between midnight and 08:00 UTC, the server looks for a new version of our software. It takes only one with our signature, and
never an older one. If the new one doesn't work, it goes back to the one before. Your apps and visitors don't notice. When a new version
of Docker comes with it, visitors get no answer for some seconds.

To look at once:

```sh
sudo update-hosting-server
```

A new version of Ubuntu itself, such as 26.04, doesn't come by itself, and you shouldn't install it: connect a new server, and move your
apps there.

## When it isn't connected

The agent asks mainset for work every few seconds. When it hasn't for 2 minutes, the console says **Not connected**, and after 10 the
owners get an email. They get another one when it's back.

**Your apps go on running as long as the server does,** and visitors reach them. But nothing can be deployed, stopped or changed there, no
copy comes or goes, and a timer that is due doesn't run.

1. Look at your provider if the server is on.
2. On the server, ask it what is wrong:

   ```sh
   sudo check-hosting-server
   ```

3. If the disk is full or the memory too small, make it bigger at your provider, and restart it. The console has the new size by itself.

## Remove it

1. Move the apps on it elsewhere, or stop them. That goes for timers too, also between their runs.
2. **msHosting** → **Servers** → your server's menu → **Remove**. An owner does it, with a passkey. mainset has no way to the server
   any more from then on.
3. On the server, run the command the console shows:

   ```sh
   sudo remove-hosting-server
   ```

   It asks first. Then it takes your apps, our software, Docker, gVisor and the firewall off, and turns IPv6 and swap on again. Or delete the
   server at your provider: that does it too.

**A server that is gone for good** can be removed once nobody has heard from it for 10 minutes. What ran there counts as stopped then. If it's
only cut off and still on, its apps go on running until you run the command there.

**Nothing moves by itself.** What was set to run on the server stays set, and can't start until you say in its **Settings** where it runs.

Afterwards you can connect the same server again, with a new command.

## If somebody broke into it

They can know every secret of the apps that ran there. The order matters: a server gets nothing that you change once its apps are set to
run elsewhere.

1. **Say where the apps run from now on:** each app → **Settings** → **Where it runs**, in every environment.
2. **Make new secrets,** all of them: also the passwords of your databases, and the keys you have from other companies.
3. **Deploy each app.** It starts at its new place, with the new secrets.
4. **If visitors need [a password](./15-previews.md#a-password),** choose **Get another one** now.
5. [Remove the server](#remove-it), and delete it at your provider.

Until step 3 the apps go on where they are, with the old secrets. If the server restarts meanwhile, an app with
[secret files](/en/docs/ms-secrets/guides/ms-hosting#environment-variables-or-files) may stay down: a deploy that failed says why. The next one starts it at its new place.

## When it can't be connected

| It says                                             | What to do                                                                                                                                                         |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `This command doesn't work any more`                | It's older than an hour, was used, or was taken back. Make a new one                                                                                               |
| `This server has … MB of memory`, or `of free disk` | It's too small: 2 GB and 20 GB are the least                                                                                                                       |
| `There is … on this server already`                 | Something else runs there, such as Docker. Rent a new one, or install Ubuntu again at your provider                                                                |
| `Port 80 is taken`, or `443`                        | A web server runs there. The same                                                                                                                                  |
| `This server has a firewall of its own`             | `nftables` is set up there, and ours would replace it. The same                                                                                                    |
| `The addresses 10.200.0.0/16 are in use here`       | A private network of the server has them, and msHosting needs them for your apps. Take the server out of it, or give that network other addresses at your provider |
| `This is a container`                               | Rent a virtual machine                                                                                                                                             |
| `This server has no way out over IPv4`              | It needs an [IPv4 address of its own](#what-to-rent)                                                                                                               |
| `You are logged in over IPv6`                       | It turns IPv6 off, which would cut you off. Sign in with `ssh -4`                                                                                                  |
| `This server was connected before`                  | Run `sudo remove-hosting-server` first, then the command again                                                                                                     |
| `msHosting didn't answer`                           | Nothing was changed. Run the same command again in a minute                                                                                                        |
| `Not everything is as it must be`                   | The lines above it say what. Run the same command again. If it stays, send us those lines: [contact@mainset.io](mailto:contact@mainset.io)                         |
