import { describe, expect, it } from '@mainset/cli/test';

import { defineDocsSection, defineDocsSite } from '../define-docs.mjs';
import type { DocsMarkdownModule } from '../docs.types.mjs';
import { renderDocsTextPage } from '../text-pages.mjs';

const page = (
  title: string,
  description: string,
  markdown: string,
  frontmatter: DocsMarkdownModule['meta']['frontmatter'] = {},
): DocsMarkdownModule => ({
  meta: { title, description, headings: [], frontmatter },
  loadContent: async () => ({ html: '' }),
  loadMarkdown: async () => ({ markdown }),
});

const fakeContext = (files: Record<string, unknown>) =>
  Object.assign((key: string) => files[key], {
    keys: () => Object.keys(files),
  });

const createSite = (url?: string) =>
  defineDocsSite({
    title: { en: 'Docs', uk: 'Документація' },
    description: 'All our projects.',
    defaultLocale: 'en',
    locales: { en: { label: 'English' }, uk: { label: 'Українська' } },
    basePath: 'docs',
    prefixDefaultLocale: true,
    ...(url && { url }),
    groups: { packages: { label: 'Packages', description: 'From npm.' } },
    sections: [
      defineDocsSection({
        id: 'ui',
        label: 'UI',
        description: 'Buttons.',
        group: 'packages',
        content: fakeContext({
          './_categories.json': { elements: { path: 'components' } },
          './en/index.md': page(
            'Introduction',
            'Start here.',
            'Read [box](msd:elements/box#size).',
          ),
          './en/01-elements/box.md': page(
            'Box',
            'A box.',
            'See [errors](msd://auth/).',
            { description: 'A box.' },
          ),
          './en/01-elements/draft.md': page('Draft', '', 'Soon.', {
            sidebar: { hidden: true },
          }),
          './uk/index.md': page(
            'Вступ',
            'Почніть тут.',
            'Читайте [box](msd:elements/box).',
          ),
        }),
      }),
      defineDocsSection({
        id: 'auth',
        label: 'Auth',
        content: fakeContext({ './en/index.md': page('Auth', '', 'Sign in.') }),
      }),
    ],
  });

const read = async (pathname: string, basename?: string) => {
  const site = createSite(basename ? undefined : 'https://x.dev');

  return renderDocsTextPage(site, { pathname, ...(basename && { basename }) });
};

