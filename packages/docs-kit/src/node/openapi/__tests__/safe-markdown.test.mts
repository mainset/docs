// @vitest-environment jsdom
import { describe, expect, it, vi } from '@mainset/cli/test';
import { Blob } from 'node:buffer';

import { compileMarkdown } from '../../compile-markdown.mjs';
import { toSafePage, toSafeText } from '../safe-markdown.mjs';
import { computingTime } from './computing-time.mjs';
import { findTags } from './find-tags.mjs';

// NOTE: jsdom is here for its HTML parser. Its `Blob` has no `stream()`, which the highlighter of
// the code needs
vi.stubGlobal('Blob', Blob);

/** {markdown} as a browser gets it */
async function toDocument(markdown: string) {
  const { html } = await compileMarkdown(markdown, {
    filePath: '/site/src/pages/ms-notes/content/en/reference/notes.md',
  });

  return new DOMParser().parseFromString(html, 'text/html');
}

// !SECURITY: each of them got through once, or nearly did
const HARMFUL__TEXTS: [string, string][] = [
  ['a tag', '<img src=x onerror=alert(1)>'],
  ['what is a tag for a browser only', 'a </ b <img/src=x/onerror=y> <?php'],
  ['a comment', 'x <!-- y --> <script>alert(1)</script>'],
  [
    'a tag in the first line of some code, after a sign that ends a line in JavaScript only',
    '```\u2028"><img/src=x/onerror=alert(1)>\ncode\n```',
  ],
  ['the same with tildes', '~~~\u2029"><svg/onload=alert(1)>\ncode\n~~~'],
  ['a live example', '```html preview\n<img src=x>\n```'],
  ['a live example in a list', '- ```html preview\n  <img src=x>\n  ```'],
  ['a tag right after an address', 'https://e.example<img/src=x>'],
  [
    'tags around addresses in one text',
    '<img/src=x>www.e.example<img src=x>www.e.example<img/src=y>',
  ],
  ['a tag right after one without a scheme', 'www.e.example<img/src=x>'],
  ['a tag that ends the address of a link', '[a](https://e.example/<img>) <b>'],
  ['a tag in a link to a page', '[x](./(a/../b)<script>alert(1)</script>.md)'],
  ['a picture', '![x](https://evil.example/x.png)'],
  ['pictures in each other', '![![![x](a.png)](b.png)](c.png)'],
  ['a link that runs', '[x](javascript:alert(1)) <javascript:alert(1)>'],
  ['one with a tab in it', '[x](java&#9;script:alert(1))'],
  ['one with spaces before it', '[x](<  javascript:alert(1)>)'],
  ['one further down', '[x][r]\n\n[r]: <java&#10;script:alert(1)>'],
  ['links that run in each other', '[[[x](data:a)](data:b)](data:c)'],
  [
    'a tag that a lone backtick hides',
    '| a ` | b |\n| --- | --- |\n| ` <img src=x> | `<img src=y>` |',
  ],
];

describe.each([
  ['a page', toSafePage],
  ['a description', toSafeText],
])('%s made of somebody’s text', (_what, toSafe) => {
  it.each(HARMFUL__TEXTS)('shows %s as text', async (_harm, source) => {
    const safe = toSafe(source);
    const page = await toDocument(safe);

    expect(
      page.querySelectorAll('img, script, svg, b, .msd-preview'),
    ).toHaveLength(0);
    page.querySelectorAll('a:not(.msd-heading-anchor)').forEach((link) => {
      expect(link.getAttribute('href')).toMatch(/^(?:https?:\/\/|mailto:)/);
    });
    expect(findTags(safe)).toEqual([]);
  });

  it.each([
    'Plain, with `code`, `<key>` and **bold**.',
    String.raw`a \<b> \\ \[c] 1 < 2 <3 &lt;b>`,
    '1. one\n2. two\n\n> quoted\n\n| a | b |\n| - | - |\n| `x\\|y` | 1 < 2 |',
    '```\n<b>\n```\n\n```sh\ncurl <url>\n```\n\n    <b>',
    '[a](https://e.example/?a=1&b=2#c) <https://e.example> a@e.example',
    '[a](mailto:a@e.example) [b](#note-1) [c](./shared-notes.md#note)',
    'Привіт, `світ` — [нотатка](./нотатки.md#нотатка)',
  ])('leaves what is harmless as it is: %j', (source) => {
    expect(toSafe(source)).toBe(source);
  });

  it('has nothing but its language in the first line of some code', () => {
    expect(toSafe('```html preview\na\n```\n\n~~~\u2028"><b>\nb\n~~~')).toBe(
      '```html\na\n```\n\n~~~\nb\n~~~',
    );
  });

  it('has no footnote, which is at the end of the page, with a heading', () => {
    expect(toSafe('a[^1]\n\n[^1]: b')).toBe('a&#91;^1]\n\n&#91;^1]: b');
  });

  it('has no link to an address that isn’t whole: nobody knows what it’s relative to', () => {
    expect(toSafe('[a](/b) [c](../d.md) [e](//f.example)')).toBe(
      '&#91;a](/b) &#91;c](../d.md) &#91;e](//f.example)',
    );
  });

  it('takes no time for many tags that never end', () => {
    const start = computingTime();

    // NOTE: one parse for each of them would be 16 seconds. More of them only make the parser slow
    toSafe('<!--\n'.repeat(1_000));

    expect(computingTime(start)).toBeLessThan(5_000);
  });

  it('refuses a text that can’t be made safe in a few steps', () => {
    const source = `${'['.repeat(100)}x${'](data:x)'.repeat(100)}`;

    expect(() => toSafe(source)).toThrow('too deep in each other');
  });
});

describe('a description', () => {
  it('has no heading: those of its page have their links', () => {
    expect(toSafeText('# Keys\nMake one.\n\nLimits\n===\n\n## ')).toBe(
      '**Keys**\n\nMake one.\n\n**Limits**',
    );
    expect(toSafeText('```\n# Keys\n```')).toBe('```\n# Keys\n```');
  });

  it.each([
    ['## <b>www.e.example, and more ##', '**&lt;b>www.e.example, and more**'],
    ['x>www.e.example\n---', '**x>www.e.example**'],
    ['one\r\ntwo\r\n===\r\n\r\nthree', '**one\r\ntwo**\r\n\r\nthree'],
    ['> a\n> ===\n> b', '> **a**\n\n> b'],
    ['### C#', '**C#**'],
    ['# #', ''],
    ['##', ''],
  ])('has the words of a heading, however it’s written: %j', (source, text) => {
    expect(toSafeText(source)).toBe(text);
  });

  it.each([
    ['```sh\nls', '```sh\nls\n```'],
    ['~~~~\n```\nls', '~~~~\n```\nls\n~~~~'],
    ['```\nls\n```', '```\nls\n```'],
    ['- ```\n  ls', '- ```\n  ls'],
    ['a\n\n    ls', 'a\n\n    ls'],
  ])('ends the code it begins: %j', (source, text) => {
    expect(toSafeText(source)).toBe(text);
  });

  it('begins and ends with its words', () => {
    expect(toSafeText('\n\n    Hello\n\n')).toBe('Hello');
    expect(toSafeText('')).toBe('');
  });
});
