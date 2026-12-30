---
description: msSecrets is free within its limits - groups, secrets, values, CI grants and fetches - and its rate limits, and what it counts as usage.
---

# Limits and usage

msSecrets is free for every workspace, within these limits.

## Limits

| What                   | Free   | Past it                                                                             |
| ---------------------- | ------ | ----------------------------------------------------------------------------------- |
| Secret groups          | 20     | `409 limit_reached`, `details.limit: secret_groups`                                 |
| Secrets, in all groups | 300    | `409 limit_reached`, `details.limit: secrets`                                       |
| Secrets in one group   | 100    | `409 limit_reached`, `details.limit: secrets_per_group`                             |
| A value                | 32 KiB | `400 value_too_long` (32,768 bytes of UTF-8), or `413 payload_too_large` over 64 KB |
| CI grants per group    | 10     | `409 limit_reached`, `details.limit: ci_access_per_group`                           |
| CI fetches per day     | 2,000  | `429 too_many_requests`                                                             |

`limit_reached` says which limit in `details.limit`, and its size in `details.max`.

An msHosting environment holds at most 200 names: its variables, bound secrets and databases together
(`403 variable_limit_reached`): see [Secrets in msHosting](./02-ms-hosting.md#bind-a-group).

## Rate limits

| What                                        | Limit          |
| ------------------------------------------- | -------------- |
| Changes in the console, per person          | 120 per 15 min |
| Reveals, per person                         | 30 per 15 min  |
| Reveals, per workspace                      | 200 per day    |
| Checking a value, per person                | 30 per 15 min  |
| Checking a value, per secret                | 20 per 15 min  |
| CI fetches, per repository                  | 120 per 15 min |
| CI fetches, per workspace                   | 2,000 per day  |
| Refused CI requests, per IP (IPv6: per /64) | 120 per 15 min |

Past a rate limit, the answer is `429 too_many_requests`, with a `Retry-After` header.

## Usage

msSecrets counts what your workspace uses. **Usage** shows it by day, for a period of up to 366 days, and
the workspace's home for this month.

| Meter                | Unit          | Counts                                     |
| -------------------- | ------------- | ------------------------------------------ |
| `secrets.secrets`    | `secret_hour` | Secrets stored, sampled once an hour (UTC) |
| `secrets.reveals`    | `reveal`      | Values shown to a person                   |
| `secrets.ci_fetches` | `fetch`       | Groups fetched by CI                       |

A retry never counts twice.
