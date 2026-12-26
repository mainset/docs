import type { DocsUiStrings } from './ui-strings.mjs';

// ========== Markdown modules (what the loader makes of a `*.md` file) ==========

/** A heading of a page, as listed in its table of contents */
interface DocsHeading {
  depth: 2 | 3;
  /** GitHub-compatible slug, the heading's `id` */
  id: string;
  text: string;
}

interface DocsPageFrontmatter {
  /** Defaults to the page's `# h1`, then to its file name */
  title?: string;
  /** Defaults to the first paragraph */
  description?: string;
  sidebar?: {
    /** Shorter label for the sidebar, defaults to the title */
    label?: string;
    /** Position among its siblings; defaults to the file's `01-` prefix */
    order?: number;
    /** Routable, but not listed in the sidebar (nor in prev / next) */
    hidden?: boolean;
    /** Lists the page's `##` headings under it in the sidebar, as anchors */
    anchors?: boolean;
  };
  /** `false` hides the "On this page" panel */
  toc?: boolean;
  /** Where the page is edited, when not in the section's `editUrl` (`ms-docs import` sets it) */
  editUrl?: string;
  [key: string]: unknown;
}

/** Eager part of a page: small, it feeds the sidebar, search and `<head>` */
interface DocsPageMeta {
  title: string;
  description: string;
  headings: DocsHeading[];
  frontmatter: DocsPageFrontmatter;
}

/** Lazy part of a page: its own chunk, loaded by the page's route */
interface DocsPageContent {
  html: string;
}

/** A page's text for `renderDocsTextPage`: in the server's bundle only */
interface DocsPageMarkdown {
  markdown: string;
}

interface DocsMarkdownModule {
  meta: DocsPageMeta;
  loadContent: () => Promise<DocsPageContent>;
  loadMarkdown?: () => Promise<DocsPageMarkdown>;
}

/** A folder's entry in `content/_categories.json`: its structure, the same in every locale */
interface DocsCategoryConfig {
  /** The folder's segment of the URL @default the folder's name (`03-data-display` → `data-display`) */
  path?: string;
  /** Defaults to the folder's `01-` prefix */
  order?: number;
  /** Closed until it holds the current page @default true */
  collapsed?: boolean;
}

/**
 * `content/_categories.json`, beside the locale folders: the section's folders, keyed by their
 * path without the `01-` prefixes (`elements/layout`, the path of their URL)
 */
type DocsCategoriesConfig = Record<string, DocsCategoryConfig>;

/**
 * `content/<locale>/_categories.json`: the locale's labels of the folders, any of them, keyed
 * like `content/_categories.json` (a folder without one: the default locale's label, else its
 * name, `data-display` → "Data display")
 */
type DocsCategoryLabels = Record<string, string>;

/** `content/_package.json`: the npm package a section's pages come from (`ms-docs import`) */
interface DocsPackage {
  /** `@mainset/cli` */
  name: string;
  version: string;
  description?: string;
  /** Its folder in the repository */
  repositoryUrl?: string;
}

/** What `import.meta.webpackContext()` / `require.context()` return */
interface DocsContentContext {
  keys(): string[];
  (key: string): unknown;
}

// ========== Site configuration ==========

type DocsLocalized<T> = T | Record<string, T>;

interface DocsLocaleConfig {
  /** In its own language: `Українська` */
  label: string;
  /** BCP 47 tag for `<html lang>` @default the locale key */
  lang?: string;
  /** @default 'ltr' */
  dir?: 'ltr' | 'rtl';
}

/** A locale of the site, its defaults filled in */
interface DocsSiteLocale {
  label: string;
  lang: string;
  dir: 'ltr' | 'rtl';
}

interface DocsSectionOptions {
  id: string;
  /** URL segment of the section @default id */
  path?: string;
  label: DocsLocalized<string>;
  /**
   * One sentence on what it documents: the section's card, the header's menu, `llms.txt`
   * @default the description of its npm package, if it is one's
   */
  description?: DocsLocalized<string>;
  /** The id of its group (`DocsSiteOptions.groups`): sections are listed by group */
  group?: string;
  /**
   * The source of what it documents: the header's repository link on its pages
   * @default the repository of its npm package, if it is one's
   */
  repositoryUrl?: string;
  /**
   * The section's pages: `import.meta.webpackContext('./content', { recursive: true, regExp: /\.(md|json)$/ })`.
   * Its first folder level is the locale: `./en/01-getting-started/01-introduction.md`.
   */
  content: DocsContentContext;
  /** The page's file (`en/01-getting-started/01-introduction.md`) is appended to it */
  editUrl?: string;
}

/** A heading the sections are listed under: `Packages`, `APIs`… */
interface DocsSectionGroupOptions {
  label: DocsLocalized<string>;
  /** One sentence on what its sections have in common, under its heading */
  description?: DocsLocalized<string>;
}

/**
 * How the header lists the sections: a link per section (a few of them), or one menu, by group
 * (many). The menu shows no link until it is open, so the static export finds the sections
 * through a page that links them (`DocsSectionCards` on the home page).
 */
type DocsSectionNavigationMode = 'links' | 'menu';

