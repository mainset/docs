---
description: Create an msHosting app in the console, give it a route, and deploy its first release.
---

# Quickstart

## 1. Create an app

In the console (your workspace → Hosting → Apps), create an app:

- **Name**: lowercase letters, digits and inner hyphens, up to 40. It names the app's containers.
- **Kind**: a **web service** runs your image and answers on its port; a **static site** serves
  the files in the image's `/site` folder.
- **Environments**: `prod`, `pre-prod`, or both.

## 2. Add a route

The app → Settings → Routes. A route is a host and a path, and covers everything under the path:
`api.mainset.io` + `/billing` gets `/billing` and `/billing/*`. The console lists the hosts and
paths your routes may use; paths of mainset's own services (`/auth`, `/hosting`) are reserved,
and two apps can't share a path or each other's sub-paths.

## 3. Build an image

The image must be **pinned by digest** and built for **`linux/arm64`** (mainset's servers are
Arm):

```bash
docker buildx build --platform linux/arm64 -t ghcr.io/mainset/billing:v1 --push .
docker buildx imagetools inspect ghcr.io/mainset/billing:v1   # its Digest: sha256:…
```

What the image needs: [web services](../02-guides/01-web-services.md),
[static sites](../02-guides/02-static-sites.md).

## 4. Release and deploy

The app → Releases → **Add an image**: `ghcr.io/mainset/billing@sha256:…`. Then, with `pre-prod`
picked above, **Deploy to pre-prod**. The deploy's page shows each step's log as it runs.

When `pre-prod` looks right, pick `prod` → Deploys → **Promote from pre-prod**: `prod` gets the
very same image, with its own variables and secrets. Every change to `prod` asks you to confirm it's
you with your passkey, so [add one](/en/docs/ms-secrets/guides/passkeys-and-step-up) first.

Next: [publish releases from CI](../02-guides/03-releases-from-ci.md), so a push does this for you.
