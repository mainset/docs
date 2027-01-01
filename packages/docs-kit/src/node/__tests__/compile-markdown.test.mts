import { describe, expect, it } from '@mainset/cli/test';

import { compileMarkdown } from '../compile-markdown.mjs';

const FILE_PATH = '/repo/src/pages/ui-core/content/en/03-elements/01-box.md';

const compile = (source: string, filePath = FILE_PATH) =>
  compileMarkdown(source, { filePath });

describe('compileMarkdown', () => {
  it('takes the title from the h1 and the description from the first paragraph', async () => {
    const { meta, html } = await compile('# Box\n\nA box with **spacing**.\n');

    expect(meta.title).toBe('Box');
    expect(meta.description).toBe('A box with spacing.');
    expect(html).not.toContain('<h1');
  });

  it('prefers the frontmatter', async () => {
    const { meta } = await compile(
      '---\ntitle: Box element\ndescription: Short.\nsidebar:\n  order: 2\n---\n\n# Box\n\nLong text.\n',
    );

    expect(meta).toMatchObject({
      title: 'Box element',
      description: 'Short.',
      frontmatter: { sidebar: { order: 2 } },
    });
  });

  it('gives headings GitHub ids and lists h2 / h3 for the table of contents', async () => {
    const { meta, html } = await compile(
      '# Box\n\n## Usage\n\n### With `code`\n\n#### Deep\n\n## Usage\n',
    );

    expect(meta.headings).toEqual([
      { depth: 2, id: 'usage', text: 'Usage' },
      { depth: 3, id: 'with-code', text: 'With code' },
      { depth: 2, id: 'usage-1', text: 'Usage' },
    ]);
    expect(html).toContain('<h4 id="deep">');
    expect(html).toContain('<a class="msd-heading-anchor" href="#usage"');
  });

  it('turns links to other pages into page links, by key', async () => {
    const { html, warnings } = await compile(
      '[tokens](../02-theming/04-tokens.md#spacing) [grid](./grid.md) [readme](../../../README.md) [web](https://x.dev)',
    );

    expect(html).toContain('href="msd:theming/tokens#spacing"');
    expect(html).toContain('href="msd:elements/grid"');
    expect(html).toContain('href="https://x.dev"');
    expect(warnings).toEqual([
      'link to "../../../README.md" points outside the "en" pages, so it is left as it is',
    ]);
  });

  it("turns links to another section's pages, and `[name]: url` ones, into page links too", async () => {
    const { html, warnings } = await compile(
      [
        '[errors](../../../../ms-auth/content/en/03-reference/01-errors.md#codes)',
        '[grid], [переклад](../../../../ms-auth/content/uk/index.md)',
        '',
        '[grid]: ./grid.md',
      ].join('\n'),
    );

    expect(html).toContain('href="msd://ms-auth/reference/errors#codes"');
    expect(html).toContain('href="msd:elements/grid"');
    expect(warnings).toEqual([
      expect.stringContaining('ms-auth/content/uk/index.md'),
    ]);
  });

  it('keeps the Markdown, without its frontmatter and title, with the same links', async () => {
    const { markdown } = await compile(
      [
        '---',
        'title: Box',
        '---',
        '',
        '# Box',
        '',
        'See [`./grid.md`](./grid.md "Grid"), [a **bold** one](../02-theming/04-tokens.md#x) and [grid].',
        '',
        '```md',
        '[grid](./grid.md)',
        '```',
        '',
        '[grid]: ./grid.md',
      ].join('\n'),
    );

    expect(markdown).toBe(
      [
        'See [`./grid.md`](msd:elements/grid "Grid"), [a **bold** one](msd:theming/tokens#x) and [grid].',
        '',
        '```md',
        '[grid](./grid.md)',
        '```',
        '',
        '[grid]: msd:elements/grid',
      ].join('\n'),
    );
  });

  it('renders GitHub alerts as ui-core alerts, titled in the page language', async () => {
    const { html } = await compile(
      '> [!WARNING]\n> Mind the gap.\n',
      '/repo/content/uk/x.md',
    );

    expect(html).toContain('ms-alert');
    expect(html).toContain('ms-tone-warning');
    expect(html).toContain('<p class="ms-alert__title">Увага</p>');
    expect(html).toContain('Mind the gap.');
    expect(html).not.toContain('[!WARNING]');
  });

  it('styles tables with ui-core classes and logical alignment', async () => {
    const { html } = await compile('| A | B |\n| :-- | --: |\n| 1 | 2 |\n');

    expect(html).toContain(
      '<div class="ms-table-wrapper" tabindex="0"><table class="ms-table ms-table--size-sm">',
    );
    expect(html).toContain('class="ms-table__cell ms-table__cell--align-end"');
    expect(html).not.toContain('align=');
  });

  it('styles the links and tables inside tables and alerts too', async () => {
    const { html } = await compile(
      [
        '| A |',
        '| --- |',
        '| [grid](./grid.md) |',
        '',
        '> [!NOTE]',
        '> See [web](https://x.dev).',
        '>',
        '> | B |',
        '> | --- |',
        '> | 1 |',
      ].join('\n'),
    );

    expect(html).toContain('<a href="msd:elements/grid" class="ms-link">');
    expect(html).toContain('<a href="https://x.dev" class="ms-link">');
    expect(
      html.match(/<table class="ms-table ms-table--size-sm">/g),
    ).toHaveLength(2);
  });

  it('highlights code and renders `html preview` fences live', async () => {
    const { html } = await compile(
      '```ts\nconst a = 1;\n```\n\n```html preview\n<button class="ms-button">Hi</button>\n```\n',
    );

    expect(html).toContain('<div class="msd-code" data-lang="ts">');
    expect(html).toContain('--shiki-light');
    expect(html).toContain(
      '<div class="msd-preview__canvas"><button class="ms-button">Hi</button>',
    );
  });

  // NOTE: JavaScript ends a line at U+2028, and Markdown doesn't: a language may have anything in it
  it.each(['x"><img/src=x/onerror=alert(1)>', '\u2028"><img/src=x>'])(
    'shows a language that is a tag as text: %j',
    async (language) => {
      const { html } = await compile(`\`\`\`${language}\ncode\n\`\`\``);

      expect(html).not.toContain('<img');
      expect(html).toContain('data-lang="');
    },
  );

  it.each(['constructor', '__proto__', 'nolanguage'])(
    'shows code in a language nobody knows as plain text: %s',
    async (language) => {
      const { html } = await compile(`\`\`\`${language}\ncode\n\`\`\``);

      expect(html).toContain(`data-lang="${language}"`);
      expect(html).toContain('<span>code</span>');
    },
  );

  it("leaves a preview's own headings and tables to the preview", async () => {
    const { meta, html } = await compile(
      [
        '# Heading',
        '',
        '## Example',
        '',
        '```html preview',
        '<h2 class="ms-heading">Section</h2>',
        '<table class="ms-table ms-table--hoverable"><tr><td>1</td></tr></table>',
        '```',
      ].join('\n'),
    );

    expect(meta.headings.map(({ text }) => text)).toEqual(['Example']);
    expect(html).toContain('<h2 class="ms-heading">Section</h2>');
    expect(html).toContain('<table class="ms-table ms-table--hoverable">');
  });

  it('warns about an unknown frontmatter field', async () => {
    const { warnings } = await compile(
      '---\nsidbar:\n  order: 1\n---\n\n# Box\n',
    );

    expect(warnings).toEqual([
      expect.stringContaining('unknown frontmatter field "sidbar"'),
    ]);
  });

  it('fails on invalid frontmatter, with the file and line', async () => {
    await expect(
      compile('---\ntitle: Box\ntags: [a, b]\n---\n\n# Box\n'),
    ).rejects.toThrow(`${FILE_PATH}:3: frontmatter: "[a, b]"`);
  });

  it('names only the file when a field as a whole is wrong', async () => {
    await expect(compile('---\nsidebar: 1\n---\n\n# Box\n')).rejects.toThrow(
      `${FILE_PATH}: frontmatter: "sidebar"`,
    );
  });

  it('cuts a long description at a word, and says that it goes on', async () => {
    const { meta } = await compile(`# Box\n\n${'word '.repeat(60)}\n`);

    expect(meta.description).toMatch(/^(?:word )+word…$/);
    expect(meta.description.length).toBeLessThanOrEqual(200);
  });

  it('leaves a quote as a quote', async () => {
    const { html } = await compile('> Mind the gap.\n\n> **Bold** words.\n');

    expect(html.match(/<blockquote>/g)).toHaveLength(2);
    expect(html).not.toContain('ms-alert');
  });

  it('titles an alert in English where it doesn’t know the language', async () => {
    const { html } = await compile(
      '> [!TIP]\n> Passt.\n',
      '/repo/content/de/x.md',
    );

    expect(html).toContain('<p class="ms-alert__title">Tip</p>');
  });

  it('loads a picture when it comes into view', async () => {
    const { html } = await compile('![A box](https://x.dev/box.png)\n');

    expect(html).toContain(
      '<img src="https://x.dev/box.png" alt="A box" loading="lazy">',
    );
  });

  it('leads from a footnote to its text, under a heading with the id it has', async () => {
    const { meta, html } = await compile('Box[^1]\n\n[^1]: A square.\n');

    expect(meta.headings).toEqual([
      { depth: 2, id: 'footnote-label', text: 'Footnotes' },
    ]);
    expect(html).toContain('href="#user-content-fn-1"');
  });

  it('leaves a link to a file that isn’t a page', async () => {
    const { html, warnings } = await compile('[the file](./box.pdf)\n');

    expect(html).toContain('href="./box.pdf"');
    expect(warnings).toEqual([]);
  });

  it('reads a file that is in no section, and leaves its links', async () => {
    const { meta, html, warnings } = await compile(
      '# Readme\n\n[box](./box.md)\n',
      '/repo/README.md',
    );

    expect(meta.title).toBe('Readme');
    expect(html).toContain('href="./box.md"');
    expect(warnings).toEqual([]);
  });
});
