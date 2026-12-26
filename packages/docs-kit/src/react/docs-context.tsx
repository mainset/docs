'use client';

import React from 'react';
import { Outlet, ScrollRestoration, useHref, useLocation } from 'react-router';

import type { DocsSite, DocsSiteLocale } from '../core/docs.types.mjs';
import type { DocsDocumentHead } from '../core/document-head.mjs';
import {
  resolveLocalized,
  siteUrl,
  switchLocalePath,
} from '../core/locale-path.mjs';
import { siteTextPath } from '../core/text-pages.mjs';
import type { DocsUiStrings } from '../core/ui-strings.mjs';
import { resolveUiStrings } from '../core/ui-strings.mjs';
import { DocsHead } from './docs-head.js';

/** What the docs chrome needs from the app that React can render, set once for all routes */
interface DocsChromeOptions {
  /** In the header, linked to the home page. Defaults to the site title */
  logo?: React.ReactNode;
}

interface DocsContextValue {
  site: DocsSite;
  locale: string;
  localeConfig: DocsSiteLocale;
  ui: DocsUiStrings;
  siteTitle: string;
  chrome: DocsChromeOptions;
}

const DocsContext = React.createContext<DocsContextValue | null>(null);

/** The site, the locale of the current route and its interface strings */
function useDocs(): DocsContextValue {
  const context = React.useContext(DocsContext);

  if (!context) {
    throw new Error(
      '[docs-kit] useDocs() is used outside the routes of createLocalizedRoutes()',
    );
  }

  return context;
}

interface DocsLocaleRouteProps {
  site: DocsSite;
  locale: string;
  chrome: DocsChromeOptions;
}

/** The root of one locale's routes: provides the docs context, sets `<html lang dir>` */
function DocsLocaleRoute({ site, locale, chrome }: DocsLocaleRouteProps) {
  const localeConfig = site.locales[locale];

  if (!localeConfig) {
    throw new Error(`[docs-kit] "${locale}" is not one of the site's locales`);
  }

  const value = React.useMemo<DocsContextValue>(
    () => ({
      site,
      locale,
      localeConfig,
      ui: resolveUiStrings(locale, site.ui),
      siteTitle: resolveLocalized(site.title, locale, site.defaultLocale),
      chrome,
    }),
    [site, locale, localeConfig, chrome],
  );

  // NOTE: the same page in every locale (each locale has the same routes), as real URLs:
  // absolute with `site.url`, else with the router's basename
  const { pathname } = useLocation();
  const basename = useHref('/');
  const toUrl = (routerPath: string) => siteUrl(site, routerPath, basename);
  const head: DocsDocumentHead = {
    title: value.siteTitle,
    lang: localeConfig.lang,
    dir: localeConfig.dir,
    // NOTE: a docs page's own ones take their place (`DocsPageView`)
    textVersions: [
      {
        type: 'text/plain',
        title: 'llms.txt',
        href: toUrl(siteTextPath(site, locale)),
      },
    ],
  };

  if (site.url) head.canonical = toUrl(pathname);
  // NOTE: only with translations to point to
  if (Object.keys(site.locales).length > 1) {
    head.alternates = [
      ...Object.entries(site.locales).map(([key, config]) => ({
        hreflang: config.lang,
        href: toUrl(switchLocalePath(site, pathname, key)),
      })),
      {
        hreflang: 'x-default',
        href: toUrl(switchLocalePath(site, pathname, site.defaultLocale)),
      },
    ];
  }

  return (
    <DocsContext.Provider value={value}>
      <DocsHead {...head} />
      <Outlet />
      {/* NOTE: a new page starts at its top, or at its #heading; back / forward restore */}
      <ScrollRestoration />
    </DocsContext.Provider>
  );
}

export { DocsContext, DocsLocaleRoute, useDocs };
export type { DocsChromeOptions, DocsContextValue };
