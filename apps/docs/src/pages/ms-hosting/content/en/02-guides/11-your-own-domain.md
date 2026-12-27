---
description: Give an app a domain you have, such as shop.acme.com. The DNS record to add, root domains and Cloudflare, moving a live site, and what to do when a domain stops working.
---

# Your own domain

Every environment of a web service or a static site has an address on `mset.to`. You can also give it a domain you have, such as
`shop.acme.com`. mainset gets its certificate and renews it. The `mset.to` address goes on working beside it.

This page is for apps on mainset's servers. On [a server of your own](./16-own-server.md#a-domain) a domain needs another record.

## Add a domain

You need access to where the domain's DNS is managed. That's usually where you bought it.

1. In the console, open **Hosting**, your app, then **Settings** → **Domains**. Type the domain, and press
   **Add domain**.
2. The console shows a DNS record. Add it at your DNS provider:

   | Type  | Name            | Value                      |
   | ----- | --------------- | -------------------------- |
   | CNAME | `shop.acme.com` | `my-shop-x7k2p9qd.mset.to` |

   The value is your own app's address: copy it from the console. Some providers add your domain to the name by
   themselves. There, type only `shop`.

3. Wait until the console says **Working**. DNS can take from a few minutes to a few hours, and the certificate a
   few minutes more. We look for the record by ourselves, for 7 days. **Check again** looks at once.

That's all: `https://shop.acme.com` is your app. No new deploy is needed.

> [!IMPORTANT]
> Keep the record. It isn't only for the beginning: the domain works for as long as the record is there.

## A root domain

`acme.com`, with nothing in front, can't have a CNAME record: DNS itself doesn't allow it. There are two ways:

- **Use `www.acme.com`** instead, and let your DNS provider send `acme.com` there. Many call that a redirect or
  forwarding. It works everywhere.
- **Use a record that does the same as a CNAME,** if your provider has one: `ALIAS`, `ANAME` or "CNAME
  flattening". Give it the same value. We can't see from outside where such a record leads, so add a second
  one that says it's yours:

  | Type | Name                | Value                      |
  | ---- | ------------------- | -------------------------- |
  | TXT  | `_mainset.acme.com` | `my-shop-x7k2p9qd.mset.to` |

An `A` record with an IP address doesn't work.

## A domain that is on Cloudflare

Set the record to **DNS only**, the grey cloud. With the orange one, Cloudflare hides where the record leads,
and the console goes on waiting. If you need the orange cloud, add the TXT record from above as well.

## Moving a live site here

Done in this order, visitors notice little:

1. Deploy the app, and look at it on its `mset.to` address.
2. The day before, lower the `TTL` of the domain's record to 5 minutes, so that the change is seen soon.
3. Add the domain in the console.
4. Change the record.

The certificate is made only after the record has changed. For those few minutes some visitors may see an error
instead of your site. Pick a quiet hour.

## Moving it to another app

Add the domain at the new app, and change the record to that app's address. The record decides where the domain
leads. The old app's entry turns to **Not working** by itself: remove it there. It works the same way between two
environments, and between two workspaces.

## What your app sees

A request for `https://shop.acme.com` comes with that name in `Host` and in `X-Forwarded-Host`. So if your app
makes links to itself, or keeps a list of hosts it accepts, add the new name there. A sign-in through Google
or GitHub needs it too, in the list of return addresses.

To have one address only, let the app send visitors from the other one:

```js
app.use((req, res, next) => {
  if (req.hostname.endsWith('.mset.to')) {
    return res.redirect(301, `https://shop.acme.com${req.originalUrl}`);
  }
  next();
});
```

Leave the path of your [health check](./01-web-services.md#the-health-check) out of that.

On your own domain, a cookie is yours alone. On `mset.to` it takes
[some care](./06-network.md#cookies).

## When it doesn't work

| The console says                     | What it means, and what to do                                                                                                                                        |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Waiting for DNS**                  | We don't see the record yet, or it leads elsewhere. After a few hours, compare it with the console's, letter by letter                                               |
| **Setting up**                       | The record is right, and the certificate is on its way. Usually a few minutes                                                                                        |
| **Stopped working**                  | It worked, and now the record is gone or leads elsewhere. Put it back. After 3 days we stop looking                                                                  |
| **Not working**                      | We stopped looking: the record never came, or was gone for 3 days. The owners get an email. Set the record right, then press **Check again**                         |
| **Not working**, about a certificate | Your DNS may have a `CAA` record, which says who may make certificates for the domain. Allow `letsencrypt.org`, `pki.goog` and `ssl.com` there, or remove the record |

See what the world sees, in a terminal:

```sh
dig +short CNAME shop.acme.com
# my-shop-x7k2p9qd.mset.to.
```

## Good to know

- **How many:** 3 in a workspace at first, for all its apps together ([limits](./08-access-and-limits.md#what-you-get)).
  They cost nothing.
- **Who:** only an owner adds and removes them. In an environment for visitors the console asks for your passkey.
- **One name each.** `acme.com` and `www.acme.com` are two domains. A wildcard (`*.acme.com`) isn't possible.
- **While the app is stopped,** its domains answer 404, as its own address does.
- **Removing one** takes it off within seconds. Remove the DNS record too.
