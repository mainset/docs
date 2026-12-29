---
title: Overview
description: A workspace is where your team, your domains and your products are. What belongs to the whole workspace, who can do what, and how to invite people.
---

# Your workspace

A workspace is one team's place at mainset. Everything you make is in one: your apps, your secrets, the email you
send. A person can be in several workspaces, and each has its own people.

The console is at `https://my.mainset.io/<workspace>`. Its sidebar has two kinds of things:

- **Products,** such as Hosting, Secrets and Email. Each has docs of its own.
- **What serves all products.** That's what this section is about:

| Page                       | What it's for                                                             |
| -------------------------- | ------------------------------------------------------------------------- |
| [Domains](./01-domains.md) | Prove once that a domain is yours. Then your apps and email can use it    |
| [Billing](./02-billing.md) | Add credit, see what each product used and what it cost, and get invoices |

## People

Everybody in a workspace is an owner or a member. Both see its people and work with its products.

|                                                          |         Owner          | Member |
| -------------------------------------------------------- | :--------------------: | :----: |
| See the workspace, its people, its domains               |           ✓            |   ✓    |
| Work with a product: what a member may do says its docs  |           ✓            |   ✓    |
| Add, check and remove domains                            |           ✓            |        |
| Add credit, and see payments and invoices                |           ✓            |        |
| Invite people, change roles, remove people               |           ✓            |        |
| Read the workspace's History: who did what, for 400 days |           ✓            |        |
| Leave                                                    | ✓, unless the last one |   ✓    |

**To invite somebody,** open **Members** in the console, and type their email address. They get a link that's good
for 7 days, for that address alone. Inviting, changing a role and removing somebody take your passkey.

> [!IMPORTANT]
> When somebody leaves, the workspace's API keys go on working: they belong to the workspace, not to whoever made
> them. Replace the ones that person may have a copy of. After an owner, also look through what they set up: servers
> connected to msHosting, repositories that deploy, log services, and passwords for visitors.

**History,** on the same page, says who invited, changed or removed whom, who renamed the workspace, and what was done to
its domains and its msAuth apps. It shows people's addresses beside their names, since everybody writes their own name.
