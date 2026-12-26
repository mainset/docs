import { describe, expect, it } from '@mainset/cli/test';

import { applyDocumentHead } from '../document-head.mjs';

const TEMPLATE = `<!doctype html>
<html lang="en" data-theme="system">
  <head>
    <title>Site</title>
  </head>
  <body></body>
</html>`;

describe('applyDocumentHead', () => {
  it('writes the title, description, lang, dir and links, escaped', () => {
    const html = applyDocumentHead(TEMPLATE, {
      title: 'Box & "friends"',
      description: 'A <box>',
      lang: 'uk',
      dir: 'ltr',
      canonical: 'https://x.dev/uk/box',
      alternates: [
        { hreflang: 'en', href: '/box' },
        { hreflang: 'uk', href: '/uk/box' },
      ],
    });

    expect(html).toContain('<html dir="ltr" lang="uk" data-theme="system">');
    expect(html).toContain('<title>Box &amp; &quot;friends&quot;</title>');
    expect(html).toContain(
      '<meta name="description" content="A &lt;box&gt;" />',
    );
    expect(html).toContain(
      '<link rel="canonical" href="https://x.dev/uk/box" />',
    );
    expect(html).toContain(
      '<link rel="alternate" hreflang="uk" href="/uk/box" />',
    );
  });

  it('writes a text with `$` as it is', () => {
    const text = "$& $' $` $1 $$";
    const html = applyDocumentHead(TEMPLATE, {
      title: text,
      description: text,
      lang: "$' $1",
      canonical: text,
    });

    expect(html).toContain('<html lang="$\' $1" data-theme="system">');
    expect(html).toContain("<title>$&amp; $' $` $1 $$</title>");
    expect(html).toContain('content="$&amp; $\' $` $1 $$"');
    expect(html).toContain('href="$&amp; $\' $` $1 $$"');
  });

  it('leaves the template as it is without a head', () => {
    expect(applyDocumentHead(TEMPLATE, {})).toBe(TEMPLATE);
  });
});
