// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from '@mainset/cli/test';
import { Blob } from 'node:buffer';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { compileMarkdown } from '../../compile-markdown.mjs';
import { importOpenApi } from '../import-openapi.mjs';
import type { OpenApiDescription } from '../openapi.types.mjs';
import { findTags } from './find-tags.mjs';
import { createNotesApi } from './notes-api.mjs';

const REFERENCE__PATH = 'src/pages/ms-notes/content/en/reference';

// NOTE: jsdom is here for its HTML parser. Its `Blob` has no `stream()`, which the highlighter of
// the code needs
vi.stubGlobal('Blob', Blob);

const roots: string[] = [];

afterEach(() => {
  roots.splice(0).forEach((root) => fs.rmSync(root, { recursive: true }));
});

/** A docs site with the section `ms-notes`, and with {files}, by their paths */
function createSite(files: Record<string, unknown>) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-kit-openapi-'));

  roots.push(root);
  fs.mkdirSync(path.join(root, 'src/pages/ms-notes'), { recursive: true });
  Object.entries(files).forEach(([filePath, content]) => {
    const target = path.join(root, filePath);

    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(
      target,
      typeof content === 'string' ? content : JSON.stringify(content),
    );
  });

  return {
    root,
    read: (filePath: string) =>
      fs.readFileSync(path.join(root, filePath), 'utf8'),
    list: () =>
      fs
        .readdirSync(root, { recursive: true, encoding: 'utf8' })
        .filter((filePath) => filePath.endsWith('.md'))
        .sort(),
  };
}

/** The pages made of {description}, each as a reader gets it */
async function referenceOf(description: OpenApiDescription) {
  const { root, read } = createSite({ 'openapi/ms-notes.json': description });
  const [reference] = importOpenApi({ root, files: ['openapi/ms-notes.json'] });
  const pages = await Promise.all(
    (reference?.files ?? []).map(async (file) => {
      const filePath = `src/pages/ms-notes/content/${file}`;
      const compiled = await compileMarkdown(read(filePath), {
        filePath: path.join(root, filePath),
      });

      return [path.basename(file, '.md'), compiled] as const;
    }),
  );

  return Object.fromEntries(pages);
}

describe('a reference made of an OpenAPI file', () => {
  it('has a page for the API, one for each group of routes, one for events and one for errors', () => {
    const { root, list } = createSite({
      'openapi/ms-notes.json': createNotesApi(),
    });

    expect(importOpenApi({ root, files: ['openapi/ms-notes.json'] })).toEqual([
      {
        sectionId: 'ms-notes',
        files: [
          'en/reference/api.md',
          'en/reference/notes.md',
          'en/reference/shared-notes.md',
          'en/reference/events.md',
          'en/reference/errors.md',
        ],
      },
    ]);
    expect(list()).toHaveLength(5);
  });

  it('is in the order of the file, and nobody is asked to edit it', async () => {
    const pages = await referenceOf(createNotesApi());

    expect(
      Object.values(pages).map(({ meta }) => [
        meta.title,
        meta.frontmatter.sidebar?.order,
        meta.frontmatter.editUrl,
      ]),
    ).toEqual([
      ['API', 0, ''],
      ['Notes', 1, ''],
      ['Shared notes', 2, ''],
      ['Events', 3, ''],
      ['Errors', 4, ''],
    ]);
  });

  it('has links that all lead to a heading of one of its pages', async () => {
    const pages = await referenceOf(createNotesApi());
    const headingsOf = (name: string) =>
      pages[name]?.meta.headings.map(({ id }) => id) ?? [];
    const links = Object.entries(pages).flatMap(
      ([name, { html, warnings }]) => {
        expect(warnings).toEqual([]);

        return Array.from(
          html.matchAll(/href="(?:msd:reference\/([^#"]*))?(?:#([^"]*))?"/g),
          ([, page = name, id]) => ({ page, id }),
        );
      },
    );

    expect(links.length).toBeGreaterThan(20);
    links.forEach(({ page, id }) => {
      expect(pages).toHaveProperty(page);
      if (id) expect(headingsOf(page)).toContain(id);
    });
  });

  it('is the same as Markdown, for an assistant', async () => {
    const { notes } = await referenceOf(createNotesApi());

    expect(notes?.markdown).toContain('## Leave a note');
    expect(notes?.markdown).toContain(
      'POST https://api.example.com/notes/v1/notes',
    );
    expect(notes?.markdown).toContain('| `text` | string, **required** |');
    expect(notes?.markdown).toContain(
      '| 422 | `text_too_long` | Say it shorter |',
    );
  });
});

