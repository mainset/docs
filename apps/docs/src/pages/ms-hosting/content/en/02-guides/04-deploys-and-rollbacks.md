---
description: Environments, deploying a release, promoting pre-prod to prod, and rolling back.
---

# Deploys and rollbacks

## Environments

`prod` and `pre-prod` are two copies of the app: their own settings, variables, routes and
deploys. A release belongs to the app, so both can run it.

## Deploying

A deploy runs one release in one environment, with the environment's config of that moment. It
starts:

| Trigger  | How                                                                          |
| -------- | ---------------------------------------------------------------------------- |
| CI       | a [release from CI](./03-releases-from-ci.md) with `deploy_to`               |
| By hand  | the app → Deploys → **Deploy a release**, or Releases → **Deploy to …**      |
| Promote  | `prod` → Deploys → **Promote from pre-prod**: the release live in `pre-prod` |
| Rollback | deploying a release the environment ran before                               |

Deploying to `prod`, by hand, by promoting or by rolling back, asks you to
[confirm it's you](../03-reference/01-errors.md#confirming-its-you) with your passkey, whatever your
role.

One deploy runs per environment at a time. A newer one replaces those still waiting; the one
already running finishes first. Each deploy's page shows its steps' log, live.

## Rolling back

The app → Deploys → **Deploy a release**, and pick an earlier one: the console marks a release
that ran here before as a rollback. Nothing is rebuilt: the same image, by digest, goes
through the same steps as any deploy, so it's zero-downtime too. Static sites keep their last 10
releases on the server.

A rollback runs the release with the **current** variables, secrets and settings, and doesn't undo
migrations (see [Web services](./01-web-services.md#a-deploy-step-by-step)).

## When a deploy fails

The old version keeps serving: a failed deploy changes nothing. The deploy's log says which step
failed and why: the image couldn't be pulled, the release command exited with an error, or the
health check didn't pass in time.
