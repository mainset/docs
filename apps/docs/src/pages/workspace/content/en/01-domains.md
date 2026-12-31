---
description: Add a domain to your workspace once and prove that it's yours with one DNS record. Then your apps and your email can use it, and every name below it.
---

# Domains

You prove once that `acme.com` is yours. From then on every product of your workspace can use it: an app on
`shop.acme.com`, email from `hello@acme.com`. Nobody else at mainset can.

## Add a domain

You need access to where the domain's DNS is managed. That's usually where you bought it.

1. In the console, open **Domains** and press **Add domain**. Type only the name, such as `acme.com`.
2. The console shows one DNS record. Add it at your DNS provider:

   | Type | Name                          | Value                         |
   | ---- | ----------------------------- | ----------------------------- |
   | TXT  | `_mainset-challenge.acme.com` | Your own value: copy it there |

   Some providers add your domain to the name by themselves. There, type only `_mainset-challenge`.

3. Wait until the console says **Verified**. It often takes a few minutes, sometimes a few hours. We look for the
   record by ourselves, for 7 days. **Check now** looks at once.

**You can also start in a product.** Type a new domain where it asks for one ("Another domain…", if your workspace has some
already). It's then added here too, and its record is shown first, above the product's own.

> [!IMPORTANT]
> Keep the record. We look for it every day: it says that the domain is still yours.

## Use it

A verified domain has two buttons, for owners. Each opens the product with the domain chosen, and nothing changes until you
confirm it there:

- **Use for email** sets it up in [msEmail](../../../ms-email/content/en/02-guides/01-domains.md), so that you can send from
  it. The button is gone once you do.
- **Use for an app** asks which app it's for, and opens the domains of [that app](../../../ms-hosting/content/en/02-guides/11-your-own-domain.md).

Or start there: both products list the domains of your workspace. You choose one and type what goes in front of it, such
as `shop` for `shop.acme.com`.

**Used by** says what uses the domain now. Each is a link into its product:

- **Working:** the domain is set up. Email can go from there, links in your email lead there, or it leads to the app.
- **Not working,** next to email: its DNS records aren't all there. The domain's page in msEmail says which.
- **Nothing, next to an app:** the domain is still being set up, or it stopped working. The app's settings say why.

## What it covers

- **The name and every name below it.** With `acme.com` you have `shop.acme.com` and `mail.eu.acme.com` too. So add the
  domain you bought, not each name.
- **Only whose it is.** The record brings no visitor to your app, and sends no email. Each product shows the records it
  needs for that: [an app](../../../ms-hosting/content/en/02-guides/11-your-own-domain.md),
  [email](../../../ms-email/content/en/02-guides/01-domains.md).
- **One name is one product's.** Your email's bounces come back to `send.acme.com`, so no app can be there.

## What the console says

| State                  | What it means, and what to do                                                                                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Waiting for DNS**    | We don't see the record yet. After a few hours, compare it with the console's, letter by letter                                                                                      |
| **Record not found**   | We looked for 7 days and stopped. Add the record, then press **Check now**                                                                                                           |
| **Verified**           | It's yours, and your products can use it                                                                                                                                             |
| **Record is gone**     | The record isn't there any more. Everything works for 3 days from then. Put it back: the console says until when                                                                     |
| **No longer verified** | Gone for more than 3 days. No email goes from the domain, and nothing new can use it. Your apps go on, until somebody else proves that it's theirs. Put it back, and all works again |
| **Being removed**      | Your products are letting go of it. That takes a minute or two                                                                                                                       |

While it's gone we look for it every hour. The owners get an email when the record goes, another one after 3 days, and one more
if somebody else then gets the domain.

See what the world sees, in a terminal:

```sh
dig +short TXT _mainset-challenge.acme.com
```

**The record is there, and it still says "Waiting for DNS"?** Another workspace may have the domain: one of a colleague,
or of the domain's last owner. Whoever's record is in the DNS keeps it. Look for a second `_mainset-challenge` record and
delete it. 3 days later the domain is yours.

## When a domain changes hands

- **You sell it,** or let it expire. The next owner gets the name and nothing else. Your apps, API keys, emails and logs
  stay with you.
- **You buy one that somebody used here before.** Add it, and set your record. Theirs has to be gone for 3 days, then
  it's yours.
- **You move it to another workspace of yours.** Remove it in the first one, and add it in the other. It gets a new
  record there.

## Remove a domain

**Only its email, or only one app?** Then don't remove it here: stop it in msEmail, or in the app's settings. The domain
stays in your workspace.

To give up all of it, open **Domains**, the domain, **Remove**. If something uses it, the console shows what stops and asks
for your passkey:

- **Email:** nothing is sent from there any more, and links in emails that lead there stop working.
- **Apps:** nobody can open them there. Their other addresses go on.

The apps, API keys, emails and logs stay. Delete the DNS record too. To have the domain back, add it again: it gets a
new record.

## Good to know

- **Who:** only an owner adds, checks and removes domains, and needs a confirmed email address to add one. We write there when
  something is wrong with it. A `full` API key of [msEmail](../../../ms-email/content/en/02-guides/01-domains.md) can add one too.
- **How many:** 50 in a workspace. They cost nothing.
- **Endings that many share,** such as `co.uk` or `github.io`, can't be added: only a whole name below one, such as
  `acme.co.uk`.