describe('what it writes', () => {
  it('replaces the pages it made before', () => {
    const description = createNotesApi();
    const { root, list } = createSite({ 'openapi/ms-notes.json': description });
    const files = ['openapi/ms-notes.json'];

    importOpenApi({ root, files });
    description.tags?.pop();
    delete description.paths['/shared/{note_id}'];
    fs.writeFileSync(
      path.join(root, 'openapi/ms-notes.json'),
      JSON.stringify(description),
    );
    importOpenApi({ root, files });

    expect(list().map((filePath) => path.basename(filePath))).toEqual([
      'api.md',
      'errors.md',
      'events.md',
      'notes.md',
    ]);
  });

  it('never replaces a page somebody wrote about how it’s made', () => {
    const ownPage = `${REFERENCE__PATH}/how.md`;
    const text =
      '---\ntitle: How\n---\n\n```yaml\n---\n# Generated by `ms-docs openapi` from x.json\n```\n';
    const { root, read } = createSite({
      'openapi/ms-notes.json': createNotesApi(),
      [ownPage]: text,
    });

    expect(() =>
      importOpenApi({ root, files: ['openapi/ms-notes.json'] }),
    ).toThrow('how.md');
    expect(read(ownPage)).toBe(text);
  });

  it('is for a section that the site has', () => {
    const { root, list } = createSite({
      'openapi/ms-nots.json': createNotesApi(),
    });

    expect(() =>
      importOpenApi({ root, files: ['openapi/ms-nots.json'] }),
    ).toThrow('openapi/ms-nots.json: there is no src/pages/ms-nots');
    expect(list()).toEqual([]);
  });

  it('names its file on one line, whatever the file is called', () => {
    const { root, read } = createSite({
      'open\napi/ms-notes.json': createNotesApi(),
    });

    importOpenApi({ root, files: ['open\napi/ms-notes.json'] });

    expect(read(`${REFERENCE__PATH}/api.md`)).toMatch(
      /^---\n# Generated by `ms-docs openapi` from open api\/ms-notes\.json: .*\ntitle: "API"\n/,
    );
  });

  it.each([
    ['in its folder', `${REFERENCE__PATH}/limits.md`],
    ['in a folder of its folder', `${REFERENCE__PATH}/more/limits.md`],
    [
      'in another folder with the same address',
      'src/pages/ms-notes/content/en/03-reference/01-api.md',
    ],
  ])('never replaces a page somebody wrote, %s', (_where, ownPage) => {
    const { root, read, list } = createSite({
      'openapi/ms-notes.json': createNotesApi(),
      [ownPage]: '# By hand',
    });

    expect(() =>
      importOpenApi({ root, files: ['openapi/ms-notes.json'] }),
    ).toThrow('move');
    expect(list()).toEqual([ownPage]);
    expect(read(ownPage)).toBe('# By hand');
  });

  it('is never the reference of two APIs at once', () => {
    const files = ['a/ms-notes.json', 'b/ms-notes.json'];
    const { root, list } = createSite({
      [files[0]!]: createNotesApi(),
      [files[1]!]: createNotesApi(),
    });

    expect(() => importOpenApi({ root, files })).toThrow(
      'b/ms-notes.json: a/ms-notes.json is for the same section',
    );
    expect(list()).toEqual([]);
  });

  it('is beside the section’s first, when a section has two APIs', async () => {
    const files = ['openapi/ms-notes.json', 'openapi/ms-notes.archive.json'];
    const { root, list, read } = createSite({
      [files[0]!]: createNotesApi(),
      [files[1]!]: createNotesApi(),
    });

    expect(importOpenApi({ root, files })[1]).toEqual({
      sectionId: 'ms-notes',
      files: [
        'en/archive-reference/api.md',
        'en/archive-reference/notes.md',
        'en/archive-reference/shared-notes.md',
        'en/archive-reference/events.md',
        'en/archive-reference/errors.md',
      ],
    });
    expect(list()).toHaveLength(10);

    // One that is made again leaves the other as it was.
    fs.rmSync(path.join(root, REFERENCE__PATH), { recursive: true });
    importOpenApi({ root, files: [files[1]!] });
    expect(list()).toHaveLength(5);

    const { html } = await compileMarkdown(
      read('src/pages/ms-notes/content/en/archive-reference/api.md'),
      {
        filePath: path.join(
          root,
          'src/pages/ms-notes/content/en/archive-reference/api.md',
        ),
      },
    );
    expect(html).toContain('archive-reference/notes');
    expect(html).not.toContain('msd:reference/');
  });

  it.each([
    'openapi/ms-notes..json',
    'openapi/ms-notes.an archive.json',
    'openapi/ms-notes.archive.old.json',
    'openapi/ms-notes.Archive.json',
  ])('is in no folder that isn’t a name: %s', (file) => {
    const { root, list } = createSite({ [file]: createNotesApi() });

    expect(() => importOpenApi({ root, files: [file] })).toThrow(
      'it has to have the name of a section',
    );
    expect(list()).toEqual([]);
  });

  it('is in the language it’s asked for', () => {
    const { root, list } = createSite({
      'openapi/ms-notes.json': createNotesApi(),
    });

    importOpenApi({ root, files: ['openapi/ms-notes.json'], locale: 'de' });

    expect(list()).toContain('src/pages/ms-notes/content/de/reference/api.md');
  });

  it('stays in the section, whatever language it’s asked for', () => {
    const { root, list } = createSite({
      'openapi/ms-notes.json': createNotesApi(),
      'out/reference/own.md': '# By hand',
    });

    ['../../../../out', '/out', '..', ''].forEach((locale) => {
      expect(() =>
        importOpenApi({ root, files: ['openapi/ms-notes.json'], locale }),
      ).toThrow(`“${locale}” isn’t a locale`);
    });
    expect(list()).toEqual(['out/reference/own.md']);
  });
});

