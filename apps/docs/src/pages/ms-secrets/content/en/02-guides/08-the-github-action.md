---
description: The reference of mainset/gh-actions/secrets - what it needs, its inputs and outputs, what it does with values, and its errors.
---

# The GitHub Action

`mainset/gh-actions/secrets@v1` fetches one secret group into a GitHub Actions job, with the job's
OIDC token. Which runs may fetch which group is the group's CI access: see
[GitHub Actions](./03-github-actions.md).

```yaml
permissions:
  id-token: write # the OIDC token msSecrets checks
  contents: read

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: mainset/gh-actions/secrets@v1
        with:
          group: sgr_0123456789abcdef
      - run: ./deploy.sh # the group's secrets are environment variables here
```

It needs:

- `permissions: id-token: write`, on the workflow or the job: without it, the job gets no OIDC
  token;
- a CI access grant on the group that matches the run;
- a GitHub-hosted runner, unless the grant allows self-hosted ones.

It's plain Node (the runner's `node24`), with no dependencies: nothing else runs beside the values.

## Inputs

| Input     | Default                  | What                                                                                    |
| --------- | ------------------------ | --------------------------------------------------------------------------------------- |
| `group`   | —                        | **Required.** The group's id (`sgr_…`), from the console's CI access panel              |
| `export`  | `env`                    | `env`: environment variables for the steps after this one. `files`: one file per secret |
| `api-url` | `https://api.mainset.io` | For tests: `https` only (`http` for `localhost`)                                        |

## Outputs

| Output  | What                                                                            |
| ------- | ------------------------------------------------------------------------------- |
| `dir`   | With `export: files`: the folder, in `RUNNER_TEMP`, holding one file per secret |
| `names` | The secrets' names, comma-separated                                             |

```yaml
- id: secrets
  uses: mainset/gh-actions/secrets@v1
  with:
    group: sgr_0123456789abcdef
    export: files
- run: ls "${{ steps.secrets.outputs.dir }}" # STRIPE_KEY, …
```

## What it does with values

- **Masks every value first**, before exporting or printing anything: the whole value, and each
  line of a multi-line one that has 3 characters or more. It prints names, never values.
- **`env`** writes each secret to the job's environment with a random delimiter, so a value can't
  add a variable of its own. It refuses names that change how later steps run (`PATH`,
  `NODE_OPTIONS`, `BASH_ENV`, `LD_*`, `GITHUB_*`, …): fetch those with `files`.
- **`files`** makes a new folder in `RUNNER_TEMP` (`0700`), with one file per secret (`0600`)
  holding exactly the value. A post step removes the folder when the job ends, failed or not.

## How it calls msSecrets

On every attempt, the action asks GitHub for a new OIDC token for the audience
`https://api.mainset.io/secrets` (msSecrets takes each token once), and sends it to
`POST https://api.mainset.io/secrets/v1/ci/github` with the group's id. The answer is never cached.

A `502`, `503` or `504`, or no answer within 30 seconds, is tried again: 3 attempts in all, 2 and 5 seconds apart. A
refusal isn't, and neither is a `429`.

## Errors

The step fails, and its log says why; never with a value.

Before it calls msSecrets, the action itself refuses:

| When                                                              | What to do                             |
| ----------------------------------------------------------------- | -------------------------------------- |
| `group` isn't a group id (`sgr_…`)                                | Copy the id from the console           |
| `export` isn't `env` or `files`                                   | One of the two                         |
| `api-url` isn't an `https` URL                                    | Leave it out: the default is msSecrets |
| The job has no OIDC token                                         | Add `permissions: id-token: write`     |
| GitHub didn't issue an OIDC token (its HTTP status is in the log) | Run the job again                      |
| With `export: env`, a name that changes how later steps run       | Use `export: files` for this group     |

msSecrets' refusals name the code and the message:

| Code                  | Means, and what to do                                                                                                            |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `invalid_ci_token`    | The OIDC token isn't valid for msSecrets, is expired, or was used before                                                         |
| `ci_access_denied`    | This run may not fetch this group, or there's no such group. The workspace's audit log says which part of the grant didn't match |
| `too_many_requests`   | Over a CI fetch limit: 120 per 15 minutes per repository, 2,000 a day per workspace                                              |
| `too_many_at_once`    | Too many requests are waiting at msSecrets right now. Run the job again in a moment                                              |
| `secrets_unavailable` | msSecrets' key service is unavailable: nothing was shown. Run the job again shortly                                              |
| `ci_keys_unavailable` | msSecrets can't reach GitHub's keys, to check the OIDC token. Run the job again shortly                                          |
| `auth_unavailable`    | msSecrets can't check right now that an owner of the workspace has a confirmed email. Run the job again shortly                  |

Every error code: [When something is refused](./09-when-something-is-refused.md).
