---
title: Overview
description: A workspace is where your team, your domains and your products are. What belongs to the whole workspace, who can do what, and how to invite people.
---

# Your workspace

A workspace is one team's place at mainset. Everything you make is in one: your apps, your secrets, the email you
send. A person can be in several workspaces, and each has its own people.

The console is at `https://my.mainset.io/w/<workspace>`. Its sidebar has two kinds of things:

- **Products:** a page with a card for each, such as msHosting, msSecrets and msEmail. Each has docs of its own.
- **What serves all products.** That's what this section is about:

| Page                       | What it's for                                                             |
| -------------------------- | ------------------------------------------------------------------------- |
| [Domains](./01-domains.md) | Prove once that a domain is yours. Then your apps and email can use it    |
| [Billing](./02-billing.md) | Add credit, see what each product used and what it cost, and get invoices |
| [Members](#people)         | Invite people, say who is an owner, and see who did what                  |
| [Settings](#name-and-url)  | Change the workspace's name and URL, or [close it](./03-close.md)         |

## People

Everybody in a workspace is an owner or a member. Both see its people and work with its products.

|                                                          |         Owner          | Member |
| -------------------------------------------------------- | :--------------------: | :----: |
| See the workspace, its people, its domains               |           ✓            |   ✓    |
| Work with a product: what a member may do says its docs  |           ✓            |   ✓    |
| Add, check and remove domains                            |           ✓            |        |
| Add credit, and see payments and invoices                |           ✓            |        |
| Invite people, change roles, remove people               |           ✓            |        |
| Change its name and URL                                  |           ✓            |        |
| [Close it](./03-close.md), and keep it after all         |           ✓            |        |
| Read the workspace's History: who did what, for 400 days |           ✓            |        |
| Leave                                                    | ✓, unless the last one |   ✓    |

**To invite somebody,** open **Members**, at the bottom of the sidebar, and press **Invite someone**. Type their email address, and
choose a role. They get a link that's good for 7 days, for that address alone. Your own address has to be confirmed. Inviting,
changing a role and removing somebody take your passkey. How many people there can be, and what ends an invitation:
[Members and invitations](../../../ms-secrets/content/en/02-guides/07-members-and-invitations.md).

> [!IMPORTANT]
> When somebody leaves, the workspace's API keys go on working: they belong to the workspace, not to whoever made
> them. Replace the ones that person may have a copy of. After an owner, also look through what they set up: servers
> connected to msHosting, repositories that deploy, log services, and passwords for visitors.

**History,** on the same page, says who invited, changed or removed whom, who renamed the workspace, and what was done to
its domains and its msAuth apps. It shows people's addresses beside their names, since everybody writes their own name.

## Name and URL

An owner changes them in **Settings**, the last page in the sidebar. The URL has 3 to 40 lowercase letters and digits, with hyphens
between them. Links to the console with the old one stop working. Your apps, domains and keys stay as they
are.
