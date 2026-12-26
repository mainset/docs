import type { Element, ElementContent, Root as HastRoot } from 'hast';
import type { Code, Definition, Link, Root as MdastRoot } from 'mdast';
import path from 'node:path';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';

import { contentPathToPageKey, formatPageLink } from '../core/content-path.mjs';
import type {
  DocsHeading,
  DocsPageFrontmatter,
  DocsPageMeta,
} from '../core/docs.types.mjs';
import {
  FrontmatterError,
  checkFrontmatter,
  parseFrontmatter,
} from './frontmatter.mjs';
import { highlightCode } from './highlight-code.mjs';
import { createSlugger } from './slugger.mjs';
import { nodeToText, visit } from './syntax-tree.mjs';

interface CompileMarkdownOptions {
  /** Absolute path of the markdown file */
  filePath: string;
  /**
   * Name of the folder that holds the locale folders, to tell the locale and resolve links
   * between pages @default 'content'
   */
  contentDirName?: string;
}

interface CompiledMarkdown {
  meta: DocsPageMeta;
  html: string;
  /** The source without its frontmatter and `# h1`, its links to pages compiled like the HTML's */
  markdown: string;
  /** Links that can't be resolved, and the like: reported by the loader as build warnings */
  warnings: string[];
}

const FRONTMATTER__REGEX = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const DESCRIPTION__MAX_LENGTH = 200;

// GitHub's alert syntax (`> [!NOTE]`), rendered as ui-core alerts: it reads well on GitHub too.
// A type's tone; the types are this map's keys (the marker in upper case)
const CALLOUT_TONE__BY_TYPE = {
  note: 'info',
  tip: 'success',
  important: 'primary',
  warning: 'warning',
  caution: 'error',
} as const;

type CalloutType = keyof typeof CALLOUT_TONE__BY_TYPE;

const CALLOUT__REGEX = new RegExp(
  String.raw`^\[!(${Object.keys(CALLOUT_TONE__BY_TYPE).join('|').toUpperCase()})\]\s*`,
);
const isCalloutType = (type: string): type is CalloutType =>
  type in CALLOUT_TONE__BY_TYPE;
const CALLOUT_TITLE__EN: Record<CalloutType, string> = {
  note: 'Note',
  tip: 'Tip',
  important: 'Important',
  warning: 'Warning',
  caution: 'Caution',
};
const CALLOUT_TITLE__BY_LOCALE: Record<string, Record<CalloutType, string>> = {
  en: CALLOUT_TITLE__EN,
  uk: {
    note: 'Примітка',
    tip: 'Порада',
    important: 'Важливо',
    warning: 'Увага',
    caution: 'Обережно',
  },
};

const TABLE_ALIGN__BY_GFM_ALIGN: Record<string, string> = {
  left: 'start',
  center: 'center',
  right: 'end',
};

interface ContentFileLocation {
  /** The folder of the sections: `src/pages` */
  sectionsRoot: string;
  sectionId: string;
  locale: string;
  /** Inside the locale folder: `03-elements/01-box.md` */
  relativePath: string;
}

/** Where a page's file is: `<sectionsRoot>/<section>/content/<locale>/<relativePath>` */
function locateContentFile(
  filePath: string,
  contentDirName: string,
): ContentFileLocation | null {
  const segments = filePath.split(path.sep);
  const contentIndex = segments.lastIndexOf(contentDirName);
  const [locale, ...pagePath] = segments.slice(contentIndex + 1);

  if (contentIndex === -1 || !locale || pagePath.length === 0) return null;

  return {
    sectionsRoot: segments.slice(0, Math.max(contentIndex - 1, 0)).join('/'),
    sectionId: segments[contentIndex - 1] ?? '',
    locale,
    relativePath: pagePath.join('/'),
  };
}

function splitFrontmatter(
  source: string,
  filePath: string,
): { frontmatter: DocsPageFrontmatter; body: string; warnings: string[] } {
  const [block, yaml] = FRONTMATTER__REGEX.exec(source) ?? [];

  if (block === undefined || yaml === undefined) {
    return { frontmatter: {}, body: source, warnings: [] };
  }

  try {
    return {
      ...checkFrontmatter(parseFrontmatter(yaml)),
      body: source.slice(block.length),
    };
  } catch (error) {
    if (!(error instanceof Error)) throw error;

    // NOTE: the frontmatter starts on the file's 2nd line, after `---`
    const line = error instanceof FrontmatterError ? `:${error.line + 1}` : '';

    error.message = `${filePath}${line}: frontmatter: ${error.message}`;
    throw error;
  }
}

const isExternalUrl = (url: string) => /^[a-z][a-z\d+.-]*:/i.test(url);

/**
 * `./tokens.md#colors` → `msd:theming/tokens#colors`, another section's page in the same locale
 * (`../../../auth/content/en/errors.md`) → `msd://auth/errors` (null: not a link to a page)
 */
