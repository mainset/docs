---
description: Fetch a secret group in a GitHub Actions job with the run's OIDC token - the access policy, the workflow, environment variables or files, and what no policy can prevent.
---

# GitHub Actions

A workflow fetches a secret group while it runs, with its **OIDC token**: GitHub's short-lived,
signed statement of which repository, branch, environment and workflow is running. msSecrets
checks it against the group's **CI access**. Nothing is stored in GitHub: no token to leak, and
nothing to rotate when someone leaves.

## How it works

1. An owner grants a repository access to a group in the console, optionally pinning the GitHub
   environment, the branch and the workflow file.
2. The job has `permissions: id-token: write`, and runs `mainset/gh-actions/secrets@v1` with the
   group's id.
3. The action asks GitHub for an OIDC token for msSecrets (audience
   `https://api.mainset.io/secrets`), and sends it with the group's id.
4. msSecrets checks the token (signed by GitHub, at most 15 minutes old, never used before), finds
   a grant of the group that matches it, records the fetch in your audit log, and answers with
   every secret of the group, generated and sealed ones too. No value leaves without its audit
   entry.
5. The action masks every value in the job's log, then hands them to the next steps, as
   environment variables or as files.

## Grant access

In the group → **CI access** → **Grant CI access**, add a grant. It's an owner's, and asks you to
[confirm with your passkey](./04-passkeys-and-step-up.md): a grant hands the group's values to
whoever controls the repository, so it needs a passkey, like a reveal. It also takes a confirmed
email (`403 email_not_verified`).

| Field                   | Value                                                                                                                                     |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Repository              | `owner/name`                                                                                                                              |
| Repository id, Owner id | Numeric, from `gh api repos/OWNER/REPO --jq '.id, .owner.id'`                                                                             |
| GitHub environment      | The one the job runs in (`production`), or empty for any. Letters, digits, `.`, `_`, `-` and spaces inside. **Required for a prod group** |
| Ref                     | The branch or tag the run is for (`refs/heads/main`, `refs/tags/v1.2.0`), or empty for any. **Required for a prod group**                 |
| Workflow file           | The only one that may fetch, its whole path (`acme/web/.github/workflows/deploy.yml`), or empty for any. A file of the same repository    |
| Self-hosted runners     | Off: GitHub-hosted runners only. Can be on for a non-prod group, **never for a prod group**                                               |

**Each is compared as it is,** upper and lower case too: a pattern such as `refs/heads/*` isn't one. For several
branches, add a grant for each. A run of a pull request has the ref `refs/pull/12/merge`, which no grant can name: for
those, leave the ref of a non-prod group's grant empty.

A group holds up to 10 grants. A grant that doesn't fit, or isn't strict enough for a prod group,
is refused with `400 invalid_ci_access`, and `details.field` names the field.

To take the access back, choose **Revoke**: the next run is refused. A group can't be deleted while
it has grants.

**Grants work only while an owner of the workspace has a confirmed email.** Until one has, runs are
refused. If someone else had signed up with your address, and you took the account over (by
resetting its password, by setting a new one with the confirmation link, or with Google), grants
from before that are removed: they may have been made for someone else's repository. Your audit log
lists them; grant access again to your own.

## The access policy

A run may fetch a group when **one** of the group's grants matches all of this:

| What GitHub's token says | Must be                                                                    |
| ------------------------ | -------------------------------------------------------------------------- |
| Issued by                | GitHub Actions (`https://token.actions.githubusercontent.com`)             |
| For                      | msSecrets (`https://api.mainset.io/secrets`)                               |
| Repository and owner     | the grant's, **by id**                                                     |
| Environment              | the grant's, when it names one                                             |
| Ref                      | the grant's, when it names one                                             |
| Workflow                 | the grant's workflow file, when it names one                               |
| Runner                   | GitHub-hosted, unless the grant allows self-hosted                         |
| Event                    | never `pull_request_target`; for a prod group, never `pull_request` either |

Why each matters:

- **By id, not by name.** A deleted repository's name can be registered again by someone else; its
  id can't.
- **The environment** is the strongest pin. A GitHub environment can require reviewers and limit
  which branches may deploy to it: rules a workflow file can't change. For prod, it's required.
- **The ref** keeps a branch someone pushed from getting prod values.
- **The workflow** keeps another workflow file in the same repository from using the grant.
- **`pull_request_target`** runs a fork's code with the base repository's permissions: never
  allowed. **`pull_request`** runs a branch's code before review: not for prod.
- **Self-hosted runners** keep state between jobs: a value written to disk there may outlive the
  job.

A refused run gets `403 ci_access_denied`, the same answer for every reason, a group that doesn't
exist included. Which part didn't match is in your [audit log](./06-audit-log.md), never in the
answer.

## The workflow

```yaml
name: Deploy

on:
  push:
    branches: [main]

permissions:
  id-token: write # the OIDC token msSecrets checks
  contents: read

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production # the grant's environment
    steps:
      - uses: actions/checkout@v4
      - uses: mainset/gh-actions/secrets@v1
        with:
          group: sgr_0123456789abcdef
      - run: ./deploy.sh # STRIPE_KEY and the group's other secrets are in its environment
```

The group's id (`sgr_…`) is in the console. Every input and output, and every error, is in
[the action's reference](../03-reference/02-github-action.md).

In a workflow that fetches a prod group, pin the action by its commit SHA too, like any other
action: `uses: mainset/gh-actions/secrets@<commit sha> # v1`. A tag can be moved; a SHA can't.

## Environment variables or files

| `export`        | What the next steps get                                                                        |
| --------------- | ---------------------------------------------------------------------------------------------- |
| `env` (default) | Each secret as an environment variable                                                         |
| `files`         | A new folder in `RUNNER_TEMP` (`0700`), one file per secret (`0600`) holding exactly its value |

With `env`, the action refuses names that change how later steps run (`PATH`, `NODE_OPTIONS`,
`BASH_ENV`, `LD_*`, `GITHUB_*`, …): fetch those with `files`.

With `files`, the folder is the step's `dir` output, and a post step removes it when the job ends,
failed or not:

```yaml
- id: secrets
  uses: mainset/gh-actions/secrets@v1
  with:
    group: sgr_0123456789abcdef
    export: files
- run: ./deploy.sh
  env:
    STRIPE_KEY_FILE: ${{ steps.secrets.outputs.dir }}/STRIPE_KEY
```

Either way, every value is masked in the job's log first: the whole value, and each line of a
multi-line one that has 3 characters or more.

## What it can't prevent

Once a value is in a job, any step of that job (a third-party action, a `postinstall` script) can
read it and send it anywhere. The access policy decides which runs get values; nothing after that
takes them back. So:

- fetch in the job that needs it, not earlier;
- keep third-party code out of jobs that fetch prod groups;
- pin third-party actions by commit SHA;
- change a value where it was issued if you suspect a leak.

## Limits

Each fetch counts: 120 per 15 minutes per repository, and 2,000 a day per workspace. See
[Limits and usage](./05-limits-and-usage.md).
