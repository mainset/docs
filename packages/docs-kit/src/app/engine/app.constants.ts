import publicPath from '@docs-app/public-path';

import { routerBasename } from '../../index.mjs';

// The router's basename follows webpack's `output.publicPath`: `/` locally, `/repo` when the
// site is served from a sub-path (a GitHub Pages project site), `/` when it is a URL (the
// scripts and styles on another host, the pages at the root of the site that serves them), or
// `PAGES_PATH` when the build has one. Same value on the server and in the browser, both bundles
// are built with it.
const ROUTER_BASENAME = routerBasename(publicPath);

/** The `id` of the element the app renders into (see `index.template.html`) */
const APP_ROOT__ID = 'msd-root';

export { APP_ROOT__ID, ROUTER_BASENAME };