function compilePageLink(
  url: string,
  filePath: string,
  contentDirName: string,
): string | null {
  if (!url || url.startsWith('#') || url.startsWith('/') || isExternalUrl(url))
    return null;

  const [linkPath = '', hash = ''] = url.split('#');

  if (!/\.md$/i.test(linkPath)) return null;

  const file = locateContentFile(filePath, contentDirName);
  const target = locateContentFile(
    path.resolve(path.dirname(filePath), linkPath),
    contentDirName,
  );

  if (
    !file ||
    !target ||
    target.sectionsRoot !== file.sectionsRoot ||
    target.locale !== file.locale
  ) {
    return null;
  }

  return formatPageLink({
    ...(target.sectionId !== file.sectionId && {
      sectionId: target.sectionId,
    }),
    pageKey: contentPathToPageKey(target.relativePath),
    hash: hash ? `#${hash}` : '',
  });
}

/** {source} with the URL of {node}, a link or a `[name]: url`, replaced */
function replaceUrl(
  source: string,
  node: Link | Definition,
  url: string,
): string {
  const start = node.position?.start.offset ?? 0;
  const end = node.position?.end.offset ?? 0;
  // NOTE: after the link's own text, which may hold the same characters
  const textEnd =
    ('children' in node && node.children.at(-1)?.position?.end.offset) || start;
  const urlStart = source.indexOf(node.url, textEnd);

  return urlStart === -1 || urlStart >= end
    ? source
    : source.slice(0, urlStart) +
        url +
        source.slice(urlStart + node.url.length);
}

const element = (
  tagName: string,
  properties: Element['properties'],
  children: ElementContent[] = [],
): Element => ({ type: 'element', tagName, properties, children });

const CODE_BLOCK__COPY_BUTTON =
  '<button type="button" class="msd-code__copy" data-msd-copy hidden></button>';

async function renderCodeBlock(node: Code): Promise<string> {
  const highlighted = await highlightCode(node.value, node.lang);
  const language = node.lang ? ` data-lang="${node.lang}"` : '';
  const codeBlock = `<div class="msd-code"${language}>${CODE_BLOCK__COPY_BUTTON}${highlighted}</div>`;

  // NOTE: ```html preview — the markup itself, rendered above its code (ui-core is plain CSS
  // classes, so a snippet of HTML is a live example of the element)
  if (node.lang === 'html' && /(^|\s)preview(\s|$)/.test(node.meta ?? '')) {
    return `<div class="msd-preview"><div class="msd-preview__canvas">${node.value}</div>${codeBlock}</div>`;
  }

  return codeBlock;
}

/** A GitHub-compatible `id`, an anchor link, and a TOC entry for `##` / `###` */
function addHeadingAnchor(
  node: Element,
  slug: (text: string) => string,
  headings: DocsHeading[],
) {
  const text = nodeToText(node).trim();
  const id =
    typeof node.properties.id === 'string' ? node.properties.id : slug(text);
  const depth = Number(node.tagName.slice(1));

  node.properties.id = id;
  if (depth === 2 || depth === 3) headings.push({ depth, id, text });

  node.children.push(
    element(
      'a',
      {
        className: ['msd-heading-anchor'],
        href: `#${id}`,
        ariaHidden: 'true',
        tabIndex: -1,
      },
      [{ type: 'text', value: '#' }],
    ),
  );
}

/** ui-core table classes, GFM column alignment as logical alignment, a scrolling wrapper */
function wrapTable(table: Element): Element {
  table.properties.className = ['ms-table', 'ms-table--size-sm'];
  visit(table, 'element', (cell) => {
    if (cell.tagName !== 'th' && cell.tagName !== 'td') return;

    const align = TABLE_ALIGN__BY_GFM_ALIGN[String(cell.properties.align)];

    cell.properties.className = [
      'ms-table__cell',
      ...(align ? [`ms-table__cell--align-${align}`] : []),
    ];
    delete cell.properties.align;
  });

  // NOTE: a wide table scrolls inside its wrapper, focusable so the keyboard can scroll it
  return element('div', { className: ['ms-table-wrapper'], tabIndex: 0 }, [
    table,
  ]);
}

/** `> [!NOTE] …` as a ui-core alert in the type's tone; `null` for a plain quote */
function toCallout(blockquote: Element, locale: string): Element | null {
  const firstParagraph = blockquote.children.find(
    (child): child is Element =>
      child.type === 'element' && child.tagName === 'p',
  );
  const firstText = firstParagraph?.children[0];

  if (firstText?.type !== 'text') return null;

  const [marker, marked = ''] = CALLOUT__REGEX.exec(firstText.value) ?? [];
  const type = marked.toLowerCase();

  if (marker === undefined || !isCalloutType(type)) return null;

  const title = (CALLOUT_TITLE__BY_LOCALE[locale] ?? CALLOUT_TITLE__EN)[type];

  firstText.value = firstText.value.slice(marker.length);

  return element(
    'div',
    {
      className: [
        'ms-alert',
        'ms-background',
        'ms-border',
        'ms-surface',
        'ms-surface--variant-soft',
        `ms-tone-${CALLOUT_TONE__BY_TYPE[type]}`,
        'msd-callout',
      ],
      role: 'note',
    },
    [
      element('div', { className: ['ms-alert__content'] }, [
        element('p', { className: ['ms-alert__title'] }, [
          { type: 'text', value: title },
        ]),
        element(
          'div',
          { className: ['ms-alert__description'] },
          blockquote.children,
        ),
      ]),
    ],
  );
}

