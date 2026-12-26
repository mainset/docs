import type { DocsPageLink } from './content-path.mjs';
import { PAGE_LINK__PREFIX } from './content-path.mjs';
import type { DocsPage, DocsPageContent } from './docs.types.mjs';

// A page's HTML is its own chunk. It is loaded by the page's route (its loader), before the
// page renders, and kept here, so the render reads it synchronously: on the server, while
// hydrating (see `preloadDocsRoute`) and on every client navigation after the first visit.

const contentByFile = new Map<string, DocsPageContent>();
const pendingByFile = new Map<string, Promise<DocsPageContent>>();

// NOTE: by file, not by route: an untranslated page shares the default locale's file
const cacheKey = (page: DocsPage) => `${page.sectionId}/${page.filePath}`;

function loadPageContent(page: DocsPage): Promise<DocsPageContent> {
  const key = cacheKey(page);
  const content = contentByFile.get(key);

  if (content) return Promise.resolve(content);

  let pending = pendingByFile.get(key);

  if (!pending) {
    pending = page.loadContent().then(
      (loaded) => {
        contentByFile.set(key, loaded);
        pendingByFile.delete(key);

        return loaded;
      },
      (error: unknown) => {
        // NOTE: forgotten, so the next navigation tries again (a chunk can fail on a flaky network)
        pendingByFile.delete(key);
        throw error;
      },
    );
    pendingByFile.set(key, pending);
  }

  return pending;
}

function readPageContent(page: DocsPage): DocsPageContent | undefined {
  return contentByFile.get(cacheKey(page));
}

// NOTE: after `href="` in a page's HTML, after `](` or `[name]: ` in its Markdown: the same
// characters in a page's code stay as they are
const PAGE_LINK__REGEX = new RegExp(
  String.raw`(href="|\]\(|\]: )${PAGE_LINK__PREFIX}(?://([^/#"\s)]+)/)?([^#"\s)]*)(#[^"\s)]*)?`,
  'g',
);

/**
 * Points the compiled links between pages (`msd:layout/box#props`), in a page's HTML or
 * Markdown, at the URLs {toUrl} gives them. A link it has no URL for stays as it is: the static
 * export reports it.
 */
function resolvePageLinks(
  content: string,
  toUrl: (link: DocsPageLink) => string | undefined,
): string {
  return content.replace(
    PAGE_LINK__REGEX,
    (
      match,
      before: string,
      sectionId: string | undefined,
      pageKey: string,
      hash = '',
    ) => {
      const url = toUrl({ sectionId, pageKey, hash });

      return url === undefined ? match : `${before}${url}`;
    },
  );
}

export { loadPageContent, readPageContent, resolvePageLinks };
