import { routerBasename } from '../core/locale-path.mjs';

// Where an export's pages and its scripts and styles are, from the build's environment:
// - `PUBLIC_PATH`: the scripts and styles (webpack's `output.publicPath`), a path or a URL;
// - `PAGES_PATH`: the pages. Left out, they follow `PUBLIC_PATH` (see `routerBasename`).
// Both are read by the build and by `ms-docs export`, so they can't say different things.

interface ExportPathsEnv {
  PUBLIC_PATH?: string | undefined;
  PAGES_PATH?: string | undefined;
}

/** The pages' base path, the router's basename: `/`, `/repo` */
const pagesBasePath = ({ PUBLIC_PATH, PAGES_PATH }: ExportPathsEnv): string =>
  routerBasename(PAGES_PATH || PUBLIC_PATH || '/');

/**
 * The folder of the scripts and styles in the export, relative to the pages' root: `''`, next to
 * the pages, unless `PAGES_PATH` sets the two apart (`PAGES_PATH=/ PUBLIC_PATH=/docs-assets/` →
 * `docs-assets`). So a host serves the export as it is.
 */
function assetsFolder(env: ExportPathsEnv): string {
  const { PUBLIC_PATH = '/', PAGES_PATH } = env;

  // NOTE: a URL: another host serves them, whatever the pages' path
  if (!PAGES_PATH || /^([a-z][a-z\d+.-]*:)?\/\//i.test(PUBLIC_PATH)) return '';

  const pagesRoot = pagesBasePath(env).replace(/\/*$/, '/');
  const publicPath = PUBLIC_PATH.replace(/\/*$/, '/');

  if (!publicPath.startsWith(pagesRoot)) {
    throw new Error(
      `[docs-kit] PUBLIC_PATH (${PUBLIC_PATH}) must be under PAGES_PATH (${PAGES_PATH}): one export holds both`,
    );
  }

  return publicPath.slice(pagesRoot.length).replace(/\/$/, '');
}

export { assetsFolder, pagesBasePath };
export type { ExportPathsEnv };
