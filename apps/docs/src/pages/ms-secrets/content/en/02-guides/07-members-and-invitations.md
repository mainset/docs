---
description: Invite people to a workspace, what owners and members can do, change a role, remove someone or leave, and what each of these emails to whom.
---

# Members and invitations

A workspace starts with you, its **owner**. Everyone else joins by an invitation, and is in every
product of the workspace with the same role.

|                                                                          | Owner | Member |
| ------------------------------------------------------------------------ | :---: | :----: |
| Open the workspace, see who is in it                                     |   ✓   |   ✓    |
| Work with a product (each says what a member may do)                     |   ✓   |   ✓    |
| Invite people, change roles, remove people, read the workspace's history |   ✓   |        |
| Leave                                                                    |   ✓   |   ✓    |

An owner can do everything, removing you included: make one only of someone you trust with all of it.

## Invite someone

The workspace → **Members** → **Invite someone**: their email address, and a role. mainset asks you
to [confirm it's you](./04-passkeys-and-step-up.md), then emails them a link.

- **The link is good for 7 days, once,** and only for an account with that address. Forwarded, it
  does nothing for anyone else.
- **They need that address confirmed** before they can join. Someone new creates an account, opens
  the link in the confirmation email, then opens the invitation again.
- **Send again** makes a new link, and the old one stops working. **Withdraw** ends the invitation.
- **An invitation lasts only while whoever sent it is an owner.** When they leave, are removed or
  become a member, the ones they sent stop working.

Your own address has to be confirmed too: the person you invite sees it.

| Limit                             |                                                |
| --------------------------------- | ---------------------------------------------- |
| Members per workspace             | 50                                             |
| Pending invitations               | 50 per workspace                               |
| Workspaces you can be in          | 10                                             |
| Invitations sent                  | 20 a day per workspace, 50 a day per person    |
| Invitations to one address        | 3 a week from one workspace, 5 a week from all |
| Roles changed, and people removed | 50 a day per person                            |

## Change a role, remove someone, leave

- **Changing a role and removing someone** ask an owner to confirm it's them. **Leaving** doesn't:
  it gives nobody anything.
- **It counts within 30 seconds** in every product, even for someone who confirmed it's them a
  moment ago.
- **A workspace always keeps an owner.** To leave as the last one, make someone else an owner first.

> [!WARNING]
> API keys belong to the workspace, not to the person who made them. They keep working when that
> person goes, so replace any they may have a copy of: msAuth's secret keys, the API keys of msEmail and
> msPayments, and what your CI uses.
>
> After an owner, also look through what they set up: GitHub repositories that deploy or fetch secrets,
> servers connected to msHosting, log services, webhooks, payment gateways, and passwords for visitors.

## Who hears of it

| What happened                                        | The person | The other owners |
| ---------------------------------------------------- | :--------: | :--------------: |
| An owner confirmed it's them, to change who is in it |            |        ✓         |
| Someone joined                                       |            |        ✓         |
| A role changed                                       |     ✓      |        ✓         |
| Someone was removed, or left                         |     ✓      |        ✓         |

By email, to confirmed addresses. **Members** → **History** shows it all to every owner, for 400 days:
who did what, and when.

## Close a workspace, or your account

An owner closes the workspace in its **Settings**, and everybody deletes their own account under **Account** → **Security**. Both
can be undone for 7 days: [Close a workspace or your account](../../../../workspace/content/en/03-close.md).
