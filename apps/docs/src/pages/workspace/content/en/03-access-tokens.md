---
description: Let a script or an AI agent work in your workspace with an access token of your own. How to make one, what it can and can't do, when it stops, and what to do if it leaks.
---

# Access tokens

A script or an AI agent can work in your workspace too: deploy to staging, read what an app prints, list who is in the
workspace, add up what was used. It comes in with an **access token**, which you make for it. It works in your name, and
only as far as you let it.

## Make one

You need a confirmed email address and a passkey.

1. In the console, open **Access tokens**, at the bottom of the sidebar, and press **New token**.
2. Give it a name that says where it's used, such as `Nightly report`. Choose what it may do, and how long it works.
3. Confirm with your passkey, and copy the token: it begins with `ms_pat_` and is shown **once**.

Keep it where your program reads its secrets, such as an environment variable. Then try it:

```bash
curl https://api.mainset.io/workspace/v1/workspace \
  -H "Authorization: Bearer $WORKSPACE_ACCESS_TOKEN"
```

The answer is your workspace, as JSON: this one takes **Read the workspace**. Everything else you can ask for is in four
references: [the workspace](./reference/api.md), [Billing](./billing-reference/api.md),
[msHosting](../../../ms-hosting/content/en/reference/api.md) and [msSecrets](../../../ms-secrets/content/en/reference/api.md).

**For an AI agent,** give it the token the same way, never in the chat, and an address to read:
`https://mainset.io/en/docs/ms-hosting/llms.txt`, or the same with `workspace` or `ms-secrets`.

> [!TIP]
> Make one token for each program. Then you can revoke one without stopping the others, and **Last used** tells you which of
> them you no longer need.

## What it can do

| You choose                    | In the API       | What it opens                                                                                                                                                                                                                                 | Whose token     |
| ----------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| **Read the workspace**        | `workspace:read` | The workspace, its people with their email addresses, its domains, what msAuth counted and, if you're an owner, the workspace's history                                                                                                       | Everybody's     |
| **Read msHosting**            | `hosting:read`   | Apps, environments, releases, deploys, runs, domains, databases, usage and who did what. The commands apps start with, and what their variables are called, without the values. Graphs, limits, and the known vulnerabilities of what is live | Everybody's     |
| **Read what apps print**      | `hosting:logs`   | The output of apps, and the logs of deploys and runs. Names and addresses of your users can be in there                                                                                                                                       | Everybody's     |
| **Run apps**                  | `hosting:deploy` | Outside production: deploy a release, start, stop, run a timer now, cancel a run, end a preview                                                                                                                                               | Everybody's     |
| **Change apps**               | `hosting:manage` | Outside production: make apps and environments, change their size, copies, port, health path and schedule, add and remove their domains                                                                                                       | Only an owner's |
| **Read payments**             | `billing:read`   | What the workspace paid: each payment, how much it was, how much went back and who made it. No invoice, and no card                                                                                                                           | Only an owner's |
| **Read the names of secrets** | `secrets:read`   | What the secrets in msSecrets are called, where each is used, and who changed or read one. Never a value                                                                                                                                      | Everybody's     |

Each opens only what its line says. A program that deploys and waits for the result needs **Read msHosting** too. Without
**Read what apps print** it still sees whether a deploy worked, and why not.

- **Never more than you can.** A token has your role in the workspace, as it is now. If you were an owner and are a member
  today, so is your token.
- **One workspace.** Of your other workspaces it sees nothing.
- **In production it changes nothing that is there.** An environment for visitors (`prod`) can be read. Whatever changes it takes your
  passkey, in the console: the answer is `403 passkey_required`, with the page to do it on in `details.console_url`.
- **Say where a new app runs.** Without `environments` it gets an empty `production`, and a token can't deploy there. Let your
  program name one that isn't for visitors, such as `staging`.

### What no token can do

- **Show what lets somebody in:** the value of a secret or a variable, a preview's password, another token.
- **Decide which code runs,** also outside production: add a release by hand, set a variable or a command, connect a
  repository.
- **Decide where data goes:** turn a log service on, change it or turn it off.
- **Change the workspace:** invite or remove people, prove a domain, pay, close it.

All of that is done in the console.

### What it can cost you

