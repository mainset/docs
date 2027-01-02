# @mainset/docs-kit

A documentation site from a folder of localized markdown pages: install the kit, write the
pages, run `ms-cli`. The app engine (entries, server render, HTML template) is the kit's, so it
updates with the package; the project holds its config, its own pages (the home page among
them), the markdown pages and translations.
Server-rendered while you write, exported as static HTML for any static host (GitHub Pages).

- **Two sidebars.** The pages on the start side, folders as collapsible categories; "On this
  page" on the end side, the heading being read marked as you scroll. A page can list its own
  headings in the sidebar too (`sidebar.anchors`).
- **Localized.** One folder per locale; a page missing in a locale shows the default locale's
  version, with a notice. The interface (search, menus, labels) is translated too.
- **Your routes.** The docs are route objects next to your own pages, in every locale.
- **Search** (⌘K / Ctrl+K / `/`) over every page title and heading, language and color scheme
  menus, previous / next, breadcrumbs, edit links, a menu drawer on small screens.
- **For AI agents too.** Every page is also Markdown, every section also one file, with an
  `llms.txt` that lists them. No setup.
- **Docs of npm packages.** `ms-docs import` makes a section of the docs a package ships, for the
  version the site has installed.
- **References of APIs.** `ms-docs openapi` makes the pages of an OpenAPI 3.1 file: every route,
  field, error and event, as Markdown, with no script of somebody else's.
- **Fast.** Each page's HTML is a chunk of its own, the code is highlighted at build time, the
  pages hydrate (no duplicated payload).

## A docs project

```sh
npx -p @mainset/docs-kit ms-docs init my-docs   # or, in a project: ms-docs init
cd my-docs && pnpm install && pnpm run dev
```

`ms-docs init [dir]` creates the project below: the config, the home page and its route, a first
section, the scripts and dependencies. It never overwrites a file: in an existing project it adds
only the files it lacks, and only the scripts and dependencies `package.json` lacks.