describe('renderDocsTextPage', () => {
  it("gives a page as Markdown, its links leading to other pages' Markdown", async () => {
    expect(await read('/en/docs/ui.md')).toEqual({
      contentType: 'text/markdown; charset=utf-8',
      text: '# Introduction\n\nRead [box](https://x.dev/en/docs/ui/components/box.md#size).\n',
    });
    expect((await read('/en/docs/ui/components/box.md'))?.text).toBe(
      '# Box\n\n> A box.\n\nSee [errors](https://x.dev/en/docs/auth.md).\n',
    );
  });

  it('lists the sections of the site, by group', async () => {
    expect(await read('/en/docs/llms.txt')).toEqual({
      contentType: 'text/plain; charset=utf-8',
      text: [
        '# Docs',
        '> All our projects.',
        'Every page is Markdown too: add `.md` to its URL.',
        '## Sections',
        '- [Auth](https://x.dev/en/docs/auth/llms.txt)',
        '## Packages',
        'From npm.',
        '- [UI](https://x.dev/en/docs/ui/llms.txt): Buttons.\n',
      ].join('\n\n'),
    });
  });

  it("lists a section's pages, by category, without the hidden ones", async () => {
    expect((await read('/en/docs/ui/llms.txt'))?.text).toBe(
      [
        '# UI',
        '> Buttons.',
        'All pages in one file: https://x.dev/en/docs/ui/llms-full.txt',
        '## Pages',
        '- [Introduction](https://x.dev/en/docs/ui.md): Start here.',
        '## Elements',
        '- [Box](https://x.dev/en/docs/ui/components/box.md): A box.\n',
      ].join('\n\n'),
    );
  });

  it('gives a section in one file, each page with its URL', async () => {
    expect((await read('/en/docs/ui/llms-full.txt'))?.text).toBe(
      [
        '# UI',
        '> Buttons.',
        '---',
        '# Introduction',
        'Source: https://x.dev/en/docs/ui',
        'Read [box](https://x.dev/en/docs/ui/components/box.md#size).',
        '---',
        '# Box',
        'Source: https://x.dev/en/docs/ui/components/box',
        '> A box.',
        'See [errors](https://x.dev/en/docs/auth.md).\n',
      ].join('\n\n'),
    );
  });

  // NOTE: a title and a description are texts. Whoever shows the Markdown gets no tag of them
  it('has the titles and descriptions of its pages as text', async () => {
    const harm = '<img src=x> [a](b) \\ `c';
    const text = '\\<img src=x> \\[a\\](b) \\\\ \\`c';
    const site = defineDocsSite({
      title: 'Docs',
      defaultLocale: 'en',
      locales: { en: { label: 'English' } },
      sections: [
        defineDocsSection({
          id: 'ui',
          label: 'UI',
          content: fakeContext({
            './en/box.md': page(harm, harm, 'A box.', { description: harm }),
          }),
        }),
      ],
    });
    const readText = async (pathname: string) =>
      (await renderDocsTextPage(site, { pathname }))?.text;

    expect(await readText('/ui/box.md')).toBe(
      `# ${text}\n\n> ${text}\n\nA box.\n`,
    );
    expect(await readText('/ui/llms.txt')).toContain(
      `- [${text}](/ui/box.md): ${text}\n`,
    );
    expect(await readText('/ui/llms-full.txt')).toContain(
      `# ${text}\n\nSource: /ui/box\n\n> ${text}\n`,
    );
  });

  it('speaks the language of the URL', async () => {
    expect((await read('/uk/docs/ui.md'))?.text).toBe(
      '# Вступ\n\nЧитайте [box](https://x.dev/uk/docs/ui/components/box.md).\n',
    );
    expect((await read('/uk/docs/llms.txt'))?.text).toContain('# Документація');
  });

  it("links with the router's basename in a site without a url", async () => {
    expect((await read('/repo/en/docs/ui.md', '/repo'))?.text).toContain(
      '(/repo/en/docs/ui/components/box.md#size)',
    );
    expect(await read('/en/docs/ui.md', '/repo')).toBeNull();
  });

  it.each(['/en/docs/ui', '/en/docs/gone.md', '/llms.txt', '/%E0%A4%A.md'])(
    'leaves %s to the pages',
    async (pathname) => {
      expect(await read(pathname)).toBeNull();
    },
  );

  it('names the npm package of a section, and the folders above its pages', async () => {
    const site = defineDocsSite({
      title: 'Docs',
      defaultLocale: 'en',
      locales: { en: { label: 'English' } },
      sections: [
        defineDocsSection({
          id: 'cli',
          label: 'CLI',
          content: fakeContext({
            './_package.json': { name: '@mainset/cli', version: '1.2.3' },
            './en/guides/start/install.md': page('Install', '', 'Run it.'),
          }),
        }),
      ],
    });

    expect(
      (await renderDocsTextPage(site, { pathname: '/cli/llms.txt' }))?.text,
    ).toBe(
      [
        '# CLI',
        'npm: [@mainset/cli](https://www.npmjs.com/package/@mainset/cli) 1.2.3',
        'All pages in one file: /cli/llms-full.txt',
        '## Guides › Start',
        '- [Install](/cli/guides/start/install.md)\n',
      ].join('\n\n'),
    );
  });

  it('says so where the texts of the pages aren’t: in the browser', async () => {
    const { meta, loadContent } = page('Box', '', '');
    const site = defineDocsSite({
      title: 'Docs',
      defaultLocale: 'en',
      locales: { en: { label: 'English' } },
      sections: [
        defineDocsSection({
          id: 'ui',
          label: 'UI',
          content: fakeContext({ './en/box.md': { meta, loadContent } }),
        }),
      ],
    });

    await expect(
      renderDocsTextPage(site, { pathname: '/ui/box.md' }),
    ).rejects.toThrow('the text of a page is in the server bundle only');
  });
});
