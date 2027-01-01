import { afterEach, describe, expect, it, vi } from '@mainset/cli/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { exportStaticSite, extractInternalLinks } from '../static-export.mjs';

describe('extractInternalLinks', () => {
  it('reads what a page links to, under the base path only', () => {
    const html = `
      <a href="/ui-stack/ui-core/box#props">Box</a>
      <a class="x" href="/ui-stack/ui-core/grid/?tab=1">Grid</a>
      <a href="/ui-stack/">Home</a>
      <a href="/elsewhere">Elsewhere</a>
      <a href="https://github.com/mainset">GitHub</a>
      <a href="#top">Top</a>
      <link rel="alternate" hreflang="uk" href="/ui-stack/uk/ui-core/box" />
      <link rel="stylesheet" href="/ui-stack/css/main.css" />
      <a href="/ui-stack/assets/report.pdf">PDF</a>
    `;

    expect(extractInternalLinks(html, '/ui-stack/').sort()).toEqual([
      '/ui-stack',
      '/ui-stack/assets/report.pdf',
      '/ui-stack/css/main.css',
      '/ui-stack/ui-core/box',
      '/ui-stack/ui-core/grid',
      '/ui-stack/uk/ui-core/box',
    ]);
  });

  it('with a site url, follows the absolute links to the published site as local pages', () => {
    const html = `
      <link rel="canonical" href="https://mainset.github.io/ui-stack/ui-core/box" />
      <link rel="alternate" hreflang="en" href="https://mainset.github.io/ui-stack/ui-core/box" />
      <link rel="alternate" hreflang="uk" href="https://mainset.github.io/ui-stack/uk/ui-core/box" />
      <a href="https://mainset.github.io/other-site">Other site</a>
      <a href="/ui-core/grid">Grid</a>
    `;

    // built for the root (`/`), published under `/ui-stack`
    expect(extractInternalLinks(html, '/', '/ui-core/box').sort()).toEqual([
      '/ui-core/box',
      '/ui-core/grid',
      '/uk/ui-core/box',
    ]);
  });

  it("reads the site url off the home page's canonical", () => {
    const html = `
      <link rel="canonical" href="https://mainset.github.io/ui-stack/" />
      <link rel="alternate" hreflang="uk" href="https://mainset.github.io/ui-stack/uk" />
    `;

    // the canonical is the page itself, which the crawl has already visited
    expect(
      extractInternalLinks(html, '/ui-stack/', '/ui-stack/').sort(),
    ).toEqual(['/ui-stack', '/ui-stack/uk']);
  });

  it('follows no absolute link of a page that names another one as its own', () => {
    const html = `
      <link rel="canonical" href="https://mainset.github.io/ui-stack/grid" />
      <a href="https://mainset.github.io/ui-stack/box">Box</a>
      <a href="/box">Box</a>
    `;

    expect(extractInternalLinks(html, '/', '/old-grid')).toEqual(['/box']);
  });
});

