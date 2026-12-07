# Cloudflare

## docs-router

A Cloudflare Worker serving `docs.mainset.io`. The first path segment picks the docs site, and the request is proxied to wherever that site is hosted, with the path unchanged:

```
docs.mainset.io/docs/uk/ui-core/…  →  mainset.github.io/docs/uk/ui-core/…
```

- `docs.mainset.io/` redirects to `/docs/` until there is a hub page listing all docs.
- `docs.mainset.io/ui-stack/…` redirects permanently to `/docs/…`: the docs were published from the ui-stack repository before they moved here.
- An unknown first segment returns 404.
- Only `GET` and `HEAD` are proxied; the sites are static.
- Redirects from the origin (GitHub Pages adds trailing slashes: `/docs/ui-core` → `/docs/ui-core/`) are rewritten to stay on `docs.mainset.io`.

Each site is built with its segment as the public path (`PUBLIC_PATH=/docs/`), so its links and assets already match and the Worker never rewrites HTML.

This is the interim host. The docs' place is `mainset.io/{lang}/docs` (see the website repository's `apps/README.md`); `docs.mainset.io` stays as the fallback.

### Deploy

From `cloudflare/docs-router`:

```sh
npx wrangler login   # first time only
npx wrangler deploy
```

`wrangler.toml` attaches the `docs.mainset.io` custom domain, so the first deploy also creates its DNS record and certificate. There must be no existing `docs` DNS record in the `mainset.io` zone.

### Add a docs site

1. Build the site with its segment as the public path, e.g. `PUBLIC_PATH=/my-lib/`, and host it so it answers at `<origin>/my-lib/…`. For GitHub Pages that is the repository `mainset/my-lib` (served at `https://mainset.github.io/my-lib/`). Leave the custom domain empty in its Pages settings.
2. Add a line to `SITES` in [`src/worker.js`](docs-router/src/worker.js):

   ```js
   const SITES = {
     docs: 'https://mainset.github.io',
     'my-lib': 'https://mainset.github.io',
   };
   ```

3. Deploy the Worker again.

The site is now at `https://docs.mainset.io/my-lib/`.

For this repository, `.github/workflows/deploy-docs.yml` builds `apps/ui-core` with `PUBLIC_PATH=/docs/` and publishes it to GitHub Pages.
