# docs

The documentation of mainset's projects (libraries, APIs, CLIs): one docs app per project, and the kit they are built with.

## Layout

```
apps/
  ui-core/          the docs of @mainset/ui-core (its source: the ui-stack repository)
packages/
  docs-kit/         @mainset/docs-kit: a docs site from localized markdown pages, built on the mainset UI
cloudflare/
  docs-router/      the Worker serving docs.mainset.io (see cloudflare/README.md)
scripts/            the browser-baseline check of docs-kit's build (.browserslistrc)
```

A new project's docs are a new app under `apps/`, named after the project (`apps/auth`, `apps/cli`): `ms-docs init apps/<name>` (see [docs-kit](packages/docs-kit/README.md#a-docs-project)), then `@mainset/docs-kit` as `workspace:^` in its `package.json`.

## URLs

Where the docs belong (the website repository's `apps/README.md`):

```
mainset.io/{lang}/docs                  the docs hub: API keys, errors, SDKs, webhooks
mainset.io/{lang}/docs/{name}/…         a project's docs: auth, ui-core, cli…
mainset.io/{lang}/docs/{name}/api       reference, generated from the OpenAPI spec
```

Until then, `apps/ui-core` is published to GitHub Pages (`https://mainset.github.io/docs/`) and served as `https://docs.mainset.io/docs/`.

## Development

```sh
pnpm install
pnpm dev                # builds the packages, then watches them and serves the apps
pnpm run build:static   # every app's static export (fails on a broken internal link)
pnpm run lint
pnpm test
```

An app's dev server: `apps/<name>/.env` (`PORT`, see `.env.example`).

## CI / CD

| Workflow                               | Does                                                                          |
| -------------------------------------- | ----------------------------------------------------------------------------- |
| `.github/workflows/check-pull-request` | lint, build the packages, test, export every app                              |
| `.github/workflows/deploy-docs`        | run by hand: exports `apps/ui-core` with `PUBLIC_PATH=/docs/` to GitHub Pages |

GitHub Pages must be enabled with "GitHub Actions" as the source (Settings → Pages). The Worker is deployed by hand: [cloudflare/README.md](cloudflare/README.md#deploy).
