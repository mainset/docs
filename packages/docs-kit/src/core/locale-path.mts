import type { DocsSection, DocsSite } from './docs.types.mjs';

// URLs: each locale's pages are under its root path, `/<locale>/<basePath>` (`/uk/ui-core/…`,
// `/uk/docs/ui-core/…` with `basePath: 'docs'`). The default locale's root has no locale key
// (`/ui-core/…`), so a static host serves the default language at `/` without a redirect, unless
// `prefixDefaultLocale`. Paths here are router paths: without the router's basename (see
// `routerBasename`).

/** A locale's root path: `''` (the default locale, unprefixed), `/uk`, `/en/docs`… */
function localePrefix(site: DocsSite, locale: string): string {
  const localeSegment =
    locale === site.defaultLocale && !site.prefixDefaultLocale
      ? ''
      : `/${locale}`;

  return `${localeSegment}${site.basePath ? `/${site.basePath}` : ''}`;
}

/** `/`, `/uk`, `/en/docs` */
function localeHomePath(site: DocsSite, locale: string): string {
  return localePrefix(site, locale) || '/';
}

/** `/ui-core`, `/uk/ui-core/layout/box`, `/en/docs/ui-core` */
function sectionPagePath(
  site: DocsSite,
  section: DocsSection,
  locale: string,
  pageKey = '',
): string {
  const pagePath = section.pagePath(pageKey);

  return `${localePrefix(site, locale)}/${section.path}${pagePath ? `/${pagePath}` : ''}`;
}

/** The locale a path is in, and the path without its locale's root */
function splitLocalePath(
  site: DocsSite,
  pathname: string,
): { locale: string; restPath: string } {
  // NOTE: the longest root first: an unprefixed default locale's `/docs` is never the start of
  // `/uk/docs`, but `''` is the start of every path
  const [match] = Object.keys(site.locales)
    .map((locale) => ({ locale, root: localePrefix(site, locale) }))
    .filter(
      ({ root }) =>
        root === '' || pathname === root || pathname.startsWith(`${root}/`),
    )
    .sort((a, b) => b.root.length - a.root.length);

  if (!match) return { locale: site.defaultLocale, restPath: pathname || '/' };

  return {
    locale: match.locale,
    restPath: pathname.slice(match.root.length) || '/',
  };
}

/** The same page in another locale: `/ui-core/x` → `/uk/ui-core/x` */
function switchLocalePath(
  site: DocsSite,
  pathname: string,
  nextLocale: string,
): string {
  const { restPath } = splitLocalePath(site, pathname);
  const prefix = localePrefix(site, nextLocale);

  return restPath === '/' ? prefix || '/' : `${prefix}${restPath}`;
}

/**
 * The router's basename, from webpack's `output.publicPath` (`PUBLIC_PATH`): its path
 * (`/repo/` → `/repo`, a GitHub Pages project site), or `/` when it is a URL
 * (`https://cdn.example.com/docs/`): then only the scripts and styles are served from there,
 * and the pages are at the root of the site that serves them.
 */
function routerBasename(publicPath: string): string {
  if (/^([a-z][a-z\d+.-]*:)?\/\//i.test(publicPath)) return '/';

  return publicPath.replace(/\/+$/, '') || '/';
}

/**
 * A router path as a link that works anywhere: a full URL when the site has its `url`, else
 * with the router's {basename}
 */
function siteUrl(site: DocsSite, routerPath: string, basename = '/'): string {
  return `${(site.url ?? basename).replace(/\/+$/, '')}${routerPath}`;
}

function resolveLocalized<T>(
  value: T | Record<string, T>,
  locale: string,
  defaultLocale: string,
): T {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const byLocale = value as Record<string, T>;
    const localized = byLocale[locale] ?? byLocale[defaultLocale];

    if (localized === undefined) {
      throw new Error(
        `[docs-kit] a localized value has neither "${locale}" nor the default locale "${defaultLocale}": ${JSON.stringify(value)}`,
      );
    }

    return localized;
  }

  return value as T;
}

export {
  localeHomePath,
  localePrefix,
  resolveLocalized,
  routerBasename,
  sectionPagePath,
  siteUrl,
  splitLocalePath,
  switchLocalePath,
};
