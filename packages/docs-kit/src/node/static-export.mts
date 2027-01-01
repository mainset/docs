import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { assetsFolder, pagesBasePath } from './export-paths.mjs';

// Static export of an `ms-cli` SSR build (`ms-cli web-app --exec build`): every page the site
// links to, rendered once, written as plain HTML files a static host serves as they are
// (GitHub Pages, S3, any CDN). The pages hydrate like the SSR ones.
//
// It needs no list of routes: starting at the entries (`/`), it renders a page, follows the
// page's internal links, and so on, until every reachable page is written. A link that
// answers 404, or whose `#heading` its page doesn't have, fails the export, so a broken link
// never ships. The pages' text versions (`.md`, `llms.txt`) are links like any other.

interface StaticExportOptions {
  /** The app's folder (holds `dist/`) @default process.cwd() */
  root?: string;
  /** Written here, the SSR build is left as it is @default '<root>/dist/static' */
  outDir?: string;
  /** Where crawling starts, router paths @default ['/'] */
  entries?: string[];
  /** Rendered into `404.html`, which static hosts serve for unknown URLs @default '/404' */
  notFoundPath?: string;
  /**
   * The pages' base path, the router's basename
   * @default `PAGES_PATH`, or the path of `PUBLIC_PATH` (`/repo/`), `/` when that is a URL
   */
  basePath?: string;
  /** Report broken links without failing @default false */
  isBrokenLinkAllowed?: boolean;
}

interface StaticExportResult {
  pages: string[];
  /** Written as they are: a page's Markdown, `llms.txt` */
  texts: string[];
  redirects: string[];
  brokenLinks: { href: string; linkedFrom: string[] }[];
}

interface SSRRenderResult {
  html: string;
  status?: number;
  headers?: Record<string, string | string[]>;
}

type SSRRender = (params: {
  reqUrl: string;
  fullUrl: string;
  reqHeaders: Record<string, string>;
}) => Promise<SSRRenderResult>;

const EXPORT__ORIGIN = 'http://localhost';
const SSR_TEMPLATE__FILE_NAME = 'server.html';

// NOTE: not `#x`, `?x`, `/x` or `scheme:x`; and the page links of the compiler (`msd:`), which
// the site turns into URLs
const UNRESOLVED_LINK__REGEX = /^(?:msd:|(?![#?/]|[a-z][a-z\d+.-]*:).)/i;

const normalizeBasePath = (basePath: string) =>
  `/${basePath.replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/$/, '/');

// `/ui-core/box/` → `/ui-core/box`; the root stays `/`
const normalizePathname = (pathname: string) =>
  pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

function decodeHtmlAttribute(value: string) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'");
}

/**
 * Where the site is published (its `url`, e.g. `https://mainset.github.io/ui-stack`), read off
 * the page's canonical link: the canonical minus the page's own router path. `null` when the
 * canonical is missing or relative.
 */
function readSiteUrl(html: string, pageHref: string, basePath: string) {
  const canonicalHref = html.match(
    /<link\b[^>]*?\srel="canonical"[^>]*?\shref="(https?:\/\/[^"]*)"/i,
  )?.[1];

  if (canonicalHref === undefined) return null;

  const href = decodeHtmlAttribute(canonicalHref).replace(/\/+$/, '');
  const routerPath = normalizePathname(`/${pageHref.slice(basePath.length)}`);
  const pagePath = routerPath === '/' ? '' : routerPath;

  return href.endsWith(pagePath)
    ? href.slice(0, href.length - pagePath.length)
    : null;
}

interface PageLinks {
  /** Under the base path, by the URL they lead to: the headings (`#props`) they point at */
  hashesByHref: Map<string, Set<string>>;
  /** Links no page has: relative (`../box.md`), or a page link the site couldn't resolve */
  unresolved: string[];
}

/**
 * What an HTML page links to: its `<a href>`s and its `<link href>`s (the `hreflang` alternates
 * lead to every translation, the text versions to the page's Markdown). With the page's own
 * href, links to the published site (`site.url`, which makes the canonical and `hreflang` links
 * absolute) are internal too, and so are the ones to its own headings.
 */
function readPageLinks(
  html: string,
  basePath: string,
  pageHref?: string,
): PageLinks {
  const hashesByHref = new Map<string, Set<string>>();
  const unresolved = new Set<string>();
  const siteUrl = pageHref ? readSiteUrl(html, pageHref, basePath) : null;
  // `https://…/ui-stack/uk` → `<basePath>uk`
  const toLocalHref = (href: string) =>
    siteUrl && (href === siteUrl || href.startsWith(`${siteUrl}/`))
      ? `${basePath}${href.slice(siteUrl.length).replace(/^\/+/, '')}`
      : href;

  for (const [, rawHref = ''] of html.matchAll(
    /<(?:a|link)\b[^>]*?\shref="([^"]*)"/gi,
  )) {
    const href = toLocalHref(decodeHtmlAttribute(rawHref));

    if (UNRESOLVED_LINK__REGEX.test(href)) unresolved.add(href);

    const isOwnHeading = href.startsWith('#') && pageHref !== undefined;

    if (!isOwnHeading && (!href.startsWith(basePath) || href.startsWith('//')))
      continue;

    const [url = '', hash] = href.split('#');
    const pathname = isOwnHeading
      ? pageHref
      : normalizePathname(url.replace(/\?.*$/, ''));
    const hashes = hashesByHref.get(pathname) ?? new Set();

    if (hash) hashes.add(hash);
    hashesByHref.set(pathname, hashes);
  }

  return { hashesByHref, unresolved: Array.from(unresolved) };
}