/**
 * Markdown → the page's meta (title, description, headings) and HTML. Pure: no file system
 * access, the caller passes the source. GitHub-flavored (tables, task lists, alerts), headings
 * get GitHub-compatible ids, code is highlighted at build time, links to other `.md` pages of
 * the same locale become page links.
 */
async function compileMarkdown(
  source: string,
  { filePath, contentDirName = 'content' }: CompileMarkdownOptions,
): Promise<CompiledMarkdown> {
  const { frontmatter, body, warnings } = splitFrontmatter(source, filePath);
  const location = locateContentFile(filePath, contentDirName);
  const locale = location?.locale ?? 'en';

  const mdast = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .parse(body) as MdastRoot;

  // ========== title: the leading `# h1` (the layout renders the title itself) ==========
  let { title } = frontmatter;
  let titleEnd = 0;
  const [firstNode] = mdast.children;

  if (firstNode?.type === 'heading' && firstNode.depth === 1) {
    title ??= nodeToText(firstNode);
    titleEnd = firstNode.position?.end.offset ?? 0;
    mdast.children.shift();
  }

  title ??= path.basename(filePath, path.extname(filePath));

  // ========== description: frontmatter, else the first paragraph ==========
  let description = frontmatter.description ?? '';
  const firstParagraph = mdast.children.find(
    (node) => node.type === 'paragraph',
  );

  if (!description && firstParagraph) {
    const text = nodeToText(firstParagraph).replace(/\s+/g, ' ').trim();

    description =
      text.length > DESCRIPTION__MAX_LENGTH
        ? `${text.slice(0, DESCRIPTION__MAX_LENGTH - 1).trimEnd()}…`
        : text;
  }

  // ========== links between pages ==========
  const pageLinks: { node: Link | Definition; pageLink: string }[] = [];
  const collectPageLink = (node: Link | Definition) => {
    if (!location) return;

    const pageLink = compilePageLink(node.url, filePath, contentDirName);

    if (pageLink) {
      pageLinks.push({ node, pageLink });
    } else if (/\.md(#|$)/i.test(node.url) && !isExternalUrl(node.url)) {
      warnings.push(
        `link to "${node.url}" points outside the "${locale}" pages, so it is left as it is`,
      );
    }
  };

  visit(mdast, 'link', collectPageLink);
  visit(mdast, 'definition', collectPageLink);

  // NOTE: from the last one to the first, so the positions of the others stay right
  const markdown = pageLinks
    .toSorted(
      (a, b) =>
        (b.node.position?.start.offset ?? 0) -
        (a.node.position?.start.offset ?? 0),
    )
    .reduce(
      (source, { node, pageLink }) => replaceUrl(source, node, pageLink),
      body,
    )
    .slice(titleEnd)
    .trim();

  pageLinks.forEach(({ node, pageLink }) => {
    node.url = pageLink;
  });

  // ========== code blocks: highlighted at build time ==========
  const codeNodes: Code[] = [];

  visit(mdast, 'code', (node) => {
    codeNodes.push(node);
  });

  const renderedCodeBlocks = await Promise.all(codeNodes.map(renderCodeBlock));

  codeNodes.forEach((node, index) => {
    // NOTE: mutated in place into an `html` node, so its position in the tree stays
    Object.assign(node, { type: 'html', value: renderedCodeBlocks[index] });
  });

  // ========== HTML ==========
  // NOTE: HTML in the markdown (the highlighted code, the live previews) stays as it is written:
  // passed through, never parsed into the page, so a preview's headings or tables are not the
  // page's own (no TOC entry, no table wrapper)
  const hast = (await unified()
    .use(remarkRehype, { allowDangerousHtml: true })
    .run(mdast)) as HastRoot;

  const slug = createSlugger();
  const headings: DocsHeading[] = [];

  visit(hast, 'element', (node, index, parent) => {
    if (/^h[2-6]$/.test(node.tagName)) {
      addHeadingAnchor(node, slug, headings);
    }

    // NOTE: a table and an alert keep the node's children, which are visited next: their links
    // and tables get their classes too
    if (node.tagName === 'table' && parent && typeof index === 'number') {
      parent.children[index] = wrapTable(node);
    }

    const callout =
      node.tagName === 'blockquote' ? toCallout(node, locale) : null;

    if (callout && parent && typeof index === 'number') {
      parent.children[index] = callout;
    }

    if (node.tagName === 'a' && !node.properties.className) {
      node.properties.className = ['ms-link'];
    }

    if (node.tagName === 'img') {
      node.properties.loading ??= 'lazy';
    }
  });

  const html = unified()
    .use(rehypeStringify, { allowDangerousHtml: true })
    .stringify(hast);

  return {
    meta: { title, description, headings, frontmatter },
    html,
    markdown,
    warnings,
  };
}

export { compileMarkdown };
export type { CompileMarkdownOptions, CompiledMarkdown };
