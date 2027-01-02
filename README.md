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
  docs.config.tsx               the site: languages, groups (UI, Dev stack, Services), sections
  pages/home/home.page.tsx      the hub: a card per section, by group
  pages/<project>/content/      a project's pages: <locale>/**/*.md (see docs-kit's README)
  i18n/locales/<locale>/        the hub's texts
```

A new project's docs are a new section: a folder `apps/docs/src/pages/<project>/content/en/` with its pages (`index.md` first), and an entry in `sections` of `docs.config.tsx` with its `label`, `group`, `description` and, when its source isn't this repository, `repositoryUrl`. The hub, the header's menu and the search pick it up. A page not translated yet shows the English one, with a notice.

**The "Dev stack" sections are npm packages whose docs are written beside their code**, in [dev-stack-fe](https://github.com/mainset/dev-stack-fe): `packages/<name>/README.md` and `docs/`. `ms-docs import` (docs-kit's README) writes their English pages from the installed versions before every build, so they aren't in Git. Only the Ukrainian overview of each, `content/uk/index.md`, is written here. To show new docs, install the package's new version in `apps/docs`. To look at them before that, with both repositories side by side:

```sh
cd apps/docs
pnpm run docs:import --from ../../../dev-stack-fe/packages
pnpm exec cross-env NODE_ENV=development ms-cli web-app --exec serve   # `pnpm dev` would import the installed ones again
```

**The references of our APIs are made of what each service says of itself**, as [OpenAPI 3.1](https://spec.openapis.org/oas/v3.1.1.html). `apps/docs/openapi/<section>.json` is a copy of the service's file, and `ms-docs openapi` (docs-kit's README) writes `src/pages/<section>/content/en/reference/` from it before every build, so those pages aren't in Git. Today those are msAuth, msEmail, msPayments and the workspace, whose routes are msAuth's too. To change a text there, change it in the service. Then, with both repositories side by side:

```sh
cd apps/docs
pnpm run docs:api         # copies the files again. From another folder: API_SERVICES=../../../<folder>/services
pnpm run docs:reference   # writes the pages: `pnpm dev` and the builds do it too
```

`apps/docs/src/__tests__/references.test.ts` checks that every route, field, error and event of each file is on the pages. A new API is a new `<service's file>:<section>` in the script `docs:api`, its `reference` in `content/_categories.json`, and a row in [API basics](apps/docs/src/pages/api/content/en/index.md), which has what all of them share.

## URLs

As the website repository's `apps/README.md` has them:

```
mainset.io/{lang}/docs                        the docs hub
mainset.io/{lang}/docs/{name}/…               a project's docs: ui-core, ms-auth, cli…
mainset.io/{lang}/docs/{name}/reference/api   an API's reference, generated from its OpenAPI file
mainset.io/{lang}/docs/api                    what all our APIs have in common
```

The docs are a static site on msHosting, in an app of the workspace `mainset`, like any customer's: it runs on a customers' server and has an address of its own under `mset.to`. `mainset.io` fetches two paths from it, and serves them as its own pages:

```
mainset.io/{lang}/docs/…    the pages
mainset.io/docs-assets/…    their scripts, styles and fonts
```

Nothing else of the export is there on `mainset.io`, so whatever a page loads has to be under one of the two. That's what `PAGES_PATH=/` and `PUBLIC_PATH=/docs-assets/` are for (docs-kit's README).

A page still open from an earlier release may need a reload: only the live release's files are served. Rolling back is the console's (`my.mainset.io` → Hosting → the app → Deploys → Deploy a release), without a rebuild.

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

| Workflow                               | Does                                                                                                                           |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `.github/workflows/check-pull-request` | build the packages, lint, test, export every app                                                                               |
| `.github/workflows/release-docs`       | run by hand, from `main`: exports `apps/docs` and deploys it to msHosting with `mainset/gh-actions/deploy`, as a customer does |

`release-docs` is two jobs, on two machines: `build` runs the packages' code and may only read, `release` takes its files, and installs and builds nothing. If only `release` failed, _Re-run failed jobs_ repeats it with the same files for a day.

`release-docs` needs:

- **the repository variable `HOSTING_DOCS_APP_ID`:** the app's id (`hap_…`), a static site with a `production` environment;
- **in the website's repository, the variable `DOCS_HOST`:** that environment's address under `mset.to`. Without it, `mainset.io` has no docs;
- **in the app → CI,** this repository, this workflow file and the branch `main`. The first run introduces the repository, and an owner connects it: [Connecting a repository](apps/docs/src/pages/ms-hosting/content/en/02-guides/03-releases-from-ci.md#connecting-a-repository);
- **in the app's settings, Deploy what CI publishes,** on, as it is for a new app. Otherwise the release waits in the console for somebody to deploy it.

To look at an export as it's released:

```sh
pnpm run build:packages
cd apps/docs
PAGES_PATH=/ PUBLIC_PATH=/docs-assets/ pnpm run build:static   # dist/static
PAGES_PATH=/ PUBLIC_PATH=/docs-assets/ pnpm run preview:static
```
