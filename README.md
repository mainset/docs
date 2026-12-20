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

The export is published to msHosting, mainset's own hosting (the `docs` static-site app in `my.mainset.io` → Hosting), which serves it on `mainset.io`'s server: the pages at `https://mainset.io/{lang}/docs/…`, and their scripts, styles and fonts on its CDN, at `https://cdn.mainset.io/hosting/<app id>/prod/…` (`PUBLIC_PATH`, the app's CDN URL in its settings). The CDN keeps the files of the last 10 releases, so a page still open from an earlier one keeps working. Rolling back is the console's: any earlier release, without a rebuild.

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

| Workflow                               | Does                                                                                               |
| -------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `.github/workflows/check-pull-request` | lint, build the packages, test, export every app                                                   |
| `.github/workflows/release-docs`       | run by hand, from `main`: exports `apps/docs`, packs it into an image and releases it to msHosting |

`release-docs` needs the repository variables `REMOTE_DOMAIN` (`mainset.io`) and `HOSTING_DOCS_APP_ID` (the `docs` app's id), and the app's CI settings must name this repository and workflow (the api repository's `deploy/README.md`).
