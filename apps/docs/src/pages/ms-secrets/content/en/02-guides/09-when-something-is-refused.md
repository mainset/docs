---
description: What msSecrets refuses in the console and in the GitHub Action, by status, with what each error means and what to do.
---

# When something is refused

The console says what went wrong in words of its own; [the GitHub Action](./08-the-github-action.md) fails its
step with the error's code and message. A program of yours that uses an access token finds its own in the
[API reference](../reference/errors.md). All have the same shape:

```json
{
  "error": {
    "code": "secret_not_revealable",
    "message": "msSecrets generated this secret: it is never shown",
    "request_id": "0b9f6a52-5c1e-4f0e-9d53-3f2f6a1c7e10"
  }
}
```

Branch on `code`; `message` is for people and may change. `details` is there when there's more to
say. Give us the `request_id` when you report a problem. An error never holds a secret's value.

## 400 Bad Request

Fix what was sent; sending it again as it is fails the same way.

| Code                        | Means, and what to do                                                                                 |
| --------------------------- | ----------------------------------------------------------------------------------------------------- |
| `validation_failed`         | A field doesn't fit. `details.issues[]` has `{ path, code, message }` for each                        |
| `invalid_secret_group_name` | A group's name must be 1–40 lowercase letters, digits and inner hyphens                               |
| `description_too_long`      | A group's description is over 200 characters: shorten it                                              |
| `invalid_secret_name`       | A secret's name must be an environment variable name: upper-case letters, digits, underscores         |
| `reserved_secret_name`      | A name msHosting sets itself, such as `PORT` or `HOSTING_…`: pick another                             |
| `value_too_long`            | Over 32 KiB (32,768 bytes of UTF-8). Over 64 KB it's `413 payload_too_large`                          |
| `cannot_unseal`             | Sealing can't be undone. Need to see the value? Set a new one, from where it was issued               |
| `invalid_ci_access`         | A CI grant that doesn't fit, or isn't strict enough for a prod group; `details.field` names the field |
| `invalid_period`            | Usage: the period isn't days in UTC, ends before it starts, or is over 366 days                       |

## 401 Unauthorized

| Code                                     | Means, and what to do                                                                                                                                                     |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `access_token_required`, `invalid_token` | Console: you aren't signed in any more. Sign in again                                                                                                                     |
| `step_up_required`                       | Console: this needs a fresh confirmation with your passkey. The console asks you, then sends the request again. See [Passkeys and step-up](./04-passkeys-and-step-up.md)  |
| `invalid_ci_token`                       | GitHub Actions: the run's OIDC token isn't valid for msSecrets, is expired or older than 15 minutes, or was used before. The action asks for a fresh one on every attempt |

`step_up_required` comes with a `WWW-Authenticate` header
(`error="insufficient_user_authentication"`, with the `scope`), and `details` says what to
confirm: `audience` (`ms-secrets`), `scope` (`secrets:reveal` or `secrets:manage`), `max_age`
(300 seconds) and `workspace_id`.

## 403 Forbidden

| Code                     | Means, and what to do                                                                                                                                                |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `permission_denied`      | Your role can't do this: it's an owner's. Ask an owner                                                                                                               |
| `email_not_verified`     | Confirm your email before you give a repository CI access                                                                                                            |
| `workspace_closing`      | An owner is [closing the workspace](../../../../workspace/content/en/04-close.md#keep-it-after-all). No change, and no value for a workflow, until an owner keeps it |
| `account_closing`        | Your account is [being deleted](../../../../workspace/content/en/04-close.md#delete-your-account). Keep it first                                                     |
| `variable_limit_reached` | An msHosting environment would get more than 200 names: variables, secrets and databases together                                                                    |
| `ci_access_denied`       | GitHub Actions: this run may not fetch this group. One answer for every reason, a group that doesn't exist included: your audit log says which part didn't match     |

## 404 Not Found

| Code                     | Means                                                  |
| ------------------------ | ------------------------------------------------------ |
| `workspace_not_found`    | No such workspace, or you aren't in it                 |
| `product_not_available`  | msSecrets isn't available for this workspace           |
| `secret_group_not_found` | No such group in this workspace                        |
| `secret_not_found`       | No such secret in this group                           |
| `environment_not_found`  | Binding to an environment that was deleted             |
| `binding_not_found`      | Unbinding a group that isn't bound to that environment |
| `ci_access_not_found`    | Removing a CI grant the group doesn't have             |

## 409 Conflict

| Code                      | Means, and what to do                                                                                                                                    |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `limit_reached`           | A free-tier limit: `details.limit` says which, `details.max` its size. See [Limits and usage](./05-limits-and-usage.md)                                  |
| `secret_group_name_taken` | The workspace has a group of this name                                                                                                                   |
| `secret_group_in_use`     | Deleting a group still bound or granted to CI: unbind it and remove its CI access first. `details` counts them: `environment_count` or `ci_access_count` |
| `ci_access_exists`        | The group already grants this repository the same access (same environment, ref and workflow)                                                            |
| `secret_is_generated`     | Typing a value over a generated secret: generate a new value instead                                                                                     |
| `secret_not_revealable`   | Revealing a generated or sealed secret: it's never shown. Use its checksum, or Check a value                                                             |
| `hosting_not_available`   | Binding or unbinding where the workspace has no msHosting                                                                                                |
| `tier_mismatch`           | Binding a prod group to an environment for trying things, or a non-prod group to one for visitors                                                        |
| `variable_conflict`       | An environment would get a name twice, from a variable, a database or another group: `details.names` lists them. Rename one                              |

## 413 Payload Too Large

`payload_too_large`: the request is over 64 KB. A value has 32 KiB at most.

## 429 Too Many Requests

`too_many_requests`: a rate limit. Wait as long as the `Retry-After` header says. The limits are in
[Limits and usage](./05-limits-and-usage.md#rate-limits).

`too_many_at_once`: too many requests are waiting right now. Try again in a moment. The GitHub Action doesn't by
itself: run the job again.

## 500 Internal Server Error

`internal_error`: something went wrong on our side. Try again in a moment.

## 503 Service Unavailable

`secrets_unavailable`: the key service is sealed or can't be reached. Nothing was changed or shown:
try again shortly. Running apps aren't affected. The GitHub Action tries again by itself before it
fails.

`auth_unavailable`: who's asking, or whose the workspace is, can't be checked right now. Try again
shortly.

`ci_keys_unavailable`: GitHub's keys, which the run's OIDC token is checked with, can't be reached right now. The GitHub
Action tries again by itself before it fails.