describe('exportStaticSite', () => {
  const roots: string[] = [];

  afterEach(() => {
    vi.unstubAllEnvs();
    roots.splice(0).forEach((root) => fs.rmSync(root, { recursive: true }));
  });

  type Answer =
    | string
    | { html: string; headers?: Record<string, string> }
    /** What a router throws: a redirect, a status, an error of its own */
    | { thrown: { status: number; location?: string } | string };

  function createProject() {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-kit-export-'));
    const write = (filePath: string, content: string) => {
      const target = path.join(root, 'dist', filePath);

      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content);
    };

    roots.push(root);

    return { root, write };
  }

  /** A project with an SSR build that answers {responses}, by path; anything else is a 404 */
  function createBuild(
    responses: Record<string, Answer>,
    publicFiles: string[] = [],
  ) {
    const { root, write } = createProject();

    write('public/server.html', '');
    publicFiles.forEach((filePath) => write(`public/${filePath}`, 'asset'));
    write(
      'private/ssr-server.config.mjs',
      `const responses = ${JSON.stringify(responses)};
      export default { renderSSRContentByPath: { '/{*any}': async ({ reqUrl }) => {
        const response = responses[reqUrl];
        if (response === undefined) return { html: 'Not found', status: 404 };
        if (typeof response.thrown === 'string') throw new Error(response.thrown);
        if (response.thrown) throw new Response(null, {
          status: response.thrown.status,
          headers: response.thrown.location ? { Location: response.thrown.location } : {},
        });
        return typeof response === 'string' ? { html: response } : response;
      } } };`,
    );

    return {
      root,
      read: (filePath: string) =>
        fs.readFileSync(path.join(root, 'dist/static', filePath), 'utf8'),
    };
  }

  it('writes every page it finds, one with a dot in its name too', async () => {
    const { root, read } = createBuild(
      {
        '/': '<a href="/changes-1.0">1.0</a> <a href="/logo.svg">Logo</a>',
        '/changes-1.0': 'Changes',
      },
      ['logo.svg'],
    );

    expect(await exportStaticSite({ root })).toMatchObject({
      pages: ['/', '/changes-1.0'],
      brokenLinks: [],
    });
    expect(read('changes-1.0/index.html')).toBe('Changes');
    expect(read('logo.svg')).toBe('asset');
    expect(read('404.html')).toBe('Not found');
  });

  it("leaves the build's files alone where they have a folder of their own", async () => {
    vi.stubEnv('PAGES_PATH', '/');
    vi.stubEnv('PUBLIC_PATH', '/docs-assets/');

    const { root, read } = createBuild(
      { '/': '<link rel="stylesheet" href="/docs-assets/css/main.css" />' },
      ['css/main.css'],
    );

    expect((await exportStaticSite({ root })).pages).toEqual(['/']);
    expect(read('docs-assets/css/main.css')).toBe('asset');
  });

  it('writes nothing outside of its folder, and says which link leads there', async () => {
    const { root } = createBuild({
      '/': '<a href="/../../../outside">Up</a>',
      '/../../../outside': 'Outside',
    });

    await expect(exportStaticSite({ root, basePath: '/' })).rejects.toThrow(
      '/../../../outside',
    );
    expect(fs.existsSync(path.join(root, '../outside'))).toBe(false);
  });

  it("writes a page's text versions at their own URLs", async () => {
    const { root, read } = createBuild({
      '/': '<link rel="alternate" type="text/markdown" href="/box.md" />',
      '/box.md': {
        html: '# Box <a href="/nowhere">',
        headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
      },
    });

    expect((await exportStaticSite({ root })).texts).toEqual(['/box.md']);
    expect(read('box.md')).toBe('# Box <a href="/nowhere">');
  });

  it.each([
    ['a page that is not there', '/gone', '/gone (404)'],
    ['a file that is not there', '/gone.svg', '/gone.svg (404)'],
    ['a heading that is not there', '/box#gone', '/box#gone (no such heading)'],
    ['its own missing heading', '#gone', '/#gone (no such heading)'],
    ['a relative link', '../box.md', '../box.md (not a URL of the site)'],
    [
      'an unresolved page link',
      'msd://x/y',
      'msd://x/y (not a URL of the site)',
    ],
  ])('fails on %s', async (_name, href, report) => {
    const { root } = createBuild({
      '/': `<a href="${href}">Link</a> <a href="/box#%D1%80%D0%BE%D0%B7%D0%BC%D1%96%D1%80">Size</a>`,
      '/box': '<h2 id="розмір">Size</h2>',
    });

    await expect(exportStaticSite({ root })).rejects.toThrow(
      `broken links:\n  ${report}\n    linked from: /`,
    );
    await expect(
      exportStaticSite({ root, isBrokenLinkAllowed: true }),
    ).resolves.toMatchObject({
      brokenLinks: [{ href: report, linkedFrom: ['/'] }],
    });
  });

  it('writes a redirect as a page that leads there, and goes on from it', async () => {
    const { root, read } = createBuild({
      '/': { thrown: { status: 302, location: '/en/' } },
      '/en': '<a href="/old">Old</a>',
      '/old': { thrown: { status: 301, location: 'https://x.dev/?q="a"' } },
    });

    expect(await exportStaticSite({ root, basePath: '/' })).toMatchObject({
      pages: ['/en'],
      redirects: ['/ → /en/', '/old → https://x.dev/?q="a"'],
      brokenLinks: [],
    });
    expect(read('index.html')).toContain('content="0; url=/en/"');
    expect(read('old/index.html')).toContain(
      '<a href="https://x.dev/?q=&quot;a&quot;">',
    );
  });

  it('says which link leads to a page that refuses', async () => {
    const { root } = createBuild({
      '/': '<a href="/closed">Closed</a>',
      '/closed': { thrown: { status: 403 } },
    });

    await expect(exportStaticSite({ root })).rejects.toThrow(
      '/closed (403)\n    linked from: /',
    );
  });

  it('looks for a heading as it’s written, when that isn’t an encoded text', async () => {
    const { root } = createBuild({ '/': '<a href="#%E0%A4%A">Half</a>' });

    await expect(exportStaticSite({ root })).rejects.toThrow(
      '/#%E0%A4%A (no such heading)',
    );
  });

  it('writes a page once, however often it’s asked for', async () => {
    const { root } = createBuild({ '/': 'Home' });

    expect(
      (await exportStaticSite({ root, entries: ['/', '/'] })).pages,
    ).toEqual(['/']);
  });

  it('has no page for unknown addresses where the site leads them elsewhere', async () => {
    const { root } = createBuild({
      '/': 'Home',
      '/404': { thrown: { status: 302, location: '/' } },
    });

    await exportStaticSite({ root });

    expect(fs.existsSync(path.join(root, 'dist/static/404.html'))).toBe(false);
  });

  it('stops with the error of a page that breaks', async () => {
    const { root } = createBuild({ '/': { thrown: 'no such icon' } });

    await expect(exportStaticSite({ root })).rejects.toThrow('no such icon');
  });

  it('says what to do when there is nothing to export', async () => {
    const { root, write } = createProject();

    await expect(exportStaticSite({ root })).rejects.toThrow(
      'run `ms-cli web-app --exec build` first',
    );

    write('private/ssr-server.config.mjs', 'export default {};');

    await expect(exportStaticSite({ root })).rejects.toThrow(
      'has no renderSSRContentByPath',
    );
  });
});
