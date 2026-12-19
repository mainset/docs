---
description: Ship a static site as an image of files: where each file goes, its URLs, and how it's cached.
---

# Static sites

A static site is an image that holds files: msHosting copies its `/site` folder to the server,
and the proxy serves it. Nothing in the image runs.

## The image

Each file goes **at its URL's path** under `/site`. For a site on `mainset.io/en/docs`:

```
/site/en/docs/index.html          → /en/docs
/site/en/docs/guides/index.html   → /en/docs/guides
/site/en/docs/main.3f9a2c1b.js    → /en/docs/main.3f9a2c1b.js
```

A page can also be a file of its own: `/site/en/docs/guides.html` serves `/en/docs/guides` too.

The image needs nothing but the files, for any CPU:

```dockerfile
FROM scratch
COPY dist /site
```

One image can serve several routes: `/en/docs` and `/uk/docs`, and a path for its scripts and
styles. Give the app a route for each.

## URLs

- **One URL per page, without a trailing slash**: `/en/docs/` redirects to `/en/docs`,
  permanently, and the query string stays.
- **Prefer root-relative links** (`/en/docs/guides`). A relative link on `/en/docs` resolves
  against `/en/`, not `/en/docs/`.
- **Files starting with `.` are never served.** A path that matches no file answers `404`.

## Caching

| File                                                                              | `Cache-Control`                       |
| --------------------------------------------------------------------------------- | ------------------------------------- |
| A content hash in its name (`.` + 8 or more hex digits + `.`): `main.3f9a2c1b.js` | `public, max-age=31536000, immutable` |
| Anything else, HTML included                                                      | `no-cache`: revalidated every time    |

So name every asset by its content (any bundler can), and a deploy reaches every visitor at
once.

## Limits and checks

Before a release goes live, its files are checked: regular files and folders only (no links,
devices, `..` or absolute paths), at most 100,000 files and 2 GiB. A release that fails the
checks never goes live. The last 10 releases stay on the server, so a rollback is instant.
