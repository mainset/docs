import path from 'node:path';
import { fileURLToPath } from 'node:url';

import type { DocsMarkdownLoaderOptions } from './webpack-loader.mjs';

// NOTE: the loaders beside this module, joined as a path: a `new URL('./….mjs', import.meta.url)`
// is an asset to Rslib (>= 1), which copies the `.mts` source to `static/assets/`
const NODE_DIR = path.dirname(fileURLToPath(import.meta.url));
const MARKDOWN_LOADER__PATH = path.join(NODE_DIR, 'webpack-loader.mjs');
const CATEGORIES_LOADER__PATH = path.join(NODE_DIR, 'categories-loader.mjs');

/**
 * The webpack config fragment that turns `*.md` pages into modules (and checks the locales'
 * `_categories.json`). Merge it into the app's
 * config, e.g. `generateEnvBasedWebpackConfig(docsWebpackConfigFragment())` (it applies to the
 * server and the browser bundle alike).
 */
function docsWebpackConfigFragment(options: DocsMarkdownLoaderOptions = {}) {
  return {
    module: {
      rules: [
        {
          test: /\.md$/i,
          type: 'javascript/auto',
          use: [{ loader: MARKDOWN_LOADER__PATH, options }],
        },
        {
          test: /[\\/]_categories\.json$/,
          use: [
            {
              loader: CATEGORIES_LOADER__PATH,
              options: { contentDirName: options.contentDirName },
            },
          ],
        },
      ],
    },
  };
}

export { MARKDOWN_LOADER__PATH, docsWebpackConfigFragment };