```
my-docs/
├── package.json                  @mainset/docs-kit, @mainset/cli (+ the kit's peers)
├── config/webpack.config.mjs     export default docsWebpackConfig()
├── public/favicon.svg
└── src/
    ├── docs.config.tsx           export default defineDocsApp({ … })
    ├── routes.tsx                your pages: the home page (index route), any others
    ├── pages/
    │   ├── home/home.page.tsx    the home page (any folder outside `*/content` is yours)
    │   └── ui-core/content/      ← a section: `src/pages/<section>/content/<locale>/**`
    ├── i18n/locales/             optional: <locale>/translation.json
    ├── not-found.tsx             optional: replaces the not-found page
    ├── providers.tsx             optional: wraps every page (analytics, contexts…)
    └── styles/global.scss        optional: the app's last CSS (tokens, overrides)
```

```json
{
  "scripts": {
    "dev": "cross-env NODE_ENV=development ms-cli web-app --exec serve",
    "build": "ms-cli web-app --exec build",
    "serve": "ms-cli web-app --exec serve-static",
    "build:static": "ms-cli web-app --exec build && ms-docs export",
    "preview:static": "ms-docs preview"
  }
}
```

**`config/webpack.config.mjs`**, the whole app:

```js
import { docsWebpackConfig } from '@mainset/docs-kit/node';

export default docsWebpackConfig();
// docsWebpackConfig({ webpack: { … } }): merged last, into both bundles
```

**`src/docs.config.tsx`:**

```tsx
import { defineDocsApp } from '@mainset/docs-kit';

export default defineDocsApp({
  title: 'mainset UI',
  description: 'CSS elements, tokens and themes.', // optional: the start of the `llms.txt`
  defaultLocale: 'en',
  locales: { en: { label: 'English' }, uk: { label: 'Українська' } }, // + lang, dir: 'rtl'
  // every `src/pages/<id>/content` folder is a section; listed ones come first, in this order
  sections: { 'ui-core': { label: 'UI Core' } }, // + path, editUrl; label: { en, uk }
  // optional, see "Many projects, one site" below: + description, group, repositoryUrl
  groups: { packages: { label: 'Packages' } },
  logo: <Logo />, // default: the title
  repositoryUrl: 'https://github.com/org/repo', // GitHub, GitLab, Bitbucket get their mark
  editUrl: 'https://github.com/org/repo/edit/main/docs/src/pages/', // every section's edit links
  url: 'https://org.github.io/repo', // optional: absolute canonical / hreflang links
  // optional, see "URLs" below
  prefixDefaultLocale: true, // `/en/…` too
  basePath: 'docs', // `/en/docs/…`, `/uk/docs/…`
  localeCookie: 'locale', // the language menu remembers the choice in it
});
```

### URLs

A locale's pages are under its root: `/<locale>/<basePath>`. By default the default locale has
no key and there is no base path: `/ui-core/…`, `/uk/ui-core/…`, so a static host serves the
default language at `/`.

- `prefixDefaultLocale: true`: every locale has its key, `/en/ui-core/…`; `/` redirects to the
  default locale's home page, and a URL outside every locale's root is its not-found page.
- `basePath: 'docs'`: the site is one part of a bigger one whose URLs start with the language,
  `/en/docs/ui-core/…` (mainset.io's `/{lang}/docs`).
- `localeCookie`: the language menu writes the chosen locale to this cookie (`path=/`, for a
  year), for a server that picks the language of a URL without one.

`PUBLIC_PATH` (webpack's `output.publicPath`) is where the scripts and styles are served from. A
path (`/repo/`, a GitHub Pages project site) is the pages' base too. A URL
(`https://org.github.io/repo/`) is another host, for the scripts and styles alone: the pages
are at `/`, wherever a proxy serves them.

`PAGES_PATH` sets the pages apart from the scripts and styles on the same host:
`PAGES_PATH=/ PUBLIC_PATH=/docs-assets/` has the pages at `/` and the rest under `/docs-assets/`,
for a site that is one part of a bigger one. `PUBLIC_PATH` must be under it.

**Translations**, `src/i18n/locales/<locale>/translation.json`: your pages' strings
(`useTranslation()` from `@mainset/docs-kit`, the kit's `react-i18next`, one instance per
locale) and rewordings of the interface:

```json
{
  "home": {
    "overline": "mainset UI stack",
    "title": "One design system, any framework",
    "lead": "CSS elements, tokens and themes…"
  },
  "ui": { "search": "Find" }
}
```

**`src/routes.tsx`**, your pages, in every locale (relative paths: `/about`, `/uk/about`). The
home page is the index route: the kit has none, the app fails to start without it. The docs pages and
the not-found page come after these routes:

```tsx
const routes: DocsAppRoutes = (locale) => [
  { index: true, element: <HomePage /> },
  {
    path: 'about',
    element: (
      <DocsShell>
        <main id={DOCS_MAIN__ID}>…</main>
      </DocsShell>
    ),
  },
];
export default routes;
```

**Optional files**, each a default export:

```tsx
// src/providers.tsx
const Providers: DocsAppProviders = ({ locale, children }) => (
  <Analytics>{children}</Analytics>
);
export default Providers;

// src/not-found.tsx: a component; `DocsNotFoundPage` is the default
```

Your pages use the same frame: `<DocsShell><main id={DOCS_MAIN__ID}>…</main></DocsShell>`
(`<DocsCenteredMain>` for a message centered below the header, like the home page's), and
`useDocs()` for the site, the locale and the interface strings. Every piece of the chrome is
exported to compose your own: `DocsHeader`, `DocsSectionNavigation`, `DocsSectionCards`,
`DocsSearch`, `DocsLocaleMenu`, `DocsColorSchemeMenu`, `DocsRepositoryLink`, `DocsSidebar`,
`DocsToc`…

### Many projects, one site

One site can document many projects, a section each, the way large docs sites do: one search
over all of them, links between them checked by the export, one deploy. Give a section a
`description` and a `group`, and its own `repositoryUrl` when its source isn't the site's:

```tsx
export default defineDocsApp({
  // …
  groups: {
    packages: { label: { en: 'Packages', uk: 'Пакети' } },
    services: { label: 'Services', description: 'Hosted by us.' },
  },
  sections: {
    'ui-core': {
      label: 'UI Core',
      group: 'packages',
      description: 'CSS elements, tokens and themes.',
      repositoryUrl: 'https://github.com/org/ui', // the header's link on its pages
    },
    auth: {
      label: 'Auth',
      group: 'services',
      description: 'Sign-in for any app.',
    },
  },
  sectionNavigation: 'menu', // the default with `groups`; 'links' without
});
```

- **The header** lists the sections as a link each (`sectionNavigation: 'links'`), or in one
  menu by group (`'menu'`), which shows the current section. The menu drawer on small screens
  lists them by group either way.
- **`<DocsSectionCards />`** renders a card per section, by group (label, description, a link):
  a home page that leads everywhere. A closed menu holds no links, and the export only finds
  what is linked, so with `'menu'`, link every section from a page: these cards do.
- **The sidebar** starts with the section's name; a section of an npm package shows the package's
  name and version under it, a link to its folder in the repository.
- Sections without a group come first. A `group` that isn't in `groups` fails the build.
- `useDocsSection()` is the current page's section, for your own components.

### For AI agents

The same pages as text, in every locale, made from the same Markdown files. They need no setup,
in `pnpm dev`, the server build and the static export alike:

| URL                        | Holds                                                      |
| -------------------------- | ---------------------------------------------------------- |
| `/ui-core/elements/box.md` | the page `/ui-core/elements/box`                           |
| `/llms.txt`                | the sections, by group, each a link to its own `llms.txt`  |
| `/ui-core/llms.txt`        | the section's pages, by category: title, link, description |
| `/ui-core/llms-full.txt`   | the whole section in one file                              |

They are under the locale's root, like the pages: `/en/docs/llms.txt`, `/uk/docs/ui-core/llms.txt`.
Their links are full URLs when the config has the site's `url`. A page's `<head>` names its texts
(`<link rel="alternate" type="text/markdown">`), and under its title are "Copy page", "View as
Markdown" and "All pages in one file".

So one sentence teaches an agent a section: "Read https://mainset.io/en/docs/ui-core/llms-full.txt,
then …". For a large section, give it the `llms.txt`: it reads only the pages it needs.

### Docs that live in a package

A package that ships its docs in npm (`README.md` and `docs/*.md`, both in `files`) doesn't need
them written again for the site. Install it in the docs project and import it before each build:

```json
{
  "scripts": {
    "docs:import": "ms-docs import @org/cli @org/toolkit",
    "dev": "pnpm run docs:import && cross-env NODE_ENV=development ms-cli web-app --exec serve",
    "build:static": "pnpm run docs:import && ms-cli web-app --exec build && ms-docs export"
  }
}
```

Each package becomes a section named after it without the scope (`src/pages/cli/content/`), with
the docs of the version that is installed:

- **The README** is the section's first page. The pages of `docs/` follow in the order the README
  lists them (the table or list with the most links to them); one it doesn't link to comes last,
  with a warning. Folders inside `docs/` are not read.
- **Links** between the package's files lead to the pages made of them, also from one imported
  package to another of the same repository. A link to any other file leads to the repository
  (`repository` in `package.json`, with its `directory`), and so does "Edit this page".
- **The section's description** and repository link are the package's, unless `sections` in
  `docs.config.tsx` gives them. Its label is worth setting: `sections: { cli: { label: 'CLI' } }`.

What it writes is generated, and replaced by the next import. Keep it out of Git:

```gitignore
src/pages/cli/content/en/
src/pages/cli/content/_package.json
```

The other locales' folders stay yours: a translated `content/uk/index.md` shows in place of the
README, the pages without a translation show the original with a notice. The pages keep the file
names of the package, `docs/web-app.md` is `web-app.md`, so a link to one stays right when the
README lists them in another order.

| Option              | Default                | Meaning                                                                                                  |
| ------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------- |
| `--from <dir>`      | the installed packages | the folder with the packages' own folders (`../my-repo/packages`), to see docs before they are published |
| `--locale <locale>` | `en`                   | the locale the docs are written in                                                                       |
| `--branch <name>`   | `main`                 | the branch that links to the repository use                                                              |

HTML in the Markdown reaches the page as it is: import only packages you trust. It never replaces
pages it didn't write: a section with your own pages in that locale is an error.

### The reference of an API

An API that describes itself as [OpenAPI 3.1](https://spec.openapis.org/oas/v3.1.1.html) doesn't
need its routes written again for the site. Put the file into the docs project, named after the
section it belongs to, and make the pages before each build:

```json
{
  "scripts": {
    "docs:reference": "ms-docs openapi openapi/*.json",
    "dev": "pnpm run docs:reference && cross-env NODE_ENV=development ms-cli web-app --exec serve",
    "build:static": "pnpm run docs:reference && ms-cli web-app --exec build && ms-docs export"
  }
}
```

`openapi/ms-notes.json` becomes a folder of the section `ms-notes`, beside the pages you write
there. The section's folder, `src/pages/ms-notes`, has to be there already:

```
src/pages/ms-notes/content/en/reference/
  api.md          what the API is, its address, its keys, every route in a table
  notes.md        a page for each group of routes (`tags`), a route for each `##`
  events.md       what the API sends by itself (`webhooks`)
  errors.md       every error code
```

- **A route** has its address, who may call it, its parameters and its body, an example with
  `curl`, each answer with its fields, and what it refuses.
- **A thing with a name** (`components.schemas`) is explained once, on the first page that shows it,
  and linked from everywhere else. One that has all the fields of another, and more, says only what
  is more.
- **The pages are Markdown,** like yours: in the search, in `llms.txt`, and checked for broken links.

**A section with another API** has a second file, with the API's name after a dot:
`openapi/ms-notes.archive.json` becomes the folder `archive-reference` of the same section. Keep that
one out of Git too.

What it writes is generated, and replaced by the next run. Keep it out of Git, and give the folder
its place in the sidebar (`content/_categories.json`):

```gitignore
src/pages/*/content/en/reference/
```

```json
{ "reference": { "order": 3 } }
```

#### What it reads, and what it refuses

A file that says something the pages can't show is refused, with the place and the reason, and nothing is written. So
nothing of your API is ever missing from its reference without a word:

```
[docs-kit] openapi/ms-notes.json: paths > /notes > post > requestBody > content > application/json > schema: “allOf” can’t be shown
```

| Part      | What it may have                                                                                                                                                                                                                                                                                                   |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The API   | `info`, `tags`, one address in `servers`, and its keys in `securitySchemes`: `http` with `bearer`. A route may take one of several kinds, never two at once                                                                                                                                                        |
| A route   | `get`, `post`, `put`, `patch` or `delete`. `summary`, `description`, `parameters` in the path, the query and the headers, `requestBody` with an `example` (the request on the page is made with it), `responses` with their `headers`, `security`                                                                  |
| A body    | JSON only: `application/json`                                                                                                                                                                                                                                                                                      |
| A schema  | `type`, `description`, `format`, `pattern`, `const`, `enum`, `default`, `examples`, `minimum`, `maximum`, `minLength`, `maxLength`, `items`, `minItems`, `maxItems`, `uniqueItems`, `properties`, `required`, `additionalProperties`, `propertyNames`, `maxProperties`, `anyOf`, `oneOf`, `$ref` into `components` |
| An event  | One of `webhooks`: a `post` with its body and what your app answers                                                                                                                                                                                                                                                |
| Any error | The same shape as all the others, when the file lists its codes (`x-error-codes`, below)                                                                                                                                                                                                                           |

- **Left out without a refusal,** because it isn't about what the API does: `operationId`, the API's `version`, `contact`,
  `license` and `termsOfService`, a schema's `title`, the second tag of a route, and everything that begins with `x-`,
  except what is below. Of what the API answers, also `additionalProperties: false` and a `pattern` beside a `format`:
  nobody who calls it has to follow them. Of what it takes, both are said, but for the `pattern` of a moment
  (`date-time`, `date`, `time`): a standard says how it's written.
- **Descriptions are Markdown,** made safe: a file may be somebody else's. HTML, pictures and footnotes are shown as the
  text they are. A heading becomes bold. A link leads to a whole address (`https://…`, `mailto:…`), or to another page of the
  reference (`./errors.md#on-every-route`).