/** The internal URLs an HTML page links to, without their hashes and queries */
function extractInternalLinks(
  html: string,
  basePath: string,
  pageHref?: string,
): string[] {
  return Array.from(
    readPageLinks(html, basePath, pageHref).hashesByHref.keys(),
  );
}

const readElementIds = (html: string) =>
  new Set(
    Array.from(html.matchAll(/<[a-z][^>]*?\sid="([^"]*)"/gi), ([, id = '']) =>
      decodeHtmlAttribute(id),
    ),
  );

function decodeHash(hash: string) {
  try {
    return decodeURIComponent(hash);
  } catch {
    return hash;
  }
}

function redirectHtml(location: string) {
  const escaped = location.replace(/"/g, '&quot;');

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Redirecting…</title>
    <meta http-equiv="refresh" content="0; url=${escaped}" />
    <link rel="canonical" href="${escaped}" />
  </head>
  <body><a href="${escaped}">${escaped}</a></body>
</html>
`;
}

function writeFile(filePath: string, content: string) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
}

async function loadRender(root: string): Promise<SSRRender> {
  const configPath = path.join(
    root,
    'dist',
    'private',
    'ssr-server.config.mjs',
  );

  if (!fs.existsSync(configPath)) {
    throw new Error(
      `[docs-kit] no SSR build at ${configPath}: run \`ms-cli web-app --exec build\` first`,
    );
  }

  const config = (await import(pathToFileURL(configPath).href)).default as {
    renderSSRContentByPath: Record<string, SSRRender>;
  };
  const [render] = Object.values(config.renderSSRContentByPath ?? {});

  if (!render) {
    throw new Error(`[docs-kit] ${configPath} has no renderSSRContentByPath`);
  }

  return render;
}

type RenderOutcome =
  | { type: 'page'; html: string }
  | { type: 'text'; text: string }
  | { type: 'redirect'; location: string }
  | { type: 'broken'; status: number };

function classifyRender(rendered: SSRRenderResult | Response): RenderOutcome {
  if (rendered instanceof Response) {
    const location = rendered.headers.get('Location');

    return location && rendered.status >= 300 && rendered.status < 400
      ? { type: 'redirect', location }
      : { type: 'broken', status: rendered.status };
  }

  const status = rendered.status ?? 200;

  if (status >= 400) return { type: 'broken', status };

  const [, contentType = 'text/html'] =
    Object.entries(rendered.headers ?? {}).find(
      ([name]) => name.toLowerCase() === 'content-type',
    ) ?? [];

  return String(contentType).startsWith('text/html')
    ? { type: 'page', html: rendered.html }
    : { type: 'text', text: rendered.html };
}

/** The URLs of the build's files (scripts, styles, `public/`): links to them aren't pages */
function listAssetHrefs(publicDir: string, assetsHref: string) {
  return new Set(
    fs
      .readdirSync(publicDir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) =>
        path
          .relative(publicDir, path.join(entry.parentPath, entry.name))
          .split(path.sep)
          .join('/'),
      )
      .map((filePath) => `${assetsHref}${filePath}`),
  );
}

function assertNoBrokenLinks({ brokenLinks }: StaticExportResult) {
  if (brokenLinks.length === 0) return;

  const report = brokenLinks
    .map(
      ({ href, linkedFrom }) =>
        `  ${href}\n    linked from: ${linkedFrom.join(', ')}`,
    )
    .join('\n');

  throw new Error(`[docs-kit] broken links:\n${report}`);
}

