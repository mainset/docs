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

| Page                                   | What it's for                                                             |
| -------------------------------------- | ------------------------------------------------------------------------- |
| [Domains](./01-domains.md)             | Prove once that a domain is yours. Then your apps and email can use it    |
| [Billing](./02-billing.md)             | Add credit, see what each product used and what it cost, and get invoices |
| [Members](#people)                     | Invite people, say who is an owner, and see who did what                  |
| [Access tokens](./03-access-tokens.md) | Let a script or an AI agent read the workspace in your name               |
| [Settings](#name-and-url)              | Change the workspace's name and URL, or [close it](./04-close.md)         |

## People

Everybody in a workspace is an owner or a member. Both see its people and work with its products.

|                                                                                   |         Owner          | Member |
| --------------------------------------------------------------------------------- | :--------------------: | :----: |
| See the workspace, its people, its domains                                        |           ✓            |   ✓    |
| Work with a product: what a member may do says its docs                           |           ✓            |   ✓    |
| Add, check and remove domains                                                     |           ✓            |        |
| Add credit, and see payments and invoices                                         |           ✓            |        |
| Invite people, change roles, remove people                                        |           ✓            |        |
| Change its name and URL                                                           |           ✓            |        |
| [Close it](./04-close.md), and keep it after all                                  |           ✓            |        |
| Read the workspace's History: who did what, for 400 days                          |           ✓            |        |
| Make [access tokens](./03-access-tokens.md) for oneself, see them and revoke them |           ✓            |   ✓    |
| See and revoke everybody's access tokens                                          |           ✓            |        |
| Leave                                                                             | ✓, unless the last one |   ✓    |

**To invite somebody,** open **Members**, at the bottom of the sidebar, and press **Invite someone**. Type their email address, and
choose a role. They get a link that's good for 7 days, for that address alone. Your own address has to be confirmed. Inviting,
changing a role and removing somebody take your passkey. How many people there can be, and what ends an invitation:
[Members and invitations](../../../ms-secrets/content/en/02-guides/07-members-and-invitations.md).

> [!IMPORTANT]
> When somebody leaves, the workspace's API keys go on working: they belong to the workspace, not to whoever made
> them. Replace the ones that person may have a copy of. After an owner, also look through what they set up: servers
> connected to msHosting, repositories that deploy, log services, and passwords for visitors. Only their
> [access tokens](./03-access-tokens.md) stop by themselves.

**History,** on the same page, says who invited, changed or removed whom, who renamed the workspace, who made an access
token, and what was done to its domains and its msAuth apps. It shows people's addresses beside their names, since everybody
writes their own name.

## What mainset's people can see

A few of us look after workspaces: they answer your requests, and stop what [isn't allowed](../../../ms-hosting/content/en/02-guides/09-what-isnt-allowed.md).
They do it in a console of their own, with accounts of their own that belong to no workspace.

| They see                                                                                                | They don't see                                                                                   |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| The workspace's name, its owners, its apps, domains and addresses, its limits, and how much it uses     | The value of a variable, a secret or a key, and what your apps print                             |
| How many emails it sent, bounced or were marked as spam                                                 | The subject and content of an email, who it went to, and your contacts                           |
| What you asked us for, what somebody reported, and what was done in the workspace                       | Your apps' users                                                                                 |
| Of a person: their address, their workspaces and roles, when they last signed in, and how many passkeys | Their password, what their passkeys are called, and the IP address and browser of their sign-ins |

- **Each time one of us opens a workspace or a person's page, it's logged** before the page is shown.
- **Each decision takes their passkey,** and is logged with the reason. The workspace's owners get an email about an
  answer to a request, a stop, and more or less access. The product's activity shows it as done by `mainset`.

Something was decided that you don't understand, or think is wrong? Write to [contact@mainset.io](mailto:contact@mainset.io).

## Name and URL

An owner changes them in **Settings**, the last page in the sidebar. The URL has 3 to 40 lowercase letters and digits, with hyphens
between them. Links to the console with the old one stop working. Your apps, domains and keys stay as they
are.
