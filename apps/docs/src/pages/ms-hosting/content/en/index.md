---
title: Overview
description: msHosting runs your containers and static sites on mainset's servers, with managed Postgres, releases from CI and rollbacks in one click.
---

msHosting runs your apps on mainset's own servers: **web services** (a container answering HTTP)
and **static sites** (files the proxy serves), each with a `prod` and a `pre-prod` environment,
and managed **Postgres** databases. CI publishes releases with GitHub's OIDC token, so no deploy
key exists anywhere. Every deploy is zero-downtime, and rolling back is deploying an earlier
release, without a rebuild.

> [!NOTE]
> msHosting is internal for now: it hosts mainset's own services, docs and sites. Images come
> from `ghcr.io/mainset/`, and routes go on `api.mainset.io` and the docs' paths of
> `mainset.io`.

| What    | Where                                        |
| ------- | -------------------------------------------- |
| Console | `https://my.mainset.io/<workspace>/hosting`  |
| CI      | `https://api.mainset.io/hosting/v1/releases` |

## Concepts

| Thing        | Looks like | Notes                                                                                            |
| ------------ | ---------- | ------------------------------------------------------------------------------------------------ |
| App          | `hap_…`    | A `web_service` or a `static_site`, in one workspace.                                            |
| Environment  | `env_…`    | `prod` or `pre-prod`: its own settings, variables, routes and deploys.                           |
| Release      | `rel_…`    | An image pinned by digest (`…@sha256:…`) and its commit. Promoting deploys the same bytes.       |
| Deploy       | `dep_…`    | A release run in an environment, with that moment's config: by CI, by hand, rollback or promote. |
| Route        | `rte_…`    | A host and a path the proxy sends to an environment: `api.mainset.io/billing`.                   |
| Database     | `pgd_…`    | A Postgres database with its own role, attached to one environment as `DATABASE_URL`.            |
| Secret group | `sgr_…`    | From [msSecrets](/en/docs/ms-secrets): bound to an environment, its secrets go into its deploys. |

## Roles

| Can                                                                  | Owner | Member |
| -------------------------------------------------------------------- | :---: | :----: |
| See apps, settings, variables, deploys and logs, databases, Activity |   ✓   |   ✓    |
| Deploy a release, roll back, promote                                 |   ✓   |   ✓    |
| Change apps, settings, variables, routes, CI, databases              |   ✓   |        |

A change to `prod`, and a few that can't be undone, also ask you to confirm it's you with your
passkey: see [Confirming it's you](./03-reference/01-errors.md#confirming-its-you). Every change,
by a person, CI or msHosting itself, is in the workspace's Activity, which can't be edited.

Secrets (API keys, tokens, passwords) live in [msSecrets](/en/docs/ms-secrets), in secret groups
bound to your environments: see [Secrets in msHosting](/en/docs/ms-secrets/guides/ms-hosting).

## Where to start

1. [Quickstart](./01-getting-started/01-quickstart.md): an app, a route, a first deploy.
2. [Releases from CI](./02-guides/03-releases-from-ci.md): publish from GitHub Actions.
3. [Web services](./02-guides/01-web-services.md) or [static sites](./02-guides/02-static-sites.md):
   what your image needs.
4. [Secrets in msHosting](/en/docs/ms-secrets/guides/ms-hosting): API keys and passwords, from
   msSecrets.
