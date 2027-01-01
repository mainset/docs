import type {
  DocsNavItem,
  DocsPage,
  DocsSection,
  DocsSite,
} from './docs.types.mjs';
import {
  localePrefix,
  resolveLocalized,
  sectionPagePath,
  siteUrl,
  splitLocalePath,
} from './locale-path.mjs';
import { resolvePageLinks } from './page-content.mjs';
import {
  findLinkedSection,
  groupSections,
  npmPackageUrl,
} from './site-sections.mjs';
import { resolveUiStrings } from './ui-strings.mjs';

// The site as text, for AI agents and anyone who reads Markdown (https://llmstxt.org), beside
// the pages, in every locale:
// - `/<page>.md`: a page,
// - `/llms.txt`: the sections, `/<section>/llms.txt`: a section's pages, as links to those,
// - `/<section>/llms-full.txt`: a whole section in one file.

const LLMS_INDEX__FILE_NAME = 'llms.txt';
const LLMS_FULL__FILE_NAME = 'llms-full.txt';

const CONTENT_TYPE__MARKDOWN = 'text/markdown; charset=utf-8';
const CONTENT_TYPE__TEXT = 'text/plain; charset=utf-8';

interface DocsTextPage {
  text: string;
  contentType: string;
}

/** The router path of the site's `llms.txt` */
const siteTextPath = (site: DocsSite, locale: string) =>
  `${localePrefix(site, locale)}/${LLMS_INDEX__FILE_NAME}`;

/** The router path of a section's `llms.txt` */
const sectionTextPath = (
  site: DocsSite,
  section: DocsSection,
  locale: string,
) => `${sectionPagePath(site, section, locale)}/${LLMS_INDEX__FILE_NAME}`;

/** The router path of a section's `llms-full.txt` */
const sectionFullTextPath = (
  site: DocsSite,
  section: DocsSection,
  locale: string,
) => `${sectionPagePath(site, section, locale)}/${LLMS_FULL__FILE_NAME}`;

/** The router path of a page's Markdown: `/en/docs/ui-core/box.md` */
const pageTextPath = (
  site: DocsSite,
  section: DocsSection,
  locale: string,
  pageKey: string,
) => `${sectionPagePath(site, section, locale, pageKey)}.md`;

const joinBlocks = (blocks: (string | false | undefined)[]) =>
  `${blocks.filter(Boolean).join('\n\n')}\n`;

