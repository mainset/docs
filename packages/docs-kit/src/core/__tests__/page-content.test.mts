import { describe, expect, it, vi } from '@mainset/cli/test';

import type { DocsPageLink } from '../content-path.mjs';
import type { DocsPage } from '../docs.types.mjs';
import {
  loadPageContent,
  readPageContent,
  resolvePageLinks,
} from '../page-content.mjs';

const fakePage = (filePath: string, loadContent: DocsPage['loadContent']) =>
  ({ sectionId: 'test', filePath, loadContent }) as DocsPage;

describe('page content', () => {
  it('gives page links their URLs, in HTML and in Markdown', () => {
    const toUrl = ({ sectionId = 'ui-core', pageKey, hash }: DocsPageLink) =>
      `/uk/${sectionId}/${pageKey}${hash}`;

    expect(
      resolvePageLinks(
        '<a href="msd:layout/box#props">Box</a> <a href="msd:">Intro</a> <a href="msd://auth/errors">Errors</a> <a href="https://x.dev">x</a>',
        toUrl,
      ),
    ).toBe(
      '<a href="/uk/ui-core/layout/box#props">Box</a> <a href="/uk/ui-core/">Intro</a> <a href="/uk/auth/errors">Errors</a> <a href="https://x.dev">x</a>',
    );
    expect(
      resolvePageLinks(
        '[Box](msd:layout/box#props) [Errors](msd://auth/ "All") [grid]\n\n[grid]: msd:#top\n\n`msd:code`',
        toUrl,
      ),
    ).toBe(
      '[Box](/uk/ui-core/layout/box#props) [Errors](/uk/auth/ "All") [grid]\n\n[grid]: /uk/ui-core/#top\n\n`msd:code`',
    );
  });

  it('leaves a link without a URL as it is', () => {
    const html = '<a href="msd://gone/x">Gone</a>';

    expect(resolvePageLinks(html, () => undefined)).toBe(html);
  });

  it('loads a page once, then reads it synchronously', async () => {
    const loadContent = vi.fn(async () => ({ html: '<p>Box</p>' }));
    const page = fakePage('en/box.md', loadContent);

    expect(readPageContent(page)).toBeUndefined();
    await Promise.all([loadPageContent(page), loadPageContent(page)]);
    await loadPageContent(page);

    expect(loadContent).toHaveBeenCalledTimes(1);
    expect(readPageContent(page)).toEqual({ html: '<p>Box</p>' });
  });

  it('tries again after a failed load (a chunk on a flaky network)', async () => {
    const loadContent = vi
      .fn<DocsPage['loadContent']>()
      .mockRejectedValueOnce(new Error('ChunkLoadError'))
      .mockResolvedValueOnce({ html: '<p>Grid</p>' });
    const page = fakePage('en/grid.md', loadContent);

    await expect(loadPageContent(page)).rejects.toThrow('ChunkLoadError');
    await expect(loadPageContent(page)).resolves.toEqual({
      html: '<p>Grid</p>',
    });
  });
});
