---
description: An app's address, what a request brings with it, why long connections are cut, cookies on mset.to, what an app can call, and when mainset updates its servers.
---

# Addresses and network

This is how it is on mainset's servers. What is different on one that you rent:
[your own server](./16-own-server.md#what-your-app-gets).

## The address

Each environment of a web service or a static site gets one, as soon as the app exists. A
[worker or a timer](./12-workers-and-timers.md) has none, and nobody can reach it.

| Environment                            | Address                                    |
| -------------------------------------- | ------------------------------------------ |
| One for visitors, such as `production` | `https://my-shop-x7k2p9qd.mset.to`         |
| Any other, such as `staging`           | `https://my-shop-staging-m3v8t1zc.mset.to` |

- **It never changes,** not even when you rename the app. Nobody else ever gets it, not even after the app is
  deleted.
- **You can't choose it.** What you can do is add [a domain of your own](./11-your-own-domain.md).
- **A name that visitors might trust** isn't in it. An app called `paypal-tools` or `login` gets
  `app-x7k2p9qd.mset.to`. That's against phishing, and goes for an environment's name too. In the console both keep
  their names.
- **Without a running app it answers 404:** before the first deploy, and while it's stopped.
- **While a [free app](./18-free-apps.md#while-it-sleeps) sleeps,** the first request waits until it's awake.
- **When the app runs and doesn't answer,** visitors get a page with status 502, "This app isn't answering".
- **When it has [as many requests open as it may](#requests-open-at-once),** the next visitor gets a 503, "This app has
  too many visitors right now".

HTTPS is there from the start, and there's nothing to set up. `http://` goes to `https://`.

## Cookies

> [!WARNING]
> Never set a cookie for `mset.to`. Other customers' apps are on that domain too, and would get it.

Leave `Domain` out, and the cookie is for your app's own address only. A name that begins with `__Host-` makes
the browser insist on it:

```
Set-Cookie: __Host-session=…; Path=/; Secure; HttpOnly; SameSite=Lax
```

It works the other way round too: another app can set a cookie for all of `mset.to`, and a visitor's browser
then sends it to yours. So don't trust a cookie only because it's there. One whose name begins with `__Host-`
can't come from another app.

## Requests

Requests come in through Cloudflare. What your app sees:

| Header              | What it says                                                                 |
| ------------------- | ---------------------------------------------------------------------------- |
| `X-Forwarded-For`   | The visitor's IP address, just the one: IPv4 or IPv6. A visitor can't set it |
| `X-Forwarded-Proto` | `https`                                                                      |
| `X-Forwarded-Host`  | The address the visitor used: your app's, or your own domain                 |

Other headers that name a visitor's address (`X-Real-IP`, `Client-IP`, `Forwarded`, `CF-…`), or another path or host than
the one that was asked for (`X-Original-URL`, `X-Rewrite-URL`, `X-Host`), are taken out, and so is every
header with an underscore in its name.

| Limit                              | How much    |
| ---------------------------------- | ----------- |
| A request's body                   | 100 MB      |
| A request's headers                | 32 KB       |
| Until your app begins its answer   | 125 seconds |
| The upload and the answer together | 10 minutes  |

- **Caching:** Cloudflare keeps what your `Cache-Control` allows it to. Without that header it keeps nothing.
- **Status codes:** a code that no standard or common server uses is answered as the first of its kind: 299
  as 200, 477 as 400.

### Requests open at once

A request is open from when it comes in until your app's whole answer has gone out. Each [copy](./13-several-copies.md) of
an app may have so many at a time, by its [size](./07-sizes-and-usage.md#sizes):

| Size       | Open at once |
| ---------- | ------------ |
| XS, S      | 500          |
| M          | 1,000        |
| L, XL, 2XL | 2,000        |

Whoever comes on top gets a 503 with `Retry-After: 30`.

- **An app that answers fast is far from it.** At 50 ms for each answer, 500 at once are 10,000 requests a second.
- **It fills up when answers take long:** a database or another service that keeps all requests waiting. Give such calls
  a time limit, so that your app answers with an error and doesn't keep the visitor.
- **A WebSocket or a stream is open for as long as the visitor is there.** So a chat on one copy of size S has room for 500
  people, less the pages they load. More copies or a larger size have room for more.

### During an attack

When somebody floods an app or our servers, Cloudflare may ask visitors to prove that they aren't a script. A
person sees its page for a few seconds. **A program that calls your API can't pass it,** and gets a 403 until the
attack is over. That can happen because of another customer's app too.

## Long connections

> [!IMPORTANT]
> A WebSocket is cut at your own deploys, when the old version ends, and 10 minutes after
> [the copy it's on](./13-several-copies.md#when-a-copy-goes) has to go. It can also happen at any other moment, though
> seldom: when another app on your server starts for the first time or stops, or when somebody changes its port or
> its number of copies. All other deploys of other customers leave it open, and so do copies that come and go by themselves.

Any other request has 10 minutes. Server-sent events, a stream or a slow download that takes longer is cut
then, and at your own deploys. So your code has to expect it:

- **Connect again by itself.** Wait a little before, and longer after each try. `EventSource` in a browser
  does it by itself. `WebSocket` doesn't.
- **Pick up where it stopped.** Let the client say what it saw last, so that nothing is lost in between.
- **For work that takes minutes,** answer at once with a job's id, and let the client ask for the result.

## What an app can call

Anything on the internet, except:

| Closed                           | Why                                                                                                                          |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Ports 25, 465 and 587            | They are for mail, and spam from one app would hurt everyone. Use a mail service's API, such as [msEmail](/en/docs/ms-email) |
| IPv6                             | Apps call over IPv4 only                                                                                                     |
| Other protocols than TCP and UDP | Only `ping` works beside them                                                                                                |
| Private and reserved addresses   | Nothing of yours is there. That's also why one app can't reach another but by its public address                             |

And within limits, for all [copies](./13-several-copies.md) of an app together:

| What             | Limit for each app                               |
| ---------------- | ------------------------------------------------ |
| Sending          | 100 Mbit/s, and with several copies 200 together |
| Sending over UDP | 10 Mbit/s                                        |
| New connections  | 100 a second, 1,000 in a burst                   |
| Open connections | 4,096                                            |
| DNS lookups      | 200 a second                                     |

An app that opens a new connection for every request gets there soon. Keep connections open and use them
again: a pool for the database, `keep-alive` for HTTP.

The addresses your app calls from are on the console's **Databases** page. Other customers' apps share them.

## When mainset updates its servers

| When (UTC)                                | What you notice                                                                                                                                                                                                                  |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 02:00, in a night when an update needs it | The server restarts. Its apps are offline for about a minute, then start again by themselves, with an empty `/tmp`. A timer's run that is under way fails, and [isn't tried again](./12-workers-and-timers.md#one-run-at-a-time) |
| Sundays at 03:30                          | For a minute or so, a workflow can't push its image. Run the job again. What runs isn't affected                                                                                                                                 |
