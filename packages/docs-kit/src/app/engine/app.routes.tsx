import config from '@docs-app/config';
import content from '@docs-app/content';
import NotFound from '@docs-app/not-found';
import Providers from '@docs-app/providers';
import routes from '@docs-app/routes';
import translations from '@docs-app/translations';

import {
  createDocsAppI18n,
  createDocsAppRoutes,
  createDocsAppSite,
} from '../../index.mjs';
// NOTE: last, after every module that brings CSS (see `app.styles`)
import './app.styles.js';

// The project's files, put together: the site (config, sections, translations) and its routes
// in every locale (`/…` for the default one, `/uk/…` for the others)
const DOCS_SITE = createDocsAppSite(config, { content, translations });

const ROUTES = createDocsAppRoutes(DOCS_SITE, {
  i18n: createDocsAppI18n(DOCS_SITE, translations),
  logo: config.logo,
  routes,
  NotFound,
  Providers,
});

export { DOCS_SITE, ROUTES };
