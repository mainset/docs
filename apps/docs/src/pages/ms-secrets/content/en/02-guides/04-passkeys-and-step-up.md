---
description: Passkeys and recovery codes on your mainset account, which actions ask you to confirm it's you, what's emailed, your security log, and what to do when a passkey is lost.
---

# Passkeys and step-up

Right before something sensitive, such as revealing a secret or deploying to production, mainset asks you
to **confirm it's you** with your passkey, even though you're signed in. That's a step-up: a stolen
password or session cookie alone can't reveal or redirect your secrets.

Using msSecrets at all (any change, any reveal) needs a passkey, so add one first.

## Passkeys

A passkey is a key your device keeps (Touch ID, Windows Hello, Android, iCloud Keychain, Google
Password Manager, Samsung Pass, a security key), unlocked by your fingerprint, face or device PIN.
None of those ever leaves your device: mainset gets a signature, never the key. And the browser
signs only for the real `my.mainset.io`, so a look-alike site can't phish it.

Account menu → **Security**:

- **Your first passkey** needs a recent sign-in, in the last 15 minutes: a borrowed laptop or a
  stolen cookie shouldn't be enough to take over your second factor. If the console says so, sign
  in again.
- **Another passkey, and removing one,** ask you to confirm with a passkey you already have.
- **The last passkey can't be removed**: once on, MFA stays on. To replace a device, add the new one
  first.
- Up to 20 passkeys per account. Add a second one on another device, so losing one doesn't lock you
  out.

Once you have a passkey, signing in with your password or Google asks for it too.

## Recovery codes

With your first passkey you get **10 recovery codes**, shown once, like `7k2m9-xq4ht` (in any case,
with or without the dash). Each works **once**, in place of a passkey: to sign in, or to confirm
it's you. Keep them offline: printed, or in your password manager.

**Security** → **Get new codes**, with a confirmation, replaces the whole set: the old ones stop
working.

## What asks you to confirm

A confirmation is for one kind of action, in this session, and lasts **5 minutes**: the console
asks once, and doesn't ask again for the same kind while it lasts. A product's confirmation is for
one workspace too: made in one, it never works in another.

Your role is checked first: an action your role can't do at all is refused (`403`), and never asks
for a passkey.

**msSecrets:**

