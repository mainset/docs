---
description: Close a workspace or delete your account yourself. What stops at once, how to undo it for 7 days, what is deleted then, what stays, and what happens to credit you didn't use.
---

# Close a workspace or your account

You do both yourself, in the console. **Everything stops at once, and is deleted 7 days later. Until then one click undoes it.**

## Close a workspace

An owner does it, with a passkey:

1. Your workspace → **Settings** → **Close this workspace**.
2. Read what you lose: how much is in each product, and what credit is left.
3. Type the workspace's name, and confirm with your passkey.

Every owner gets an email that says who closed it, when it will be deleted, and where to keep it.

> [!IMPORTANT]
> There is no download of everything yet, so save what you need **before** you close it. Afterwards you can still read everything in
> the console, but nothing connects to your databases any more, and API keys don't work.

### What stops

Within a minute or two, for as long as the workspace is closing:

| What                                                     | What happens to it                                                                              |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Apps and databases in msHosting, also on your own server | They stop, and nothing is deployed. Their data stays                                            |
| Secrets                                                  | No app and no workflow gets them. An owner can still look at one in the console                 |
| Signing in to your apps with msAuth                      | Nobody can. Users can still sign out                                                            |
| Email                                                    | Nothing is sent. The links in emails you sent before go on working, "unsubscribe" too           |
| Payments of your customers                               | Nobody can pay. Pages that were open are closed for good. Refunds that were on their way arrive |
| Your own payments to us                                  | Nobody adds credit, and automatic top-ups charge nothing                                        |
| API keys                                                 | They are refused with `403 workspace_closing`                                                   |
| [Access tokens](./03-access-tokens.md)                   | They go on reading what they could before                                                       |
| The console                                              | You can read everything you could before, and change nothing. No one new joins                  |

### Keep it after all

Every page of the workspace says that it's closing. Any owner presses **Keep this workspace** there, without a passkey. What ran before
runs again within a minute or two, and the owners get an email.

- **What was stopped before stays stopped,** such as an app that you or mainset had stopped.
- **Emails that were due while it was closing** go out if they're no more than 24 hours late. Older ones have failed: they
  are in the log.
- **A customer who had a payment page open** needs a new one. Your app makes it for the same order as usual.

### When it's deleted

After 7 days nobody can bring it back, and we can't either. The deletion takes some hours, or days while money is on its way to a
customer of yours. When all of it is gone, the owners get a last email. The people keep their accounts.

| It's deleted                                                          | It stays                                                                                                      |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Apps with their images, and databases made here                       | How much each product was used, in numbers                                                                    |
| Secrets                                                               | Who did what, for 400 days. In msHosting and msSecrets it has no end yet                                      |
| Your apps in msAuth, with all their users                             | Amounts and dates of payments, yours to us and your customers' to you: the law wants them                     |
| Domains, contacts, templates, broadcasts and emails                   | Your addresses on `mset.to`: nobody else ever gets them                                                       |
| API keys, webhooks, saved cards, and the keys to your payment gateway | What is in your own accounts, such as at Stripe, GitHub, Supabase or your DNS provider: you delete that there |

Our backups are encrypted, and lose it too, at most 30 days later.

### Your credit

- **What you paid and didn't use** goes back to the card that paid, with its VAT. A person at mainset sends it after the deletion,
  which can take a few days.
- **What mainset gave you** ends with the workspace.

## Delete your account

Your account is yours, and a workspace is its owners'. Deleting one doesn't delete the other.

1. **Account** → **Security** → **Delete my account**.
2. Type your email address, and confirm with your passkey.

For 7 days you can sign in and look around, but change nothing. The first thing you see is **Keep my account**: one click, and all is
as before. After that your account, its passkeys and its sessions are deleted, and you leave every workspace. Their other owners hear that
you left.

**If you're the only owner of a workspace,** your account can't go before it. The dialog names each one: make somebody else an
owner on its page **Members**, or close it. When your last workspace is closing, your account goes right after it.

## If something is in the way

| What you see                        | What to do                                                                                                  |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| No **Close this workspace**         | You're a member, not an owner. Ask an owner                                                                 |
| You're asked to add a passkey first | Closing takes one, so that nobody else can do it from your open browser. Add it there, and go on            |
| A product didn't answer             | You can go on. What is in it stops as soon as it's back, and is deleted like the rest                       |
| You can't sign in any more          | Write to [privacy@mainset.io](mailto:privacy@mainset.io) from the address of your account. A person does it |

To stop using one product and keep the others, delete what is in it, in the console. Nothing has to be closed for that.