describe('a file that can’t be read', () => {
  const broken = (change: (api: OpenApiDescription) => void) => {
    const api = createNotesApi();

    change(api);

    return api;
  };

  it.each([
    ['isn’t JSON', '{ "openapi"', 'isn’t JSON'],
    ['is a list', '[]', 'isn’t OpenAPI 3.1'],
    ['is another kind of JSON', { name: 'notes' }, 'isn’t OpenAPI 3.1'],
    ['is Swagger 2', { swagger: '2.0', paths: {} }, 'it’s version 2.0'],
    ['is OpenAPI 3.0', { openapi: '3.0.3' }, 'it’s version 3.0.3'],
    ['has no title', { openapi: '3.1.0', info: {} }, '“title” is missing'],
    [
      'has no routes',
      broken((api) => {
        api.paths = {};
      }),
      'no routes',
    ],
    [
      'names a schema that isn’t there',
      broken((api) => {
        delete api.components?.schemas?.Comment;
      }),
      '#/components/schemas/Comment',
    ],
    [
      'names one in another file',
      broken((api) => {
        api.components!.schemas!.Note = { $ref: 'https://evil.example/x.json' };
      }),
      'https://evil.example/x.json',
    ],
    [
      'says something the pages couldn’t show',
      broken((api) => {
        Object.assign(api.components!.schemas!.Note!, { allOf: [{}] });
      }),
      'openapi/ms-notes.json: components > schemas > Note: “allOf” can’t be shown',
    ],
    [
      'asks for another kind of key',
      broken((api) => {
        Object.assign(api.components.securitySchemes!.apiKey!, {
          type: 'oauth2',
        });
      }),
      'apiKey',
    ],
    [
      'has a group with no letter in its name',
      broken((api) => {
        api.paths['/shared/{note_id}']!.get!.tags = ['../..'];
      }),
      '../..',
    ],
    [
      'has a group named as another page',
      broken((api) => {
        api.paths['/shared/{note_id}']!.get!.tags = ['Errors'];
      }),
      'errors.md',
    ],
    [
      'has a group with the address of another one',
      broken((api) => {
        api.paths['/shared/{note_id}']!.get!.tags = ['01-notes'];
      }),
      '01-notes.md',
    ],
    // NOTE: on a Mac these are two names of one file
    [
      'has two groups with one name, written in two ways',
      broken((api) => {
        api.paths['/shared/{note_id}']!.get!.tags = ['Cafe\u0301'];
        api.paths['/notes']!.get!.tags = ['Caf\u00e9'];
      }),
      'rename a group',
    ],
    [
      'has two groups with one name, in an old spelling',
      broken((api) => {
        api.paths['/shared/{note_id}']!.get!.tags = ['Note\u017f'];
      }),
      'rename a group',
    ],
    [
      'has a group named as the page of its folder',
      broken((api) => {
        api.paths['/shared/{note_id}']!.get!.tags = ['Index'];
      }),
      'the group “Index” needs another name',
    ],
    [
      'has a group with a name no file can have',
      broken((api) => {
        api.paths['/shared/{note_id}']!.get!.tags = ['ї'.repeat(300)];
      }),
      'needs a shorter name',
    ],
  ])(
    'stops it when it %s, and nothing is written',
    (_what, content, reason) => {
      const { root, list } = createSite({
        'openapi/ms-good.json': createNotesApi(),
        'openapi/ms-notes.json': content,
        'src/pages/ms-good/index.ts': '',
      });

      expect(() =>
        importOpenApi({
          root,
          files: ['openapi/ms-good.json', 'openapi/ms-notes.json'],
        }),
      ).toThrow(reason);
      expect(() =>
        importOpenApi({ root, files: ['openapi/ms-notes.json'] }),
      ).toThrow('openapi/ms-notes.json');
      expect(list()).toEqual([]);
    },
  );

  it('is named when it isn’t there, or when none is given', () => {
    const { root } = createSite({ 'openapi/it is.json': createNotesApi() });

    expect(() => importOpenApi({ root, files: [] })).toThrow('which files?');
    expect(() => importOpenApi({ root, files: ['openapi/gone.json'] })).toThrow(
      'openapi/gone.json',
    );
    expect(() =>
      importOpenApi({ root, files: ['openapi/it is.json'] }),
    ).toThrow('name of a section');
  });
});