Two more things are ours, and can be left out:

| Where                          | What                                                                                                                                                                                                                                      |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `x-error-codes`, in the root   | `{ "note_not_found": { "statuses": [404], "description": "…", "common": false } }`: the page of the errors. A `common` one can come from every route, and isn't repeated at each                                                          |
| `x-error-codes`, in a response | `["note_not_found"]`: the codes that this route may answer with this status. What its `description` says besides what they mean is shown too                                                                                              |
| `x-permissions`, in a scheme   | `{ "write": "A key that may write" }`: what each word in a route's `security` means, as "Who may call it" says it. Without it: "A key with the permission `write`", or "Every secret key with the permission `write`" among several kinds |

| Option              | Default | Meaning                                    |
| ------------------- | ------- | ------------------------------------------ |
| `--locale <locale>` | `en`    | the locale the descriptions are written in |

The example of a key is an environment variable named after the section: `$MS_NOTES_API_KEY`. An only
key whose name in `securitySchemes` ends with `token` is called so: `accessToken` is "The access token" of
the pages, and `$MS_NOTES_ACCESS_TOKEN` in the examples. Where the API takes several kinds of keys, each
has its name from there: `secretKey` is the "Secret key", and `$MS_NOTES_SECRET_KEY`.

**The file may be somebody else's.** Nothing in it reaches a page as HTML, as a picture or as a link
that runs something: it's shown as the text it is.