interface DocsSiteOptions {
  title: DocsLocalized<string>;
  /** One sentence on what the site documents: the start of its `llms.txt` */
  description?: DocsLocalized<string>;
  defaultLocale: string;
  locales: Record<string, DocsLocaleConfig>;
  /** Overrides of the built-in interface strings, per locale */
  ui?: Record<string, Partial<DocsUiStrings>>;
  /** Shown as an icon link in the header; a section's own `repositoryUrl` wins on its pages */
  repositoryUrl?: string;
  /**
   * The headings the sections are listed under, in this order (a section joins one with its
   * `group`). Sections without a group come first.
   */
  groups?: Record<string, DocsSectionGroupOptions>;
  /** @default 'menu' with `groups`, else 'links' */
  sectionNavigation?: DocsSectionNavigationMode;
  /**
   * Where the site is published, base path included (`https://mainset.github.io/ui-stack`):
   * makes the canonical and `hreflang` links absolute, as search engines expect
   */
  url?: string;
  /**
   * The default locale's URLs get its key too (`/en/…`), like every other locale's. Then `/`
   * redirects to the default locale's home page.
   * @default false: the default locale's pages are at `/…`
   */
  prefixDefaultLocale?: boolean;
  /**
   * The site's path after the locale (`docs`: `/en/docs/…`, `/uk/docs/…`), for a site that is
   * one part of a bigger one whose URLs start with the language
   * @default '' : right after the locale
   */
  basePath?: string;
  /**
   * A cookie the language menu writes the chosen locale to (`path=/`, for a year): for a
   * server that picks the language of a URL without one (`/` → `/uk`) by it
   */
  localeCookie?: string;
}

// ========== Runtime model ==========

interface DocsPage {
  sectionId: string;
  /**
   * The page's identity inside the section: its file's path without locale and order
   * prefixes (`layout/box`, `''` = index). Links between pages and `_categories.json` use it.
   */
  key: string;
  /** Its URL inside the section: {key}, the categories' `path` applied (`components/box`) */
  path: string;
  /** The locale of the route the page is shown in */
  locale: string;
  /** The locale of the file shown: differs from {locale} when the page isn't translated */
  contentLocale: string;
  isFallback: boolean;
  /** Relative to the section's content folder: `en/03-layout/01-box.md` */
  filePath: string;
  order: number | undefined;
  label: string;
  isHidden: boolean;
  meta: DocsPageMeta;
  loadContent: () => Promise<DocsPageContent>;
  /** On the server only */
  loadMarkdown?: (() => Promise<DocsPageMarkdown>) | undefined;
}

interface DocsNavPage {
  type: 'page';
  key: string;
  label: string;
  page: DocsPage;
}

interface DocsNavCategory {
  type: 'category';
  key: string;
  label: string;
  isCollapsed: boolean;
  items: DocsNavItem[];
}

type DocsNavItem = DocsNavPage | DocsNavCategory;

/** One section, localized: the sidebar tree and every routable page in reading order */
interface DocsSectionLocaleIndex {
  nav: DocsNavItem[];
  /** Listed pages first, in sidebar order (prev / next), then the hidden ones */
  pages: DocsPage[];
  pageByKey: Map<string, DocsPage>;
}

/** A section of the site: its options (but its content, read into the index), `path` resolved */
interface DocsSection extends Omit<DocsSectionOptions, 'path' | 'content'> {
  path: string;
  /** The npm package it documents, when its pages come from one (`ms-docs import`) */
  package?: DocsPackage;
  /** A page key's URL inside the section: the categories' `path` applied (the same in every locale) */
  pagePath: (pageKey: string) => string;
  /** Built on first use and cached: the sidebar and pages of the section in one locale */
  getLocaleIndex: (locale: string) => DocsSectionLocaleIndex;
}

interface DocsSectionGroup extends DocsSectionGroupOptions {
  id: string;
}

interface DocsSite {
  title: DocsLocalized<string>;
  description?: DocsLocalized<string>;
  defaultLocale: string;
  locales: Record<string, DocsSiteLocale>;
  sections: DocsSection[];
  /** In the order of the options */
  groups: DocsSectionGroup[];
  sectionNavigation: DocsSectionNavigationMode;
  ui?: Record<string, Partial<DocsUiStrings>>;
  repositoryUrl?: string;
  url?: string;
  prefixDefaultLocale?: boolean;
  /** Without slashes: `docs`, `''` when the site is right after the locale */
  basePath: string;
  localeCookie?: string;
}

export type {
  DocsCategoriesConfig,
  DocsCategoryConfig,
  DocsCategoryLabels,
  DocsContentContext,
  DocsHeading,
  DocsLocaleConfig,
  DocsLocalized,
  DocsMarkdownModule,
  DocsNavCategory,
  DocsNavItem,
  DocsNavPage,
  DocsPackage,
  DocsPage,
  DocsPageContent,
  DocsPageFrontmatter,
  DocsPageMarkdown,
  DocsPageMeta,
  DocsSection,
  DocsSectionGroup,
  DocsSectionGroupOptions,
  DocsSectionLocaleIndex,
  DocsSectionNavigationMode,
  DocsSectionOptions,
  DocsSite,
  DocsSiteLocale,
  DocsSiteOptions,
};
