// The `<head>` of a page, collected while it renders on the server (see `DocsHeadContext`) and
// written into the HTML template. In the browser, `DocsHead` updates the live document instead.

interface DocsHeadAlternate {
  /** BCP 47 tag, or `x-default` */
  hreflang: string;
  href: string;
}

/** The page, its section or the site as text: found by tools, and by the static export */
interface DocsHeadTextVersion {
  type: 'text/markdown' | 'text/plain';
  title: string;
  href: string;
}

interface DocsDocumentHead {
  title?: string;
  description?: string;
  lang?: string;
  dir?: 'ltr' | 'rtl';
  /** The page's URL (absolute when the site has a `url`) */
  canonical?: string;
  /** The same page in every language: search engines show the reader's one */
  alternates?: DocsHeadAlternate[];
  /** In the server's HTML only: a script on the page has no use for them */
  textVersions?: DocsHeadTextVersion[];
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/**
 * {html} with what {pattern} finds replaced by {replacement} as it is: in a string given to
 * `replace()`, `$&`, `$'` or `$1` of a page's text would be read as a pattern.
 */
const replaceWithText = (
  html: string,
  pattern: string | RegExp,
  replacement: string,
) => html.replace(pattern, () => replacement);

function setHtmlAttribute(htmlTag: string, name: string, value: string) {
  const attribute = `${name}="${escapeHtml(value)}"`;
  const existing = new RegExp(`\\s${name}="[^"]*"`);

  return existing.test(htmlTag)
    ? replaceWithText(htmlTag, existing, ` ${attribute}`)
    : replaceWithText(htmlTag, /^<html/, `<html ${attribute}`);
}

/** The template with the page's `<title>`, description and `<html lang dir>` */
function applyDocumentHead(template: string, head: DocsDocumentHead): string {
  let html = template;

  if (head.lang || head.dir) {
    html = html.replace(/<html\b[^>]*>/, (htmlTag) => {
      let tag = htmlTag;

      if (head.lang) tag = setHtmlAttribute(tag, 'lang', head.lang);
      if (head.dir) tag = setHtmlAttribute(tag, 'dir', head.dir);

      return tag;
    });
  }

  if (head.title) {
    html = replaceWithText(
      html,
      /<title>[\s\S]*?<\/title>/,
      `<title>${escapeHtml(head.title)}</title>`,
    );
  }

  if (head.description) {
    const meta = `<meta name="description" content="${escapeHtml(head.description)}" />`;

    html = /<meta name="description"[^>]*>/.test(html)
      ? replaceWithText(html, /<meta name="description"[^>]*>/, meta)
      : replaceWithText(html, '</title>', `</title>\n    ${meta}`);
  }

  const links = [
    ...(head.canonical
      ? [`<link rel="canonical" href="${escapeHtml(head.canonical)}" />`]
      : []),
    ...(head.alternates ?? []).map(
      ({ hreflang, href }) =>
        `<link rel="alternate" hreflang="${escapeHtml(hreflang)}" href="${escapeHtml(href)}" />`,
    ),
    ...(head.textVersions ?? []).map(
      ({ type, title, href }) =>
        `<link rel="alternate" type="${type}" title="${escapeHtml(title)}" href="${escapeHtml(href)}" />`,
    ),
  ];

  if (links.length > 0) {
    html = replaceWithText(
      html,
      '</head>',
      `    ${links.join('\n    ')}\n  </head>`,
    );
  }

  return html;
}

export { applyDocumentHead };
export type { DocsDocumentHead, DocsHeadAlternate, DocsHeadTextVersion };