| Action                                                                                       | Who    | Confirm           |
| -------------------------------------------------------------------------------------------- | ------ | ----------------- |
| See groups (secrets' names, kinds, checksums, bindings), CI access, usage, the audit log     | member | —                 |
| Check a value                                                                                | owner  | —                 |
| Reveal a value                                                                               | owner  | to view values    |
| Create, rename, delete a group; set, generate, seal, delete a secret                         | owner  | to change secrets |
| Bind a group to an environment, change how it arrives, unbind it; grant CI access, revoke it | owner  | to change secrets |

**msHosting**, for changes to environments
[for visitors](/en/docs/ms-hosting/guides/deploys-and-rollbacks#environments) (the others stay one click), and for what concerns the whole app
or workspace:

| Action                                                                                | Who           |
| ------------------------------------------------------------------------------------- | ------------- |
| Deploy, roll back, promote to one; stop or start it; run a timer now, or cancel a run | member, owner |
| Set or delete its variables, change its settings or size, add or remove a domain      | owner         |
| Connect a repository to an app, disconnect it                                         | owner         |
| Turn on previews of pull requests                                                     | owner         |
| Send what an app prints to a log service, or change its address or key                | owner         |
| Connect, create, change, attach, detach or delete a database                          | owner         |
| Connect or remove a server of your own, choose where an app runs                      | owner         |
| Delete an app, or any environment but a preview                                       | owner         |
| Ask for access, set a limit of your own for the month                                 | owner         |

**Elsewhere:**

- changing your own passkeys and recovery codes;
- [inviting people to a workspace](./07-members-and-invitations.md), changing their role, removing
  them (owners);
- removing a [domain](/en/docs/workspace/domains) that something uses (owners);
- turning on [automatic top-ups](/en/docs/workspace/billing), or changing them (owners);
- in msAuth: changing an app's settings or sign-in methods, all but its name, making a secret key, turning
  a paused app on, deleting an app or one of its users (owners);
- in msEmail: creating API keys, adding, changing or deleting a webhook, making its new secret, asking for
  production access or broadcasts, resuming a suspended key or paused sending, and sending broadcasts (owners);
- in msPayments: connecting, changing, choosing or disconnecting a gateway, sending money back, forgetting a saved card,
  making an API key, and making, changing or deleting a webhook (owners).

## What's emailed

So that if it wasn't you, you know at once, your account's email address, once it's confirmed, gets:

- a passkey added, a passkey removed;
- new recovery codes, and a recovery code used (with how many remain);
- a confirmation to change your passkeys or recovery codes;
- a confirmation **to view secret values**: to you, and to the workspace's other owners;
- a confirmation to change who is in a workspace, to change its msAuth apps, or to remove a domain in use: to its other
  owners.

Each says when (in UTC), from which browser and IP.

Every owner also gets an email when a server of the workspace joins msHosting, when what an app prints goes to a log
service or to another one, when a payment gateway or automatic top-ups change, and when an API key sends or schedules
a broadcast in msEmail.

**When there are too many in one day,** you get one that says so, and the next ones may come only tomorrow, or not at all.
Everything is written down all the same: look at your security log below, at **Members** → **History**, and at
[Activity](./06-audit-log.md) in msSecrets.

## Your security log

Account menu → **Security** → **Account activity** lists what happened to your account, newest first: sign-ins and
failed sign-ins, passkeys added and removed, recovery codes made and used, confirmations, password
resets, sessions ended, MFA resets. Each with when, the IP and the browser.

- It's written with the act itself: there's no change without its entry.
- Kept for 400 days, and nobody can change it, not even mainset's own service.
- Never a password, a code, a token or a secret.
- The browser is named from a fixed list (`Chrome on macOS`), never copied from what the request
  claimed: a failed sign-in's text is whoever tried's own words.

What happened in a workspace's msSecrets is in its [audit log](./06-audit-log.md).

## Lost a passkey

- **You have another passkey:** sign in with it, add a passkey on the new device, and remove the
  lost one.
- **You have recovery codes:** sign in with your password (or Google) and a recovery code. Add a
  passkey on your device, confirming with another recovery code, then remove the lost passkey and
  make new recovery codes.

## Lost every passkey and every recovery code

Write to [contact@mainset.io](mailto:contact@mainset.io), and ask for an **MFA reset**. Nobody can start one
from a signed-in session, so someone holding a stolen session can't either.

1. Support checks it's you, then asks for the reset. Your email address must be verified, since
   the emails below must reach you: if it isn't, reset your password first (the reset link verifies
   it).
2. At once, your account's address gets an email: who asked, when, when it takes effect, and a
   **Cancel the reset** link.
3. **72 hours later**, the reset removes every passkey and recovery code of the account, and ends
   every session and every access token. You get an email, sign in with your password (or Google)
   alone, and add a new passkey.
4. **A few minutes after that,** every owner of your workspaces gets an email with what your account set
   up there and what of it still works: API keys, webhooks and their secrets, payment gateways,
   repositories that deploy or read secrets, log services, servers, connected databases, emails that
   wait to be sent, addresses your apps trust, and the people it let in, with those they let in. It goes
   back to when you made the account, or to your last reset, and at most 400 days. Nothing of that is
   revoked, since your mail or your payments may run on it. Go through it together: if somebody else had
   one of your passkeys, what nobody knows is theirs. Revoke it. Of a workspace where you aren't an owner,
   or aren't any more, you get an email that its owners have such a list, without the list.

Nothing shortens the 72 hours: not support, not anyone. That's the protection: someone who talks
support into a reset, with a stolen password say, still has to get past 72 hours of you knowing,
with a link that cancels it in one click.

While it waits, any of these cancels it, and you get an email saying how:

- **the email's link:** it opens `https://my.mainset.io/cancel-mfa-reset?token=…`, where one
  click on **Cancel the reset** cancels it, without signing in. Opening the page alone changes
  nothing (mail scanners open links too). It works once, while the reset is pending;
- **a passkey or a recovery code:** signing in, or confirming it's you, with either. Whoever still
  has one didn't lose them all.

If you didn't ask for it, cancel it with the link and tell support. A reset cancelled by mistake is
asked for again, and waits 72 hours again. If a reset you didn't ask for went through, reset your
password.
