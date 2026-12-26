import type { Definition, Image, Link } from 'mdast';

// Changes URLs in a Markdown source, leaving everything else as it is written: its tree gives
// the places, and is not turned back into text.

interface UrlReplacement {
  /** A link, an image or a `[name]: url`, of the source's own tree */
  node: Link | Image | Definition;
  url: string;
}

const startOffset = ({ node }: UrlReplacement) =>
  node.position?.start.offset ?? 0;

/** {source} with the URL of each node replaced */
function replaceUrls(source: string, replacements: UrlReplacement[]): string {
  return (
    replacements
      // NOTE: from the last one to the first, so the places of the others stay right
      .toSorted((a, b) => startOffset(b) - startOffset(a))
      .reduce((text, { node, url }) => {
        const start = node.position?.start.offset ?? 0;
        const end = node.position?.end.offset ?? 0;
        // NOTE: after the link's text, which may hold the same characters
        const textEnd =
          ('children' in node && node.children.at(-1)?.position?.end.offset) ||
          start;
        const urlStart = text.indexOf(node.url, textEnd);

        return urlStart === -1 || urlStart >= end
          ? text
          : text.slice(0, urlStart) +
              url +
              text.slice(urlStart + node.url.length);
      }, source)
  );
}

export { replaceUrls };
export type { UrlReplacement };
