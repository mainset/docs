---
description: Every change, reveal, check and CI fetch in msSecrets is in your workspace's audit log - who, when, from where, never a value - and the log can't be rewritten unnoticed.
---

# Audit log

Every change in msSecrets, and every read of a value, is in your workspace's audit log, written
together with the act itself: neither exists without the other. Every member of the workspace can
read it in the console, under msSecrets → **Activity**, newest first.

## What's recorded

| Action                                        | When                                                                                                                                       |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `secret_group.create`, `.update`, `.delete`   | A group was created, renamed or given a new description, deleted                                                                           |
| `secret.set`, `.generate`, `.seal`, `.delete` | A secret changed: its name and version, never its value                                                                                    |
| `secret.reveal`                               | A person read a value                                                                                                                      |
| `secret.check`                                | A person checked a value, and whether it matched                                                                                           |
| `secret_group.bind`, `.unbind`                | A group was bound to an msHosting environment, or unbound                                                                                  |
| `secret_group.binding_update`                 | An environment now gets the group's secrets another way: as variables, or as files                                                         |
| `secret_group.ci_access.grant`, `.revoke`     | CI access was granted, or removed: by an owner, or by msSecrets [when somebody took the account over](./03-github-actions.md#grant-access) |
| `secret_group.ci_fetch`                       | A CI run fetched the group                                                                                                                 |
| `secret_group.ci_fetch_denied`                | A CI run was refused, and which check refused it                                                                                           |
| `secret_variables.move`                       | mainset's operators moved an app's secret variables into a group                                                                           |

**Activity** says it in words, and shows of each entry when it was, the group and the secret, and who:

- **you, or "A workspace member".** It doesn't say which one. For a reveal, the
  [email about it](./01-groups-and-secrets.md#reveal-a-value) does;
- **a CI run:** its repository, GitHub environment and ref.

The entry itself keeps more: the person's account, or the run (`github:<owner>/<repo>#<run>`) with its commit, workflow
and event, and the request's id, IP and user agent. **Never a value.**

A refused CI run gets one answer for every reason, `403 ci_access_denied`; the audit log is where
you see which part didn't match, or that no owner has a confirmed email
(`owner_email_not_verified`). Only a run that may fetch hears the reason when the workspace is
[closing](../../../../workspace/content/en/04-close.md#keep-it-after-all): `403 workspace_closing`.

Up to 100 refused runs per group an hour are recorded: a group's id is in your workflow files,
public ones too, so anyone could send runs that are refused. The first one past that says until
when the next aren't recorded. Your own runs that fetch are always recorded.

msHosting's own changes (apps, deploys, variables) are in msHosting's Activity, not here.

## It can't be rewritten unnoticed

- **Append-only.** Entries are only ever added: nothing can change or delete one.
- **Chained.** Each entry's hash covers the entry and the hash before it, in one chain per
  workspace: changing, removing or inserting an entry breaks every hash after it.
- **Checked off the server.** Each day's last hash is kept in storage off the server, locked
  against changes for 400 days. In that time, not even someone with full access to every server can
  make a changed log agree with it.

The key service keeps a log of its own of every decryption, so a read that somehow skipped this
log would still be in that one.
