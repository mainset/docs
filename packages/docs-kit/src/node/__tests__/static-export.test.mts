import { describe, expect, it } from '@mainset/cli/test';

import { extractInternalLinks } from '../static-export.mjs';

describe('extractInternalLinks', () => {
  it('follows the pages a page links to, under the base path only', () => {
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
});