// !SECURITY: an OpenAPI file may be somebody else's. Whatever it says is read, never run.
describe('a file by somebody who means harm', () => {
  // NOTE: what OpenAPI has as text, or as a name that somebody chose
  const TEXT_FIELDS = new Set([
    'title',
    'description',
    'summary',
    'operationId',
    'name',
    'pattern',
    'format',
    'const',
    'default',
    'example',
  ]);
  const NAMED_FIELDS = new Set([
    'properties',
    'webhooks',
    'headers',
    'x-error-codes',
    'x-permissions',
  ]);

  const poisonValues = (value: unknown, payload: string): unknown =>
    JSON.parse(JSON.stringify(value), (_key, child) =>
      typeof child === 'string' ? payload : child,
    );

  /** {value} with {payload} wherever somebody could have written a text */
  function poison(value: unknown, payload: string, key = ''): unknown {
    if (TEXT_FIELDS.has(key) && typeof value !== 'object') return payload;
    if (key === 'example') return poisonValues(value, payload);
    // NOTE: these name what is somewhere else in the file, and has the payload there too
    if (
      Array.isArray(value) &&
      ['apiKey', 'x-error-codes', 'required'].includes(key)
    ) {
      return value.map((name) => `${name}${payload}`);
    }

    if (Array.isArray(value)) {
      return ['enum', 'examples', 'tags'].includes(key) &&
        value.every((item) => typeof item !== 'object')
        ? value.map(() => payload)
        : value.map((item) => poison(item, payload));
    }

    if (typeof value !== 'object' || value === null) return value;

    return Object.fromEntries(
      Object.entries(value).map(([name, child]) => [
        NAMED_FIELDS.has(key) ? `${name}${payload}` : name,
        poison(child, payload, name),
      ]),
    );
  }

  it.each([
    ['a script', '<script>alert(1)</script>'],
    ['a script after an empty line', 'Hello\n\n<script>alert(1)</script>'],
    ['a script that looks like code', '    <script>alert(1)</script>'],
    ['an image that runs one', '<img src=x onerror=alert(1)>'],
    [
      'a tag that hides a backtick',
      '<a title="`"> `<img src=x onerror=alert(1)>`',
    ],
    ['the end of some code', '`</code><script>alert(1)</script>'],
    ['the end of a cell', '| <script>alert(1)</script> |'],
    ['the end of a comment', '--> <script>alert(1)</script> <!--'],
    ['a live example', '```html preview\n<script>alert(1)</script>\n```'],
    ['a language that is a tag', '```x"><script>alert(1)</script>\ny\n```'],
    ['a link that runs something', '[read](javascript:alert(1))'],
    [
      'the same, hidden',
      '[read](&#106;avascript&colon;alert(1)) <javascript:alert(1)>',
    ],
    ['the same, further down', '[read][r]\n\n[r]: javascript:alert(1)'],
    [
      'a picture from elsewhere',
      '![x](https://evil.example/x.png) ![y][r]\n\n[r]: https://evil.example/y.png',
    ],
    ['the end of the frontmatter', 'x"\n---\n<script>alert(1)</script>'],
    [
      'a tag after what ends a line in JavaScript only',
      '```\u2028"><img/src=x/onerror=alert(1)>\ny\n```',
    ],
    ['a tag right after an address', 'https://e.example<img/src=x/onerror=y>'],
    [
      'a tag in the address of a page',
      '[x](./(a/../b)<script>alert(1)</script>.md)',
    ],
    ['code that never ends', '```\n<script>alert(1)</script>'],
    ['a lone backtick before a tag', 'a ` b <img src=x onerror=alert(1)>'],
  ])('shows %s as text', async (_what, payload) => {
    const description = poison(createNotesApi(), payload) as OpenApiDescription;
    // NOTE: a payload that is a group's name would be one page for all of them
    description.openapi = '3.1.1';
    const pages = await referenceOf(description);

    expect(Object.keys(pages).length).toBeGreaterThanOrEqual(4);
    Object.values(pages).forEach(({ html, markdown }) => {
      const page = new DOMParser().parseFromString(html, 'text/html');

      expect(
        page.querySelectorAll('script, img, iframe, [onerror], .msd-preview'),
      ).toHaveLength(0);
      page.querySelectorAll('a').forEach((link) => {
        expect(link.getAttribute('href')).not.toMatch(/^\s*javascript:/i);
      });
      // NOTE: whoever shows the Markdown gets no HTML of the file either
      expect(findTags(markdown)).toEqual([]);
    });
  });

  /** {value} where everything that can have a description has {text} as one */
  function describeAll(value: unknown, text: string, key = ''): unknown {
    if (key === 'example' || typeof value !== 'object' || value === null) {
      return value;
    }

    if (Array.isArray(value)) {
      return value.map((item) => describeAll(item, text));
    }

    const { type } = value as { type?: unknown };
    // NOTE: a field may have the name `type` too, and is a thing then
    const canHaveOne =
      typeof type === 'string' ||
      Array.isArray(type) ||
      ['anyOf', 'content', 'description', 'in', 'summary'].some(
        (name) => name in value,
      );

    return {
      ...Object.fromEntries(
        Object.entries(value).map(([name, child]) => [
          name,
          key === 'x-permissions' ? text : describeAll(child, text, name),
        ]),
      ),
      ...(canHaveOne && { description: text }),
    };
  }

  /** The headings of the whole reference, when its pages are read as one: `llms-full.txt` */
  async function headingsWith(text: string) {
    const pages = await referenceOf(
      describeAll(createNotesApi(), text) as OpenApiDescription,
    );
    const { meta } = await compileMarkdown(
      Object.values(pages)
        .map(({ markdown }) => markdown)
        .join('\n\n'),
      { filePath: '/site/src/pages/ms-notes/content/en/reference/all.md' },
    );

    return meta.headings;
  }

  it.each([
    ['code', '```\nid,name\n```'],
    ['code between tildes', '~~~\nid\n~~~'],
    ['code that never ends', '```\nid'],
    ['code that never ends in a list', '- ```\n  id'],
    ['a list with a line under it', '- one\n==='],
    ['another list with a line under it', '- Get a note\n---'],
    ['a quote with a line under it', '> one\n> ==='],
    ['a heading', '## Get a note\n\nSee below.'],
    ['words with a line under them', 'Get a note\n---'],
    ['a line', '---'],
    ['a footnote', 'one[^1]\n\n[^1]: two'],
    ['a table', '| a |\n| --- |\n| b |'],
    ['a comment that never ends', '<!-- one'],
  ])(
    'hides no route and adds no heading with %s as its words',
    async (_what, text) => {
      expect(await headingsWith(text)).toEqual(await headingsWith('Words.'));
    },
  );
});
