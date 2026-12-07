# docs

The documentation of mainset's projects (libraries, APIs, CLIs): one docs app per project, and the kit they are built with.

## Layout

```
apps/
  ui-core/          the docs of @mainset/ui-core (its source: the ui-stack repository)
packages/
  docs-kit/         @mainset/docs-kit: a docs site from localized markdown pages, built on the mainset UI
scripts/            the browser-baseline check of docs-kit's build (.browserslistrc)
```

A new project's docs are a new app under `apps/`, named after the project (`apps/auth`, `apps/cli`): `ms-docs init apps/<name>` (see [docs-kit](packages/docs-kit/README.md#a-docs-project)), then `@mainset/docs-kit` as `workspace:^` in its `package.json`, and the URL options of `apps/ui-core/src/docs.config.tsx` (`prefixDefaultLocale`, `basePath`, `url`, `localeCookie`).

> [!NOTE]
> For now `apps/ui-core`'s home page is the `/{lang}/docs` hub, and the deploy publishes that one app. A second app needs a hub app of its own (`apps/hub`), docs-kit apps without a home page, and one Pages artifact merged from every app's export.

## URLs

As the website repository's `apps/README.md` has them:

```
mainset.io/{lang}/docs                  the docs hub: API keys, errors, SDKs, webhooks
mainset.io/{lang}/docs/{name}/…         a project's docs: auth, ui-core, cli…
mainset.io/{lang}/docs/{name}/api       reference, generated from the OpenAPI spec
```

The export is published to GitHub Pages, so a page is at `https://mainset.github.io/docs/{lang}/docs/…`, and `mainset.io`'s proxy serves it at `https://mainset.io/{lang}/docs/…` (the website repository's `deploy/server/Caddyfile`). The pages load their scripts and styles from `https://mainset.github.io/docs/` (`PUBLIC_PATH`), so links between pages only work through `mainset.io`, not on GitHub Pages itself.

## Development

```sh
pnpm install
pnpm dev                # builds the packages, then watches them and serves the apps
pnpm run build:static   # every app's static export (fails on a broken internal link)
pnpm run lint
pnpm test
```

An app's dev server: `apps/<name>/.env` (`PORT`, see `.env.example`); `/` redirects to `/en/docs`.

## CI / CD

| Workflow                               | Does                                                                          |
| -------------------------------------- | ----------------------------------------------------------------------------- |
| `.github/workflows/check-pull-request` | lint, build the packages, test, export every app                              |
| `.github/workflows/deploy-docs`        | run by hand: exports `apps/ui-core` with `PUBLIC_PATH=/docs/` to GitHub Pages |

GitHub Pages must be enabled with "GitHub Actions" as the source (Settings → Pages), without a custom domain.