> [!WARNING]
> **Change apps** spends your credit: a token that has it can make apps bigger, run more copies and add
> environments, outside production. The workspace has one credit for all its apps, so such a token can use up **all of a month's
> credit but the last tenth**. That one is
> [for production](../../../ms-hosting/content/en/02-guides/08-access-and-limits.md#with-a-tenth-left-only-production), which then
> stops sooner than it would have.
> Give it only to a program you trust with that, and for a short time.

**Run apps** spends too. It starts what was stopped, at the size that an owner gave it. And it can run a timer again and
again, which costs up to what an app of that size costs that never stops.

### What it deploys

Any release that is there: one that your workflow published, and one that an owner added by hand in the console. It can't
bring a new one. GitHub Actions and GitLab CI [publish releases](../../../ms-hosting/content/en/02-guides/03-releases-from-ci.md)
without any token. Another CI can't yet.

### It isn't a key of a product

msEmail, msPayments and msAuth have [keys of their own](../../../api/content/en/index.md#keys), for your app's server.
An access token opens nothing there.

## When it stops

| What happened                                                     | The token                                                                                                                                                                        |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Its time is over: 30, 90, 180 or 365 days, as you chose           | Stops for good. Make a new one                                                                                                                                                   |
| You or an owner revoked it                                        | Stops for good, within half a minute                                                                                                                                             |
| You left the workspace, or were removed                           | Stops for good. Being invited again doesn't bring it back                                                                                                                        |
| You're [deleting your account](./04-close.md#delete-your-account) | Stops, and works again if you keep the account                                                                                                                                   |
| The workspace is [closing](./04-close.md)                         | Goes on reading, and changes nothing, until the workspace is deleted                                                                                                             |
| You set a new password, or changed your passkeys                  | Goes on. Revoke it if somebody else may have been in your account. After a new password we email you how many still work, with [a link that ends them all](#if-you-cant-sign-in) |
| You lost all your passkeys, and we removed them for you           | Stops for good, in every workspace. Make a new one                                                                                                                               |

When it has stopped, your program gets `401 invalid_token`, whatever the reason. The console tells you more: **Access tokens** marks
one whose time is over, for 30 days. One that was revoked isn't there any more: an owner finds it in **History**, with who
revoked it.

## Who sees it

- **You** see your own tokens: what each may do, when it was last used and when it ends. Never the token itself.
  When one is made in your name, you get an email.
- **The owners** see everybody's, and can revoke any of them. They also get an email when somebody makes one. After ten
  in a day, one more says that there are others.
- **History,** on the page **Members**, tells the owners who made or revoked which one, by its last four characters.

## If it leaked

It was in a repository, a chat or a log? Then somebody else may have it.

1. **Revoke it:** **Access tokens** → **Revoke**. It takes no passkey, and the token stops within half a minute.
2. Make a new one, and give it to your program.
3. Look at what it could read, in [the table above](#what-it-can-do). Whoever had it may know that.
4. Could it deploy or manage apps? Look at what was done with it: **msHosting** → **Activity** says
   "with an access token" there. Check the sizes and the copies outside production too.

### If you can't sign in

Somebody was in your account, and now you can't get in to revoke their token? You don't have to. Two of our emails have a link
that revokes **all your access tokens, in every workspace**: the one about a new token, and the one after a new password.

- It opens a page with one button, and asks for no password and no passkey.
- It works once, for 30 days. It only takes access away: nobody can sign in with it.
- Your programs stop too. Make new tokens for them when you're back in.

No such email? Set a new password once more, with **Forgot your password?**: the email after it has a new link. An owner of the
workspace can revoke your tokens in the console too, one by one.

The beginning, `ms_pat_`, lets secret scanners find one in your code.

## Limits

| What                                                                                  | Limit                                     |
| ------------------------------------------------------------------------------------- | ----------------------------------------- |
| Tokens that work, for you in a workspace                                              | 20                                        |
| New tokens                                                                            | 30 a day                                  |
| Requests with one token                                                               | 600 a minute                              |
| Changes at msHosting, yours in the console and your tokens' together                  | 120 in 15 minutes                         |
| Requests to msHosting and msSecrets at the same moment, yours and your tokens'        | 3. Some more wait for their turn          |
| Reading what apps print, the whole workspace together and **Logs** in the console too | 300 times in 15 minutes, and 500 MB a day |
| Wrong tokens from one address                                                         | 30 a minute                               |

Above it, the answer is a `429`, with `Retry-After` in seconds. For the 21st token the console says that you have
20 already: revoke one first.