**It stops, and writes nothing,** when a file isn't right, and says which and why:

- it isn't JSON, or isn't OpenAPI 3.1. YAML and the versions before have to be converted first;
- it uses what the pages couldn't show truthfully: `allOf`, `not`, `if`, `prefixItems`,
  `patternProperties`, a `$ref` into another file, a way in that isn't a `bearer` key, or a route that takes two keys at once;
- a field is `required` and isn't one of the `properties` beside it;
- a path doesn't begin with `/`, or has a sign that has to be percent-encoded there (`[`, `?`, a space), or the
  server's address has somebody's name before an `@`: the example sends the reader's key there;
- a description has more than 10,000 characters;
- two groups would be the same page, two kinds of keys the same variable, or two files have the
  same name;
- the section has pages at `reference/` (or `<api>-reference/`) that you wrote: move them first.

### `ms-docs eject`

Copies the engine into the project (`src/index.ssr.ts`, `src/index.csr.ts`,
`src/index.template.html`, `src/app.{browser,server,routes,constants}.ts(x)`,
`config/ssr-server.config.mts`), to change what the config doesn't cover. `docsWebpackConfig()`
then builds the project's copies instead of the kit's; they call the kit's public API
(`createDocsAppSite`, `createDocsAppRoutes`…), so that logic still updates with the package.
It never overwrites a file. The engine is the kit's until then: don't add those files by hand.

