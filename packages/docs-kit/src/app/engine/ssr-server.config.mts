import { runtimePathById } from '@mainset/cli/runtime';
import type { SSRConfigParams } from '@mainset/cli/ssr-server';
import fs from 'fs';
import path from 'path';
import ReactDOMServer from 'react-dom/server';

import { applyDocumentHead, renderDocsTextPage } from '../../index.mjs';
import { APP_ROOT__ID, ROUTER_BASENAME } from './app.constants.js';
import { DOCS_SITE } from './app.routes.js';
import provideServerReactApp from './app.server.js';

const APP_ROOT__PLACEHOLDER = `<div id="${APP_ROOT__ID}"></div>`;

const ssrServerConfig: SSRConfigParams = {
  // NOTE: PORT runs the docs beside another app that listens on :3000
  listenPort: Number(process.env.PORT) || 3000,
  serveStatics: [
    {
      rootPath: path.join(runtimePathById.dist, 'public'),
    },
  ],
  renderSSRContentByPath: {
    // NOTE: also what `ms-docs export` calls for every page of the static site
    async '/{*any}'({ fullUrl }) {
      // NOTE: a page's Markdown (`/ui-core/box.md`), `llms.txt`, `llms-full.txt`
      const textPage = await renderDocsTextPage(DOCS_SITE, {
        pathname: new URL(fullUrl).pathname,
        basename: ROUTER_BASENAME,
      });

      if (textPage) {
        return {
          html: textPage.text,
          headers: { 'Content-Type': textPage.contentType },
        };
      }

      const template = await fs.promises.readFile(
        path.join(runtimePathById.dist, 'public', 'server.html'),
        'utf8',
      );
      const { element, head, status } = await provideServerReactApp({
        fullUrl,
      });
      // NOTE: rendered first: the page's <head> is collected while it renders
      const appHtml = ReactDOMServer.renderToString(element);

      return {
        html: applyDocumentHead(template, head).replace(
          APP_ROOT__PLACEHOLDER,
          // NOTE: a function: in a string, a `$&` of the page's code would be a pattern
          () => `<div id="${APP_ROOT__ID}">${appHtml}</div>`,
        ),
        status,
      };
    },
  },
};

export default ssrServerConfig;