async function exportStaticSite({
  root = process.cwd(),
  outDir = path.join(root, 'dist', 'static'),
  entries = ['/'],
  notFoundPath = '/404',
  basePath: rawBasePath = pagesBasePath(process.env),
  isBrokenLinkAllowed = false,
}: StaticExportOptions = {}): Promise<StaticExportResult> {
  const basePath = normalizeBasePath(rawBasePath);
  const publicDir = path.join(root, 'dist', 'public');
  const render = await loadRender(root);

  // Step 1: the build's assets (scripts, styles, fonts, images), minus the SSR template
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.cpSync(publicDir, path.join(outDir, assetsFolder(process.env)), {
    recursive: true,
    filter: (source) =>
      path.relative(publicDir, source) !== SSR_TEMPLATE__FILE_NAME,
  });

  // NOTE: GitHub Pages runs Jekyll by default, which drops `_`-prefixed files
  writeFile(path.join(outDir, '.nojekyll'), '');

  const toFilePath = (href: string, fileName = 'index.html') =>
    path.join(outDir, href.slice(basePath.length), fileName);

  // !SECURITY: a link may be somebody else's, and lead up and out: `/../../x`
  const isOutside = (href: string) =>
    path.relative(outDir, toFilePath(href, '')).split(path.sep)[0] === '..';

  const renderHref = async (href: string) => {
    try {
      return await render({
        reqUrl: href,
        fullUrl: `${EXPORT__ORIGIN}${href}`,
        reqHeaders: { host: new URL(EXPORT__ORIGIN).host },
      });
    } catch (error) {
      // NOTE: a router's redirect (or a thrown error status) arrives as a fetch Response
      if (error instanceof Response) return error;
      throw error;
    }
  };

  const assetHrefs = listAssetHrefs(
    publicDir,
    normalizeBasePath(`${basePath}${assetsFolder(process.env)}`),
  );

  // Step 2: crawl from the entries, breadth first
  const toHref = (routerPath: string) =>
    normalizePathname(`${basePath}${routerPath.replace(/^\/+/, '')}`);
  const queue = entries.map(toHref);
  const linkedFrom = new Map<string, Set<string>>(
    queue.map((href) => [href, new Set(['(entry)'])]),
  );
  const visited = new Set<string>();
  const result: StaticExportResult = {
    pages: [],
    texts: [],
    redirects: [],
    brokenLinks: [],
  };
  // NOTE: checked at the end, when every page's headings are known
  const headingLinks: { href: string; hash: string; from: string }[] = [];
  const idsByPage = new Map<string, Set<string>>();

  const enqueue = (href: string, from: string) => {
    if (!linkedFrom.has(href)) linkedFrom.set(href, new Set());
    linkedFrom.get(href)!.add(from);
    if (!visited.has(href) && !queue.includes(href)) queue.push(href);
  };

  while (queue.length > 0) {
    const href = queue.shift()!;

    if (visited.has(href)) continue;
    visited.add(href);

    if (isOutside(href)) {
      result.brokenLinks.push({
        href: `${href} (not a URL of the site)`,
        linkedFrom: Array.from(linkedFrom.get(href) ?? []),
      });
      continue;
    }

    // NOTE: one page at a time, so the crawl order (and the report) is the same on every run
    // eslint-disable-next-line no-await-in-loop
    const outcome = classifyRender(await renderHref(href));

    if (outcome.type === 'page') {
      const { hashesByHref, unresolved } = readPageLinks(
        outcome.html,
        basePath,
        href,
      );

      writeFile(toFilePath(href), outcome.html);
      result.pages.push(href);
      idsByPage.set(href, readElementIds(outcome.html));

      hashesByHref.forEach((hashes, link) => {
        if (assetHrefs.has(link)) return;

        enqueue(link, href);
        hashes.forEach((hash) =>
          headingLinks.push({ href: link, hash: decodeHash(hash), from: href }),
        );
      });
      unresolved.forEach((link) =>
        result.brokenLinks.push({
          href: `${link} (not a URL of the site)`,
          linkedFrom: [href],
        }),
      );
    } else if (outcome.type === 'text') {
      // NOTE: at its own URL (`/en/docs/llms.txt`), not in a folder of that name
      writeFile(toFilePath(href, ''), outcome.text);
      result.texts.push(href);
    } else if (outcome.type === 'redirect') {
      writeFile(toFilePath(href), redirectHtml(outcome.location));
      result.redirects.push(`${href} → ${outcome.location}`);
      if (outcome.location.startsWith(basePath)) {
        enqueue(normalizePathname(outcome.location), href);
      }
    } else {
      result.brokenLinks.push({
        href: `${href} (${outcome.status})`,
        linkedFrom: Array.from(linkedFrom.get(href) ?? []),
      });
    }
  }

  headingLinks
    .filter(({ href, hash }) => idsByPage.get(href)?.has(hash) === false)
    .forEach(({ href, hash, from }) =>
      result.brokenLinks.push({
        href: `${href}#${hash} (no such heading)`,
        linkedFrom: [from],
      }),
    );

  // Step 3: the not-found page, served by static hosts for any unknown URL
  const notFound = await renderHref(toHref(notFoundPath));

  if (!(notFound instanceof Response)) {
    writeFile(path.join(outDir, '404.html'), notFound.html);
  }

  if (!isBrokenLinkAllowed) assertNoBrokenLinks(result);

  return result;
}

export { exportStaticSite, extractInternalLinks };
export type { StaticExportOptions, StaticExportResult };
