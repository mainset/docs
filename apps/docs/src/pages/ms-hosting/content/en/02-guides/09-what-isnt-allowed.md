---
description: What you may not run on msHosting, what happens to an app that breaks the rules, how to object, and how to report an app.
---

# What isn't allowed

Many customers' apps share `mset.to`, its servers and its addresses. One that does harm hurts the others: a
browser may then warn about all of them. So mainset stops such an app quickly.

This is the short version. What counts is the acceptable use policy:
`https://mainset.io/en/legal/acceptable-use`.

## Don't run

- **Phishing and scams:** a page that asks for somebody's password or money and pretends to be someone else.
- **Malware,** or links to it.
- **Attacks on others:** floods, scans, breaking into accounts. Don't test mainset's own systems either without
  asking us first.
- **Mining** of cryptocurrency.
- **Sexual abuse of children,** in any form.
- **Anything illegal,** or that others hold the rights to.
- **Mail straight from the app.** Its ports are closed. Send through a mail service's API, such as
  [msEmail](/en/docs/ms-email).
- **Ways around a limit or a stop,** such as a second workspace for the same app.

## What happens then

mainset takes the whole app offline, all its environments, or everything in the workspace. A person decides that,
or one of two rules:

| Rule finds                                                                                 | Why                                                     |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| Nearly all of its CPU used for many hours, with hardly a visitor in that time              | It looks like mining                                    |
| The app's address, or a page of it that was reported, on Google's lists of dangerous sites | Browsers warn about it, and soon about the whole domain |

With [free apps](./18-free-apps.md), a page on those lists stops everything in the workspace.

A person at mainset is told each time a rule stops something, and can start it again. That rule then leaves the app
alone for a week.

mainset also [looks for malware and miners](./10-security-checks.md#malware-and-miners) in the images of the apps it
runs. What that finds stops nothing by itself: a person looks at it first.

> [!TIP]
> An app that calculates for hours with hardly a visitor looks like a miner. If yours does that for a good
> reason, say so when you ask for access, or write to us before you start it.

**You're told:** the workspace's owners get an email, and the console says what was stopped, why, and whether
a person or a rule found it.

While it's stopped:

- the app can't be started, deployed to or deleted, and gets no new images;
- the workspace can't get new apps (`stopped_for_abuse`);
- your other apps go on, unless the whole workspace is stopped.

## If you think we got it wrong

Write to [abuse@mainset.io](mailto:abuse@mainset.io). Say which app it is, and what it does. A person reads
it, and can start the app again. You can also go to court.

If your app was broken into, tell us that as well, and what you did about it: a new version, new passwords,
new keys.

## Report an app

Did you find something on an `mset.to` address that shouldn't be there, or on another domain that leads to an app here?
[Report it](https://my.mainset.io/report-abuse), or write to [abuse@mainset.io](mailto:abuse@mainset.io). You
don't need an account. The form takes only addresses of apps that run here: for anything else, write to us. Tell
us:

- the whole address of the page, not only its beginning;
- what's wrong with it, and how you came across it;
- an address for our answer, if you'd like one.

Don't send us passwords or card numbers, and nobody else's data.
