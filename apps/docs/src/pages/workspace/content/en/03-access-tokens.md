---
description: Let a script or an AI agent read your workspace with an access token of your own. How to make one, what it can and can't do, when it stops, and what to do if it leaks.
---

# Access tokens

A script or an AI agent can work in your workspace too: list who is in it, check a domain, add up what was used. It comes
in with an **access token**, which you make for it. It works in your name, and only as far as you let it.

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

The answer is your workspace, as JSON. Everything else you can ask for is in the [API reference](./reference/api.md).

**For an AI agent,** give it the token the same way, never in the chat, and this address to read:
`https://mainset.io/en/docs/workspace/llms.txt`.

> [!TIP]
> Make one token for each program. Then you can revoke one without stopping the others, and **Last used** tells you which of
> them you no longer need.

## What it can do

| You choose             | In the API       | What it opens                                                                                                                           |
| ---------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **Read the workspace** | `workspace:read` | The workspace, its people with their email addresses, its domains, what msAuth counted and, if you're an owner, the workspace's history |

- **Never more than you can.** A token has your role in the workspace, as it is now. If you were an owner and are a member
  today, so is your token.
- **One workspace.** Of your other workspaces it sees nothing.
- **It changes nothing.** Inviting people, adding a domain or closing the workspace is done in the console.

It isn't a key of a product. msEmail, msPayments and msAuth have [keys of their own](../../../api/content/en/index.md#keys), for
your app's server.

## When it stops

| What happened                                                     | The token                                                                                                                                                                        |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Its time is over: 30, 90, 180 or 365 days, as you chose           | Stops for good. Make a new one                                                                                                                                                   |
| You or an owner revoked it                                        | Stops for good, within half a minute                                                                                                                                             |
| You left the workspace, or were removed                           | Stops for good. Being invited again doesn't bring it back                                                                                                                        |
| You're [deleting your account](./04-close.md#delete-your-account) | Stops, and works again if you keep the account                                                                                                                                   |
| The workspace is [closing](./04-close.md)                         | Goes on reading, until the workspace is deleted                                                                                                                                  |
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

| What                                     | Limit        |
| ---------------------------------------- | ------------ |
| Tokens that work, for you in a workspace | 20           |
| New tokens                               | 30 a day     |
| Requests with one token                  | 600 a minute |
| Wrong tokens from one address            | 30 a minute  |

Above it, the answer is `429 too_many_requests`, with `Retry-After` in seconds. For the 21st token the console says that you have
20 already: revoke one first.
