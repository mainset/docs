---
description: Publish releases from GitHub Actions with the run's OIDC token: no deploy key, pinned to your repository and workflow.
---

# Releases from CI

GitHub Actions publishes a release with the token GitHub signs for the run (OIDC). msHosting
checks it against the app's CI settings, so there is no deploy key to create, store or leak.

## 1. Connect the repository

The app → CI:

| Field                   | Value                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Repository              | `owner/name`                                                                                                       |
| Repository id, Owner id | Numeric: `gh api repos/<owner>/<name> --jq '.id, .owner.id'`. A renamed or re-registered repository doesn't match. |
| Workflow                | Optional: the only workflow file that may publish, its whole path: `mainset/billing/.github/workflows/release.yml` |
| Prod branch             | Releases for `prod` come only from this ref. Default `refs/heads/main`.                                            |

Saving or removing these settings asks you to
[confirm it's you](../03-reference/01-errors.md#confirming-its-you) with your passkey: they decide
what may reach `prod`. Saving them also takes a confirmed email (`403 email_not_verified`).

A workflow that needs secrets of its own can fetch a secret group with the same OIDC token: see
[msSecrets in GitHub Actions](/en/docs/ms-secrets/guides/github-actions).

## 2. Publish from the workflow

```yaml
name: Release

on:
  push:
    branches: [main]

permissions:
  contents: read
  packages: write # to push the image
  id-token: write # the OIDC token

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - id: push
        uses: docker/build-push-action@v6
        with:
          platforms: linux/arm64
          push: true
          tags: ghcr.io/${{ github.repository }}:${{ github.sha }}

      - name: Publish the release
        env:
          DIGEST: ${{ steps.push.outputs.digest }}
        run: |
          TOKEN=$(curl -sSf -H "Authorization: bearer $ACTIONS_ID_TOKEN_REQUEST_TOKEN" \
            "$ACTIONS_ID_TOKEN_REQUEST_URL&audience=https://api.mainset.io/hosting" | jq -r .value)
          echo "::add-mask::$TOKEN"
          curl -sS --fail-with-body -X POST https://api.mainset.io/hosting/v1/releases \
            -H "Authorization: Bearer $TOKEN" -H 'content-type: application/json' \
            -d "{\"app_id\":\"hap_…\",\"image\":\"ghcr.io/${GITHUB_REPOSITORY,,}@$DIGEST\",\"deploy_to\":\"pre-prod\"}"
```

The CI tab shows this step with your app's id filled in.

It answers `201`:

```json
{ "release": { "id": "rel_…" }, "deploy_id": "dep_…", "deploy_skipped": null }
```

- **`deploy_to`** is optional: without it, the release just waits in the app's Releases.
- It deploys only where the environment has **Deploy what CI publishes** on (by default
  `pre-prod` only). Otherwise `deploy_id` is `null` and `deploy_skipped` is `"auto_deploy_off"`:
  deploy or promote it in the console.

## What is checked

- The repository and its owner, **by id**.
- The workflow file, when the CI settings pin one.
- For `prod`, the ref: only the prod branch.
- The token's audience (`https://api.mainset.io/hosting`) and expiry. Each token publishes once.
- The image: pinned by digest, from an allowed registry (`ghcr.io/mainset/`).

A run that fails any of these gets `403 release_not_allowed`, the same answer as for an app that
doesn't exist, or `401 invalid_ci_token`.

**Releases from CI work only while an owner of the workspace has a confirmed email.** Until one has,
the connected repository gets `403 owner_email_not_verified`: confirm yours in the console, and run
the job again. If someone else had signed up with your address, and you took the account over (by
resetting its password, by setting a new one with the confirmation link, or with Google),
repositories connected before that are disconnected: connect your own again.
