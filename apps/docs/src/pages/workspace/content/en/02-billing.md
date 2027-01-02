---
description: Add credit to your workspace, see what each product used and what it cost, let credit be added by itself up to a limit you set, and get your invoices.
---

# Billing

**Billing**, in the sidebar of your workspace, is where it pays mainset. You add credit first, and what your products use is taken
from it. When it's used up, what costs something stops. **You can never owe us anything.**

> [!NOTE]
> Paying opens step by step. If Billing says that it isn't available yet, your workspace works as before:
> [Access and limits](../../../ms-hosting/content/en/02-guides/08-access-and-limits.md).

> [!TIP]
> To take payments from _your_ customers, in your own app, you want [msPayments](../../../ms-payments/content/en/index.md).

## What costs something

Today only what your apps use in msHosting. msAuth, msEmail, msSecrets and msPayments are free: Billing shows what you
used of them, at €0.

**Used this month** has each product with what it used and what that cost. **See it app by app** leads to
[msHosting's own page](../../../ms-hosting/content/en/02-guides/07-sizes-and-usage.md#this-months-usage).

## Add credit

1. Your workspace → **Billing** → **Add credit**. An owner with a confirmed email address does it.
2. Choose €10, €25, €50 or €100, as far as [your limit](#how-much-you-can-add) goes.
3. You pay on the page of Stripe, our payment company. It's open for an hour. VAT comes on top there, by your address. We never see your card's
   number.
4. Your bank asks you to confirm the payment.
5. Back in the console, the credit is there within a minute. Apps that had stopped for want of it start again by
   themselves. [Free apps](../../../ms-hosting/content/en/02-guides/18-free-apps.md#when-you-add-credit) stop sleeping, and what they used before isn't
   taken from it.

You can close the browser after paying: the credit comes all the same.

**How long it lasts:** what you paid for doesn't end with the month. It's there until it's used, for as long as the
workspace is. Credit that mainset gave you is used first, and ends with its month.

### How much you can add

|                       | In the first 7 days | After that |
| --------------------- | :-----------------: | :--------: |
| At once, at most      |         €10         |    €50     |
| In 30 days, all of it |         €20         |    €100    |

The seven days begin with your first payment. The limits are there because of stolen cards: a bank says weeks later that a
payment wasn't its customer's. Do you need more? From 90 days after your first payment on it can be up to €100 at once and €500 in 30
days: write to [contact@mainset.io](mailto:contact@mainset.io).

### If it doesn't work

| Billing says                          | What to do                                                                                   |
| ------------------------------------- | -------------------------------------------------------------------------------------------- |
| Too many cards were declined          | Three in a day are the most. Try again a day later, and ask your bank why                    |
| We look at your last payment first    | A person does, usually within a working day. Your money is safe, and we write to you         |
| You have added all you can for now    | It says from when on you can add more                                                        |
| Accept msHosting's terms first        | Open them with the link there, and come back                                                 |
| The bank took a payment back          | Write to [contact@mainset.io](mailto:contact@mainset.io): nobody can add credit before that  |
| You came back, and it's still waiting | Some banks take longer. Look again later. If you were charged and get no credit, write to us |

## Automatic top-ups

They keep your apps running while you're away: when little credit is left, your card is charged for more. They are off
until you turn them on.

1. **Billing** → **Automatic top-ups** → **Set up**. Choose how much is added at a time, and the most in a month: whole euros,
   €500 at most. It takes your passkey. Nothing is charged yet.
2. Add credit once yourself, and tick **Keep this card for automatic top-ups**.

From then on:

- **Before anything stops.** The last tenth of a month's credit is [for production](#when-credit-runs-out). When less than a
  fifth of the amount is left before that, your card is charged: with €10 at a time and €50 in the month, when less than €7
  is left.
- **Credit doesn't help everywhere.** It doesn't raise
  [a limit of your own](../../../ms-hosting/content/en/02-guides/07-sizes-and-usage.md#a-limit-of-your-own), nor the month's traffic,
  and apps stop at those all the same. With a limit of your own that isn't higher than the month's credit, used part
  included, your card is charged only when less than a fifth of the amount is left in all.
- **As often as it's needed.** If once isn't enough, it's charged again about five minutes later: when you turn this on with
  most of a large month's credit used up, for example. Choose a larger amount if you don't want that.
- **Never more in a month than you set,** and never past [what you can add anyway](#how-much-you-can-add). Without VAT. A
  month begins on the 1st at midnight UTC, and what you add yourself doesn't count in it.
- **All owners get an email** each time, when it didn't work, and when one of these limits is in the way.
- **One no of the bank is enough.** Nobody tries again: the card is forgotten, and you add credit once yourself to set
  another one up.
- **After money back, it stops too.** When we send you a payment back, or your bank takes one back, the card is forgotten:
  otherwise it would be charged for the same again.
- **Only you change the amounts** while it's your card. Every owner can turn it off, at any time and without a passkey. The
  card is forgotten then.
- **When you're no owner of the workspace any more,** your card isn't charged any more.

## When credit runs out

- The owners get an email at 75 % and at 90 %, with the day it ends if you go on like that.
- At 90 % everything outside production stops, within a few minutes: `staging`, for example. The last tenth of a month's credit is
  [for production](../../../ms-hosting/content/en/02-guides/08-access-and-limits.md#with-a-tenth-left-only-production).
- At zero all your apps on mainset's servers stop, within a few minutes. Apps
  [on your own server](../../../ms-hosting/content/en/02-guides/16-own-server.md) go on.
- Was the workspace [free](../../../ms-hosting/content/en/02-guides/18-free-apps.md#when-the-credit-is-used-up) before? Then what is in free goes on for free after a minute or
  two, and sleeps while nobody visits it. The rest stays off.
- Nothing is deleted because of it for 30 days. After that stored images may be, and the owners get two emails before.
- As soon as there is credit, everything starts again by itself. What you stopped stays stopped.

## Invoices

**Billing** → **Payments** has every payment with its invoice, and the VAT on it. For a company, type its name and VAT
number on the payment page.

**For your bookkeeping,** a program can read the payments too, with [an access token](./03-access-tokens.md) of an owner:
[the reference](./billing-reference/payments.md). It can't pay, and it gets no invoice.

## Money back

Write to [contact@mainset.io](mailto:contact@mainset.io). What nobody used goes back to the card it came from.
If you [close the workspace](./04-close.md#your-credit), you don't have to write: we send it back by ourselves.

## Who can do what

|                                                                |      Owner      | Member |
| -------------------------------------------------------------- | :-------------: | :----: |
| See what is left, until when, and what each product used       |        ✓        |   ✓    |
| Add credit, see payments and invoices, turn automatic ones off |        ✓        |        |
| Turn automatic top-ups on or change them                       | ✓, with passkey |        |
