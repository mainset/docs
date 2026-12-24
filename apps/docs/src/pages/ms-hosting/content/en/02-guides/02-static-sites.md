---
description: Deploy a built static site. Which file is served at which URL, the 404 page, caching, what stays from earlier versions, and the limits.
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

A file is served at its own path in the folder. Each page has one URL, without a slash at the end:

| File                                 | URL                 |
| ------------------------------------ | ------------------- |
| `index.html`                         | `/`                 |
| `guides/index.html` or `guides.html` | `/guides`           |
| `main.3f9a2c1b.js`                   | `/main.3f9a2c1b.js` |

- **`/guides/` goes to `/guides`,** with a permanent redirect that keeps the query.
- **Begin links with a slash:** `/guides/start`. On `/guides`, a link to `start` leads to `/start`, not to
  `/guides/start`.
- **Files and folders that begin with a dot are never served,** but for `/.well-known/`: `security.txt`,
  `assetlinks.json` and the like are there.

## A page that isn't there

A visitor gets your own `404.html`, from the top of the folder, with status 404. The address in the browser
stays the one that's missing, so links in that page have to begin with a slash too. Without a `404.html` the
answer is empty.

> [!IMPORTANT]
> An unknown path never gets `index.html`. In an app that makes its pages in the browser (React Router, Vue
> Router), a link to `/orders/42` answers 404. Let the build write a file for each page, keep the route in
> the part after `#`, or deploy it as a [web service](./01-web-services.md) that answers every path.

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
hash in their name, Vite's too, stay for two more releases. Pages, and all other files, are the new
version's at once.

## Limits

- 20,000 files and as many folders, 512 MB in all.
- Files and folders only: no links.
- The action refuses a folder with `.git`, `.env`, `node_modules` or `package.json` at its top: that's a
  project, and not a built site.

A site that breaks a limit isn't deployed, and the version before it goes on being served.
