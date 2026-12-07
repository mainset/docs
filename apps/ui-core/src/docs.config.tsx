import { defineDocsApp } from '@mainset/docs-kit';
import React from 'react';

import { MainSetLogo } from './components';

// The site: its languages and sections. A section is a folder of markdown pages,
// `src/pages/<section>/content/<locale>/**/*.md`: a folder is a sidebar category (named after
// it; `content/_categories.json` sets its order and collapsed state, a locale's own its label), a
// `01-` prefix orders a file or folder and is left out of the URL. A page missing in a locale
// shows the default locale's version, with a notice.
export default defineDocsApp({
  title: 'mainset UI',
  defaultLocale: 'en',
  locales: {
    en: { label: 'English' },
    uk: { label: 'Українська' },
  },
  sections: {
    'ui-core': { label: 'UI Core' },
  },
  logo: <MainSetLogo />,
  // The library's source; the pages themselves are edited in this repository (`editUrl`)
  repositoryUrl: 'https://github.com/mainset/ui-stack',
  // The site's pages are mainset.io's `/{lang}/docs/…` (mainset.io's proxy serves them from
  // GitHub Pages): every language in the URL, English too, as on the rest of mainset.io
  prefixDefaultLocale: true,
  basePath: 'docs',
  // The canonical and `hreflang` links are full URLs from it, as search engines require
  url: 'https://mainset.io',
  // mainset.io's language cookie: `mainset.io/` opens in the language picked here
  localeCookie: 'locale',
  editUrl: 'https://github.com/mainset/docs/edit/main/apps/ui-core/src/pages/',
});
