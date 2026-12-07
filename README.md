# docs

The documentation of mainset's projects (packages, services, CLIs): one docs site with a section per project, and the kit it is built with.

## Layout

```
apps/
  docs/             mainset's docs site: the hub at /{lang}/docs, a section per project
packages/
  docs-kit/         @mainset/docs-kit: a docs site from localized markdown pages, built on the mainset UI
scripts/            the browser-baseline check of docs-kit's build (.browserslistrc)
```

```
apps/docs/src/
  docs.config.tsx               the site: languages, groups (Packages, Services), sections
  pages/home/home.page.tsx      the hub: a card per section, by group
  pages/<project>/content/      a project's pages: <locale>/**/*.md (see docs-kit's README)
  i18n/locales/<locale>/        the hub's texts
```

A new project's docs are a new section: a folder `apps/docs/src/pages/<project>/content/en/` with its pages (`index.md` first), and an entry in `sections` of `docs.config.tsx` with its `label`, `group`, `description` and, when its source isn't this repository, `repositoryUrl`. The hub, the header's menu and the search pick it up. A page not translated yet shows the English one, with a notice.

## URLs

As the website repository's `apps/README.md` has them:

```
mainset.io/{lang}/docs                  the docs hub
mainset.io/{lang}/docs/{name}/…         a project's docs: ui-core, ms-auth, cli…
mainset.io/{lang}/docs/{name}/api       reference, generated from the OpenAPI spec (to come)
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

The docs' dev server: `apps/docs/.env` (`PORT`, see `.env.example`); `/` redirects to `/en/docs`.

## CI / CD

| Workflow                               | Does                                                                                                |
| -------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `.github/workflows/check-pull-request` | lint, build the packages, test, export every app                                                    |
| `.github/workflows/deploy-docs`        | run by hand: exports `apps/docs` with `PUBLIC_PATH=https://mainset.github.io/docs/` to GitHub Pages |

GitHub Pages must be enabled with "GitHub Actions" as the source (Settings → Pages), without a custom domain.