## Pages of a section

```
src/pages/ui-core/content/          ← a section (any name)
├── _categories.json                ← optional: the categories' order, collapsed
├── en/                             ← a locale: the default one defines the pages
│   ├── index.md                    → /ui-core
│   ├── 01-getting-started/         ← a category "Getting started" (the `01-` orders it,
│   │   │                             it's not in the URL)
│   │   └── 01-installation.md      → /ui-core/getting-started/installation
│   └── 02-elements/
│       ├── index.md                → /ui-core/elements (the category's "Overview")
│       └── 01-layout/…             ← categories nest
└── uk/                             → /uk/ui-core/…, same file names
    ├── _categories.json            ← optional: the categories' labels
    └── 01-getting-started/01-installation.md
```

Order: `sidebar.order` in the frontmatter, else the `01-` prefix, else alphabetical; a folder's
`index.md` comes first.

A category is named after its folder (`02-data-display` → "Data display"). What the folders
don't give is in two kinds of `_categories.json`, each for every category of the section at
once, keyed by the folder's path without the `01-` prefixes (the path of its URL):

```jsonc
// content/_categories.json: the structure, the same in every locale
{
  "getting-started": { "collapsed": false },
  "elements": { "path": "components" } // /ui-core/components/…
}

// content/uk/_categories.json: a locale's labels, any of them
{ "getting-started": "Початок роботи", "elements/layout": "Макет" }
```

