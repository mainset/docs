import { docsWebpackConfig } from '@mainset/docs-kit/node';

// The whole docs app: the kit brings the engine (entries, server render, routes), this project
// its config (`src/docs.config.tsx`), pages and translations. Its pages are `/{lang}/docs/…`
// (the config); `PUBLIC_PATH` is where the scripts and styles are, a URL when they are on
// another host (GitHub Pages, see .github/workflows/deploy-docs.yml).
export default docsWebpackConfig();
