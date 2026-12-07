/**
 * docs.mainset.io router: the first path segment picks the docs site,
 * the request is proxied to where that site is hosted, path unchanged.
 *
 *   docs.mainset.io/docs/uk/ui-core/… → mainset.github.io/docs/uk/ui-core/…
 *
 * Every site is built with its segment as the public path (PUBLIC_PATH=/docs/),
 * so its links and assets already match and nothing in the HTML is rewritten.
 */

// Segment → origin that serves `/<segment>/…`. Add a line per docs site.
const SITES = {
  docs: 'https://mainset.github.io',
};

// Segments that moved: `/<old>/…` → `/<new>/…`, permanently. The docs were built in the
// ui-stack repository (`/ui-stack/`) before they moved to the docs repository (`/docs/`).
const MOVED_SITES = {
  'ui-stack': 'docs',
};

// Where `docs.mainset.io/` goes until there is a hub page listing all docs
const DEFAULT_SITE = 'docs';

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const segment = url.pathname.split('/')[1];

    if (segment === '') {
      return Response.redirect(`${url.origin}/${DEFAULT_SITE}/`, 302);
    }

    const movedTo = MOVED_SITES[segment];
    if (movedTo) {
      const restPath = url.pathname.slice(segment.length + 1);
      return Response.redirect(
        `${url.origin}/${movedTo}${restPath || '/'}${url.search}`,
        301,
      );
    }

    const origin = SITES[segment];
    if (!origin) {
      return new Response('Not found', { status: 404 });
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', {
        status: 405,
        headers: { Allow: 'GET, HEAD' },
      });
    }

    const response = await fetch(`${origin}${url.pathname}${url.search}`, {
      method: request.method,
      headers: request.headers,
      redirect: 'manual',
    });

    // GitHub Pages redirects `/docs/ui-core` → `https://mainset.github.io/docs/ui-core/`:
    // keep the visitor on docs.mainset.io
    const location = response.headers.get('Location');
    if (location) {
      const target = new URL(location, origin);
      if (target.origin === origin) {
        const headers = new Headers(response.headers);
        headers.set(
          'Location',
          `${url.origin}${target.pathname}${target.search}${target.hash}`,
        );
        return new Response(response.body, {
          status: response.status,
          headers,
        });
      }
    }

    return response;
  },
};
