---
description: Deploy a built static site. Which file is served at which URL, apps with their own routes, the 404 page, caching, what stays from earlier versions, and the limits.
---

# Static sites

A static site is a folder of files. Your workflow builds it, and the deploy action gets the folder
([the workflow file](./03-releases-from-ci.md#a-static-site)). msHosting serves the files, and runs nothing
of yours: a site has no size, no variables and no health check, and uses none of your memory.

> [!WARNING]
> Everything in the folder is on the internet, for anybody to read. Give the action the folder your build
> makes, never the project itself.

What the site needs to know, such as the address of your API, goes into its files when they are built.

## Which file is served where

A file is served at its own path in the folder. A page is also at a URL without its ending, and that's the one
to link to:

| File                                 | URL                 |
| ------------------------------------ | ------------------- |
| `index.html`                         | `/`                 |
| `guides/index.html` or `guides.html` | `/guides`           |
| `main.3f9a2c1b.js`                   | `/main.3f9a2c1b.js` |

- **`/guides/` goes to `/guides`,** with a permanent redirect that keeps the query.
- **`/guides.html` and `/guides/index.html` answer too,** with the same page. So that search engines list it once,
  name its URL in the page: `<link rel="canonical" href="https://…/guides">`.
- **Begin links with a slash:** `/guides/start`. On `/guides`, a link to `start` leads to `/start`, not to
  `/guides/start`.
- **Files and folders that begin with a dot are never served,** but for `/.well-known/`: `security.txt`,
  `assetlinks.json` and the like are there.

## A page that isn't there

It depends on whether the folder has a `404.html` at its top:

| The folder has | A page that isn't there       | A file that isn't there, such as `/logo.png` |
| -------------- | ----------------------------- | -------------------------------------------- |
| No `404.html`  | `index.html`, with status 200 | Status 404                                   |
| A `404.html`   | That page, with status 404    | Status 404                                   |

- **An app that finds its pages in the browser** (React Router, Vue Router) works as it is: `/orders/42` gets
  `index.html`, and the app shows the order. Don't give it a `404.html`. If your build writes one, delete it in
  the workflow before the deploy.
- **A site with a file for each page** is better off with a `404.html`. Without one, a wrong address shows the
  first page and says that all is well, to search engines too.
- **Links in `404.html` begin with a slash.** The address in the browser stays the one that's missing.
- **A last part with a dot in it is a file:** `/users/jane.doe` never gets `index.html`.

## Caching

| File                                                                                            | `Cache-Control`                                           |
| ----------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| With a hash of its content in the name: a dot, 8 or more hex digits, a dot (`main.3f9a2c1b.js`) | `public, max-age=31536000, immutable`: kept for a year    |
| Everything else, pages included                                                                 | `no-cache`: the browser asks each time if it's still good |
| A page or file that isn't there                                                                 | `no-store`                                                |

Vite's usual names (`index-DiwrgTda.js`) are `no-cache` too: from the name alone, nobody can tell such a
hash from a word. To have a bundler's files kept for a year, tell it to write the hash as hex digits,
between two dots.

## Pages that were open during a deploy

A page that's open in a browser may still ask for the scripts of the version it came from. So files with a
hash in their name stay for two more releases. Of Vite's usual names, only `.js`, `.mjs` and `.css` do. Pages
and all other files, its images and fonts among them, are the new version's at once.

## Limits

- 20,000 files and as many folders, 512 MB in all.
- Files and folders only: no links.

The deploy action also refuses a folder that has something nobody should read, or that isn't a built site:

- **A `.git`, or a name that begins with `.env`, however deep.** `.env.example` counts too. The run says where they
  are. Your build usually copies them from a folder such as `public` or `static`: take them out there.
- **A `package.json` or `node_modules` at its top.** That's your project. Give the action the folder your build
  makes.

A site that is refused isn't deployed, and the version before it goes on being served.
