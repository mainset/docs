---
description: Send what your app prints to Grafana Cloud, Datadog, Axiom or any other log service. What to put in for each, what arrives there and what doesn't, what to do when nothing arrives, and how to turn it off when a key has leaked.
---

# A log service of your own

What your app prints is in the console [for 7 days](./01-web-services.md#what-your-app-prints). If you have a log service already, each
line can go there too, beside everything else you watch: [Grafana Cloud](#grafana-cloud), [Datadog](#datadog), [Axiom](#axiom), or
[any other](#another-one) that takes OpenTelemetry's logs over HTTP.

Your app stays as it is: it goes on printing. Web services, workers and timers can have it, for visitors or for trying things. A static
site runs nothing, so it prints nothing.

## Turn it on

An owner does it, with a confirmed email and a passkey, for each environment of its own:

1. At your log service, get [the address and the key](#what-to-put-in).
2. The app → the environment → **Settings** → **Log service** → **Turn on**.
3. Fill in the address and the headers. The key goes into a header.
4. Wait for up to a minute. A line of ours goes first, `[mainset] msHosting sends what my-shop / production prints here`, and
   the page says whether the service took it. So you know that it works, also for an app that prints only at night.

Every owner of the workspace gets an email about it, and again when somebody changes the address or the key. If you get one and nobody of you
did it, [turn it off](#turn-it-off), and look in **Activity** who it was.

> [!IMPORTANT]
> **Everything the app prints goes there from then on.** If it prints what your visitors type, the log service has that too.

## What to put in

**The address** is the whole one for logs. We add nothing to it, and most end in `/v1/logs`. It begins with `https://`, and leads to a
server that the internet can reach over IPv4. A name or a password in front of the host isn't allowed: that's what the headers are for.

**The headers** are what the service knows you by. You can have up to 5. `Authorization` is there from the start, as most services
want that one. If yours wants another, change its name.

Nobody can read the address and the headers' values afterwards, not even you. The page shows only the host and the headers' names.

What follows is from each service's own docs, in December 2026. If they say something else today, go by them.

### Grafana Cloud

| Field           | What to put in                                                                                                                   |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Address         | The OTLP endpoint of your stack, and `/v1/logs` after it, such as `https://otlp-gateway-prod-us-east-0.grafana.net/otlp/v1/logs` |
| `Authorization` | `Basic`, a space, and a long word that Grafana makes for you                                                                     |

1. In Grafana Cloud, open your stack, and choose **Configure** on the **OpenTelemetry** tile.
2. Generate a token there.
3. The page then shows some environment variables. Take both values from them:
   - `OTEL_EXPORTER_OTLP_ENDPOINT` is the address. Write `/v1/logs` after it.
   - `OTEL_EXPORTER_OTLP_HEADERS` has the header. Take what comes after `Authorization=`. If it begins with `Basic%20`, write a space
     instead of the `%20`.

If you'd rather make the token yourself, it needs the permission `logs:write`. The long word is your OpenTelemetry instance ID and the token
with a colon between them, in Base64:

```bash
printf '%s' '<instance ID>:<token>' | base64 | tr -d '\n'
```

At Grafana: [Send data to the OTLP endpoint](https://grafana.com/docs/grafana-cloud/send-data/otlp/send-data-otlp/).

### Datadog

| Field        | What to put in                                                                           |
| ------------ | ---------------------------------------------------------------------------------------- |
| Address      | `https://otlp.<your site>/v1/logs`                                                       |
| `dd-api-key` | An API key of yours, with nothing before it. Change the name of the first header to this |

Your site depends on where your Datadog account is. The address of Datadog in your browser tells you:

| You sign in at      | Address for logs                         |
| ------------------- | ---------------------------------------- |
| `app.datadoghq.com` | `https://otlp.datadoghq.com/v1/logs`     |
| `us3.datadoghq.com` | `https://otlp.us3.datadoghq.com/v1/logs` |
| `us5.datadoghq.com` | `https://otlp.us5.datadoghq.com/v1/logs` |
| `app.datadoghq.eu`  | `https://otlp.datadoghq.eu/v1/logs`      |
| `ap1.datadoghq.com` | `https://otlp.ap1.datadoghq.com/v1/logs` |
| `ap2.datadoghq.com` | `https://otlp.ap2.datadoghq.com/v1/logs` |
| `uk1.datadoghq.com` | `https://otlp.uk1.datadoghq.com/v1/logs` |

Datadog answers `403` to a wrong address too. If you're sure of the key, look at the site again.

At Datadog: [OTLP logs intake](https://docs.datadoghq.com/opentelemetry/setup/otlp_ingest/logs/), and
[all sites](https://docs.datadoghq.com/getting_started/site/).

### Axiom

| Field             | What to put in                                                                                     |
| ----------------- | -------------------------------------------------------------------------------------------------- |
| Address           | `https://us-east-1.aws.edge.axiom.co/v1/logs`, or `https://eu-central-1.aws.edge.axiom.co/v1/logs` |
| `Authorization`   | `Bearer`, a space, and an API token that may ingest into the dataset                               |
| `X-Axiom-Dataset` | The name of the dataset. Choose **Add a header** for it                                            |

- **The dataset** has to be there first, of the kind **Events**.
- **Which address:** the one of the edge deployment that the dataset was made in. Axiom shows the usual one of your organization in
  **Settings** → **General**.

At Axiom: [Send OpenTelemetry data](https://axiom.co/docs/send-data/opentelemetry), and
[edge deployments](https://axiom.co/docs/reference/edge-deployments).

### Another one

Look in its docs for **OTLP over HTTP**. It has to take protobuf, as the services above do. A
[Collector](https://opentelemetry.io/docs/collector/) of your own works too, on a public address with `https` and a certificate
that browsers trust. An app that runs on mainset can't be one: its address is refused.

## What arrives

The same lines as in **Logs**, some seconds after they were printed. They go straight from the server that your app runs on. With each of
them:

| Attribute                     | What it says                                                                                             |
| ----------------------------- | -------------------------------------------------------------------------------------------------------- |
| `service.name`                | The app                                                                                                  |
| `deployment.environment.name` | The environment                                                                                          |
| `service.version`             | The commit that the version was built from                                                               |
| `service.instance.id`         | The deploy, or the timer's run, and the number of the copy                                               |
| `log.iostream`                | `stdout` or `stderr`                                                                                     |
| `mainset.note`                | Only in lines of ours. They begin with `[mainset]`, and say, for example, that the app was started again |

- **Your secrets are taken out first,** [as in the console](./01-web-services.md#what-your-app-prints).
- **It's traffic of your app,** and [counts as such](./07-sizes-and-usage.md#this-months-usage). On
  [your own server](./16-own-server.md#what-it-costs-here) it takes none.

What isn't sent:

- what was printed before you turned it on;
- what [previews](./15-previews.md) print;
- what a release command prints. That's in the [deploy's log](./04-deploys-and-rollbacks.md).

## When nothing arrives

The app → the environment → **Settings** → **Log service** says what the service answered. Everyone in the workspace can see it.

| It says                                            | What to do                                                                                                                                                                               |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **The log service refuses the key** (401, 403)     | The key is wrong or has expired, or it may not write logs. Some services say this for a wrong address too. **Change** both, or put the key right at the service and choose **Try again** |
| **The log service takes no lines at this address** | Mostly `/v1/logs` is missing at the end, or it's the address for something else than logs                                                                                                |
| **Nothing can be sent to this address**            | Its name leads to a private network. Give one that the internet can reach                                                                                                                |
| **The log service takes no lines right now**       | Nothing at first: we try again by ourselves, at least every 5 minutes. If it stays like this, look at the service                                                                        |
| **Waiting until … starts**                         | It was never deployed, it's stopped, or it's set to run on another server and isn't there yet. Nothing is sent until its next deploy, start or run                                       |
| **The server of … doesn't answer**                 | Choose **Try again** in a few minutes. If it's [your own server](./16-own-server.md#when-it-isnt-connected), see that it's on                                                            |

**The owners get an email** when only they can help: the key or the address is refused, for 5 minutes without a break. It's one for each
time that it stops working, and 3 a day at most for an environment.

**The lines wait meanwhile,** on the server that the app runs on: the newest 50 MB of the environment, for 7 days at most. They're sent as soon
as it works, also with another key or address. 50 MB is about an hour of an app that prints 100 lines a second. If more has to wait, the
oldest are lost. The page then says about how many: **Lost**.

**When the app moves to another server,** the one before sends what it has until the app is removed there, a few minutes later. What
the log service hasn't taken by then is lost. So if lines are waiting, put that right before you move.

**Refused** on the page are lines that the service wouldn't take, though it took the others. They aren't sent again.

## Another key or address

Choose **Change**, and give all of it again, even if only the key is new. What waits is sent with the new one. Make the new key first, and
revoke the old one once the page says that it works.

**A new key goes only to the server that the app is [set to run on](./16-own-server.md#run-an-app-there).** So if you don't trust a server of
yours any more, first set the app to run elsewhere, then give the new key and revoke the old one. Nothing is sent from then until the app's next
deploy, and what it prints meanwhile isn't sent later. So deploy soon after.

Turning it on, changing it and trying again: 10 times an hour, all together, for each environment.

## Turn it off

An owner chooses **Turn off**. It takes no passkey, and works however often something was changed before.

mainset deletes the address and the key at once. Your app's server stops within a minute, and until then lines may still leave. The page
says when it has stopped. If the server can't be reached, it stops by itself an hour after it last heard from us. What still waited isn't sent.
What the log service has, it keeps.

> [!IMPORTANT]
> **If somebody else has the key, revoke it at the log service.** That's the sure way: then it's
> worth nothing, wherever it is.

It turns itself off when no owner of the workspace has a confirmed email any more.
