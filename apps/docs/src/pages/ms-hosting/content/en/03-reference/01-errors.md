---
description: The error shape, every error code by status, the limits and the rate limits.
---

# Errors and limits

## Errors

Every error has the same shape:

```json
{
  "error": {
    "code": "route_taken",
    "message": "This path is taken"
  }
}
```

Branch on `code`; `message` is for people and may change. Every response has an `X-Request-Id`
header: include it when reporting a problem.

| Status | Codes                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 400    | `validation_failed` (with `details.issues[]`), `invalid_json`, `image_not_allowed`, `invalid_app_name`, `invalid_database_name`, `invalid_variable_name`, `reserved_variable_name`, `value_too_long`, `use_secret_groups` (a new variable can't be secret: use a secret group in msSecrets), `invalid_cpus`, `invalid_commit_sha`, `invalid_ci_binding`, `not_a_web_service`, `route_not_allowed` (with `details.reason`: `invalid_route`, `outside_route_spaces`, `reserved`) |
| 401    | `access_token_required`, `invalid_token` (sign in again), `invalid_ci_token`, `step_up_required` (confirm it's you, see below)                                                                                                                                                                                                                                                                                                                                                 |
| 403    | `permission_denied` (the workspace's owner only), `email_not_verified` and `owner_email_not_verified` ([releases from CI](../02-guides/03-releases-from-ci.md)), `origin_not_allowed`, `release_not_allowed`, `app_limit_reached`, `route_limit_reached`, `variable_limit_reached`, `database_limit_reached`                                                                                                                                                                   |
| 404    | `workspace_not_found`, `app_not_found`, `environment_not_found`, `release_not_found`, `deploy_not_found`, `variable_not_found`, `route_not_found`, `database_not_found`                                                                                                                                                                                                                                                                                                        |
| 409    | `app_name_taken`, `route_taken`, `nothing_to_promote`, `database_name_taken`, `database_attached`, `database_not_ready`, `database_on_another_node`, `environment_has_database`, `variable_conflict` (with `details.names`)                                                                                                                                                                                                                                                    |
| 413    | `payload_too_large`                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 429    | `too_many_requests`, with `Retry-After` and `details.retry_after_seconds`                                                                                                                                                                                                                                                                                                                                                                                                      |
| 500    | `internal_error`                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 503    | `secrets_unavailable`: the key service can't be reached; try again shortly. Running apps aren't affected. `auth_unavailable`: who's asking, or whose the workspace is, can't be checked right now; try again shortly                                                                                                                                                                                                                                                           |

Secret groups, and their bindings to your environments, are msSecrets': see
[its errors](/en/docs/ms-secrets/reference/errors).

### Confirming it's you

A change to `prod`, and a few changes that can't be undone, need a fresh confirmation with your
passkey (or a recovery code), made in the last 5 minutes. `pre-prod` needs none: it's there to try
things.

| Action                                                      | Who           |
| ----------------------------------------------------------- | ------------- |
| Deploy, roll back or promote to `prod`                      | member, owner |
| Add a release in the console that deploys to `prod` at once | owner         |
| Add or remove a `prod` route                                | owner         |
| Set or delete a `prod` variable, change `prod`'s settings   | owner         |
| Set or remove the app's CI settings                         | owner         |
| Delete an app; delete, attach or detach a database          | owner         |

Without one, the answer is `401` with `step_up_required`, and the `WWW-Authenticate` header says
what to confirm (`error="insufficient_user_authentication"`, with the `scope`, `hosting:manage`).
The console asks you, then sends the request again. A confirmation is for one workspace, and one
made for msHosting never passes in msSecrets, nor the other way round. Your role is checked first:
a member gets `403 permission_denied` for an owner's action, never a prompt. See
[Passkeys and step-up](/en/docs/ms-secrets/guides/passkeys-and-step-up).

## Limits

| What                       | Limit                                         |
| -------------------------- | --------------------------------------------- |
| Apps per workspace         | 50                                            |
| Databases per workspace    | 20                                            |
| Routes per environment     | 20                                            |
| Variables per environment  | 200 with the bound secrets, up to 32 KiB each |
| CPUs, memory per container | 0.1–4, 64–8192 MB                             |
| Static site per release    | 100,000 files, 2 GiB                          |

## Rate limits

| What                           | Limit                        |
| ------------------------------ | ---------------------------- |
| Changes in the console         | 120 per 15 min per person    |
| Releases from CI               | 60 per 15 min per repository |
| CI calls, failed ones included | 120 per 15 min per IP        |

msSecrets' limits and rate limits: [Limits and usage](/en/docs/ms-secrets/guides/limits-and-usage).