`path` (default: the folder's name), its segment of the URL, the same in every locale: the
keys stay the folders', and so do the links between pages (`../03-elements/….md`), the kit
points them at the URL. `collapsed` (default `true`: closed until it holds the current page),
`order` (default: the `01-` prefix). A category without a label in the locale gets the default locale's, else its
folder's name: the default locale needs a file only to rename a folder (`{ "api": "API" }`). A
key that names no folder, a label in the structure, a setting among the labels, a `path` that
isn't one URL segment or two folders at one URL is a build warning. A changed `path` is a new
URL: the old one isn't redirected.

## Writing pages

````md
---
title: Button # default: the `# h1`, then the file name
description: Short summary # default: the first paragraph (search, <meta>)
sidebar:
  label: Button # shorter sidebar label
  order: 3
  hidden: false # routable, not listed
  anchors: true # lists the page's `##` headings under it in the sidebar
toc: true # `false` hides "On this page"
editUrl: https://… # this page's "Edit this page", when its source isn't the site's
---

# Button

Links to other pages are relative `.md` paths: [tokens](../02-theming/04-tokens.md#button),
to another section's too: [errors](../../../../ms-auth/content/en/03-reference/01-errors.md).

> [!TIP]
> GitHub's alerts (NOTE, TIP, IMPORTANT, WARNING, CAUTION) render as ui-core alerts.

```html preview
<button class="ms-surface ms-surface--variant-solid ms-control ms-button">
  Live
</button>
```
````

- The frontmatter is a strict subset of YAML: `key: value` lines nested by indentation, values
  are plain or quoted text, numbers, `true` / `false`. Anything else (lists, multi-line text,
  `[…]` / `{…}`) fails the build with its line; an unknown field (a typo) is a build warning.
- `##` / `###` headings make "On this page", with GitHub-compatible ids (the same anchors work on
  GitHub and on the site).
- `html preview` code blocks render their HTML above the code: a live example.
- Code is highlighted by [Shiki](https://shiki.style) at build time, in a light and a dark theme
  that follow `data-theme`.
- Tables, links and alerts get ui-core classes. A link to a `.md` file that is no page of the same
  locale stays as written: the build warns, the export fails.
- A page that isn't translated links to the headings of the default locale's pages. Where the page
  it links to is translated, keep the old id above the heading: `<a id="typefaces"></a>`.

## Static export

```sh
ms-cli web-app --exec build && ms-docs export   # → dist/static
ms-docs preview                                  # serves it like GitHub Pages does
```

`ms-docs export` renders every page of the SSR build into HTML. It needs no list of routes: from
`/`, it follows each page's links (and its `hreflang` alternates, so every locale; with a site
`url` those are absolute, and the export reads them as its own pages), writes
`404.html` and `.nojekyll`, and **fails on a broken internal link**: to a page or a file that isn't
there, to a heading its page doesn't have, or a relative one. For a project site, build and
export with the same base path: `PUBLIC_PATH=/repo/`. With a `PUBLIC_PATH` URL, the pages are
written at the root of `dist/static` (`en/docs/…`), next to the scripts and styles. With
`PAGES_PATH`, the scripts and styles are in their own folder (`docs-assets/`), so a host serves
`dist/static` as it is.

| Option                 | Default                                           |
| ---------------------- | ------------------------------------------------- |
| `--out <dir>`          | `dist/static`                                     |
| `--entry <path>`       | `/` (repeatable)                                  |
| `--not-found <path>`   | `/404`                                            |
| `--base <path>`        | `$PAGES_PATH`, the path of `$PUBLIC_PATH`, or `/` |
| `--allow-broken-links` | off                                               |
| `--port <number>`      | `4173` (`preview`)                                |

## Entries

| Import                           | Holds                                                                    |
| -------------------------------- | ------------------------------------------------------------------------ |
| `@mainset/docs-kit`              | `defineDocsApp`, routes, React components and hooks (browser and server) |
| `@mainset/docs-kit/node`         | `docsWebpackConfig`, `initDocsApp`, `ejectDocsApp`, `exportStaticSite`…  |
| `@mainset/docs-kit/global-types` | types for `*.md` modules and `import.meta.webpackContext`                |
| `ms-docs` (bin)                  | `init`, `import`, `export`, `preview`, `eject`                           |

The pure model (`src/core`: content registry, sidebar tree, locale paths) has no React and no
Node; the markdown compiler (`src/node`) is a plain function with a thin webpack loader around it,
so another bundler needs only another wrapper.

## Customizing the look

The chrome is built from `@mainset/react` and ui-core tokens, so a ui-core theme themes it too.
Its own sizes are tokens: `--msd-header-height`, `--msd-sidebar-width`, `--msd-toc-width`,
`--msd-content-max-width`, `--msd-page-max-width`: override them, and ui-core's tokens, in
`src/styles/global.scss` (or `.css`). Every class is `msd-*` (BEM). The CSS loads in this order:
ui-core's reset, ui-core's stylesheet (every element, the live previews use them), the kit's
chrome, your components, then `src/styles/global.scss`, so its tokens and classes win. Creating
the file during `pnpm dev` takes effect without a restart.
