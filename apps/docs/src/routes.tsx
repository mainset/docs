import type { DocsAppRoutes } from '@mainset/docs-kit';
import React from 'react';

import { DesignSystemPage } from './pages/design-system/design-system.page';
import { HomePage } from './pages/home/home.page';

// The site's own pages, in every locale (`/about`, `/uk/about`): the home page is the index
// route. The docs pages (`src/pages/<section>/content`) and the not-found page come after them.
// The design system page is in the ui-core section's URL, but a page of its own (no sidebar).
const routes: DocsAppRoutes = [
  { index: true, element: <HomePage /> },
  { path: 'ui-core/design-system', element: <DesignSystemPage /> },
];

export default routes;