// NOTE: a title and a description are texts, also where they look like a tag or a link
const escapeMarkdown = (text: string) =>
  text.replace(/[\\`<[\]]/g, (character) => `\\${character}`);

const toTitle = (text: string) => `# ${escapeMarkdown(text)}`;

const toQuote = (text: string | undefined) =>
  text && `> ${escapeMarkdown(text)}`;

const toListItem = (label: string, url: string, description?: string) =>
  `- [${escapeMarkdown(label)}](${url})${description ? `: ${escapeMarkdown(description)}` : ''}`;

function createTextRenderer(site: DocsSite, locale: string, basename: string) {
  const ui = resolveUiStrings(locale, site.ui);
  const toUrl = (routerPath: string) => siteUrl(site, routerPath, basename);
  const localize = (value: string | Record<string, string> | undefined) =>
    value && resolveLocalized(value, locale, site.defaultLocale);
  const pageTextUrl = (section: DocsSection, pageKey: string) =>
    toUrl(pageTextPath(site, section, locale, pageKey));

  /** The page's own text; its links lead to the other pages' Markdown */
  const renderPageBody = async (section: DocsSection, page: DocsPage) => {
    if (!page.loadMarkdown) {
      throw new Error(
        '[docs-kit] the text of a page is in the server bundle only',
      );
    }

    const { markdown } = await page.loadMarkdown();

    return resolvePageLinks(markdown, (link) => {
      const linkedSection = findLinkedSection(site, section, link);

      return (
        linkedSection &&
        `${pageTextUrl(linkedSection, link.pageKey)}${link.hash}`
      );
    });
  };

  const renderSectionHeader = (section: DocsSection) => [
    toTitle(localize(section.label)!),
    toQuote(localize(section.description)),
    section.package &&
      `npm: [${section.package.name}](${npmPackageUrl(section.package.name)}) ${section.package.version}`,
  ];

  /** The section's pages under their categories: `## Guides`, `## Guides › Advanced`… */
  const renderNav = (
    section: DocsSection,
    items: DocsNavItem[],
    trail: string[] = [],
  ): string[] => {
    const pages = items.flatMap((item) =>
      item.type === 'page'
        ? [
            toListItem(
              item.page.meta.title,
              pageTextUrl(section, item.page.key),
              item.page.meta.description,
            ),
          ]
        : [],
    );
    const heading = trail.length ? trail.join(' › ') : ui.pageNavigation;

    return [
      ...(pages.length ? [`## ${heading}`, pages.join('\n')] : []),
      ...items.flatMap((item) =>
        item.type === 'category'
          ? renderNav(section, item.items, [...trail, item.label])
          : [],
      ),
    ];
  };

  return {
    renderPage: async (section: DocsSection, page: DocsPage) =>
      joinBlocks([
        toTitle(page.meta.title),
        toQuote(page.meta.frontmatter.description),
        await renderPageBody(section, page),
      ]),

    renderSectionIndex: (section: DocsSection) =>
      joinBlocks([
        ...renderSectionHeader(section),
        `${ui.allPagesInOneFile}: ${toUrl(sectionFullTextPath(site, section, locale))}`,
        ...renderNav(section, section.getLocaleIndex(locale).nav),
      ]),

    async renderFullSection(section: DocsSection) {
      const pages = section
        .getLocaleIndex(locale)
        .pages.filter((page) => !page.isHidden);
      const bodies = await Promise.all(
        pages.map((page) => renderPageBody(section, page)),
      );

      return joinBlocks([
        ...renderSectionHeader(section),
        ...pages.flatMap((page, index) => [
          '---',
          toTitle(page.meta.title),
          `${ui.source}: ${toUrl(sectionPagePath(site, section, locale, page.key))}`,
          toQuote(page.meta.frontmatter.description),
          bodies[index],
        ]),
      ]);
    },

    renderSiteIndex: () =>
      joinBlocks([
        toTitle(localize(site.title)!),
        toQuote(localize(site.description)),
        ui.markdownHint,
        ...groupSections(site).flatMap(({ group, sections }) => [
          `## ${group ? localize(group.label) : ui.sectionNavigation}`,
          group && localize(group.description),
          sections
            .map((section) =>
              toListItem(
                localize(section.label)!,
                toUrl(sectionTextPath(site, section, locale)),
                localize(section.description),
              ),
            )
            .join('\n'),
        ]),
      ]),
  };
}

function decodePathname(pathname: string) {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

/**
 * The text at a URL of the site: a page's Markdown, an `llms.txt`, an `llms-full.txt`; `null`
 * for any other URL. For the server, before it renders the page: {pathname} is the request's,
 * {basename} the router's.
 */
async function renderDocsTextPage(
  site: DocsSite,
  { pathname, basename = '/' }: { pathname: string; basename?: string },
): Promise<DocsTextPage | null> {
  const base = basename.replace(/\/+$/, '');

  if (!/\.(?:md|txt)$/.test(pathname) || !pathname.startsWith(`${base}/`)) {
    return null;
  }

  const routerPath = decodePathname(pathname.slice(base.length));
  const { locale } = splitLocalePath(site, routerPath);
  const renderer = createTextRenderer(site, locale, basename);
  const textPages = [
    {
      path: siteTextPath(site, locale),
      contentType: CONTENT_TYPE__TEXT,
      render: async () => renderer.renderSiteIndex(),
    },
    ...site.sections.flatMap((section) => [
      {
        path: sectionTextPath(site, section, locale),
        contentType: CONTENT_TYPE__TEXT,
        render: async () => renderer.renderSectionIndex(section),
      },
      {
        path: sectionFullTextPath(site, section, locale),
        contentType: CONTENT_TYPE__TEXT,
        render: () => renderer.renderFullSection(section),
      },
      ...section.getLocaleIndex(locale).pages.map((page) => ({
        path: pageTextPath(site, section, locale, page.key),
        contentType: CONTENT_TYPE__MARKDOWN,
        render: () => renderer.renderPage(section, page),
      })),
    ]),
  ];
  const textPage = textPages.find(({ path }) => path === routerPath);

  return textPage
    ? { text: await textPage.render(), contentType: textPage.contentType }
    : null;
}

export {
  pageTextPath,
  renderDocsTextPage,
  sectionFullTextPath,
  sectionTextPath,
  siteTextPath,
};
export type { DocsTextPage };
