import { describe, expect, it } from '@mainset/cli/test';

import { openApiPages } from '../openapi-pages.mjs';
import type { OpenApiDescription } from '../openapi.types.mjs';
import { readOpenApi } from '../read-openapi.mjs';
import { createNotesApi } from './notes-api.mjs';

const pagesOf = (description: OpenApiDescription) =>
  Object.fromEntries(
    openApiPages(description, {
      sectionId: 'ms-notes',
      source: 'openapi/ms-notes.json',
    }).map(({ fileName, content }) => [fileName, content]),
  );

/** The part of a page under {heading}, to the next one of the same level */
function partOf(page: string | undefined, heading: string) {
  const [, level = ''] = /^(#+) /.exec(heading) ?? [];
  const [, part = ''] = page?.split(`\n${heading}\n`) ?? [];

  return part.split(new RegExp(`^#{1,${level.length}} `, 'm'))[0]!.trim();
}

const pages = pagesOf(createNotesApi());

describe('the page of the API', () => {
  const page = pages['api.md'];

  it('says where the API is and how to get in', () => {
    expect(page).toContain('Notes that your team leaves each other.');
    expect(page).toContain('**Base URL:** `https://api.example.com/notes/v1`');
    expect(partOf(page, '## The key')).toBe(
      'An API key, made in the console.\n\n```http\nAuthorization: Bearer <key>\n```',
    );
  });

  it('lists every route by its group, with who may call it', () => {
    expect(partOf(page, '### Notes')).toBe(
      [
        '| Route | What it does | Who may call it |',
        '| --- | --- | --- |',
        '| `GET /notes` | [List notes](./notes.md#list-notes) | Every key |',
        '| `POST /notes` | [Leave a note](./notes.md#leave-a-note) | A key with the permission `full` |',
        '| `GET /notes/{note_id}` | [Get a note](./notes.md#get-a-note) | Every key |',
        '| `DELETE /notes/{note_id}` | [Delete a note](./notes.md#delete-a-note) | A key with the permission `full` |',
        '| `POST /notes/{note_id}/archive` | [Archive a note](./notes.md#archive-a-note) | A key with the permission `full` |',
      ].join('\n'),
    );
    expect(partOf(page, '### Shared notes')).toContain(
      '[Read a shared note](./shared-notes.md#read-a-shared-note) | Anybody, without a key |',
    );
  });

  it('leads to the events and the errors', () => {
    expect(page).toContain('[Events](./events.md)');
    expect(page).toContain('[Errors](./errors.md)');
  });
});

describe('a route', () => {
  it('has its address, who may call it, and what it takes', () => {
    const route = partOf(pages['notes.md'], '## Leave a note');

    expect(route).toContain(
      '```http\nPOST https://api.example.com/notes/v1/notes\n```\n\nWith its text, or from a template.\n\n**Who may call it:** A key with the permission `full`',
    );
    expect(route).toContain(
      [
        '**Headers**',
        '',
        '| Name | Type | What it is |',
        '| --- | --- | --- |',
        '| `Idempotency-Key` | string, **required** | The same for each try of the same request. Up to 256 characters. Such as `note-1042` |',
      ].join('\n'),
    );
  });

  it('shows each of the bodies it takes, with its fields', () => {
    const route = partOf(pages['notes.md'], '## Leave a note');

    expect(route).toContain(
      [
        '**Body,** as JSON: one of these',
        '',
        '**New note.** A text of your own.',
        '',
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `text` | string, **required** | What it says. Up to 500 characters |',
        '| `tags` | array of object | To find it by |',
        '| `tags[].name` | string, **required** | One word. Matches `^[a-z\\|]+$` |',
        '| `color` | string | Its paper. One of `red`, `green`. `green` if it’s left out |',
        '',
        '**Note from template.** A text you wrote before.',
      ].join('\n'),
    );
  });

  it('has an example of the request and of the answer', () => {
    const route = partOf(pages['notes.md'], '## Leave a note');

    expect(route).toContain(
      "```bash\ncurl 'https://api.example.com/notes/v1/notes' \\\n  -H \"Authorization: Bearer $MS_NOTES_API_KEY\" \\\n  -H 'Idempotency-Key: note-1042' \\",
    );
    expect(route).toContain(
      [
        '**Answer `201`:** [Note](#note)',
        '',
        '| Header | Type | What it is |',
        '| --- | --- | --- |',
        '| `Idempotent-Replayed` | string | `true`: this was done before. Not always there |',
        '',
        '```json',
        '{',
        '  "id": "note_7k2m",',
      ].join('\n'),
    );
  });

  it('has the fields of an answer that has no name', () => {
    const route = partOf(pages['notes.md'], '## List notes');

    expect(route).toContain(
      [
        '**In the query**',
        '',
        '| Name | Type | What it is |',
        '| --- | --- | --- |',
        '| `limit` | integer | How many at most. 1 to 100. `50` if it’s left out |',
        '| `author_id` | string | Only those of this person. Up to 200 characters. Such as `user-7` |',
      ].join('\n'),
    );
    expect(route).toContain(
      [
        '**Answer `200`**',
        '',
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `object` | string | Always `list` |',
        '| `data` | array of [Note](#note) | This page’s. Up to 100 items |',
      ].join('\n'),
    );
  });

  it('has nothing to show for an answer without a body', () => {
    expect(partOf(pages['notes.md'], '## Delete a note')).toContain(
      '**Answer `204`:** nothing\n\n**Errors**',
    );
  });

  it('lists what it refuses, and where the rest is', () => {
    expect(partOf(pages['notes.md'], '## Get a note')).toContain(
      [
        '**Errors**',
        '',
        '| Status | Code | What it means, and what to do |',
        '| --- | --- | --- |',
        '| 404 | `note_not_found` | There is none with this id |',
        '',
        'And those that [every route](./errors.md#on-every-route) may answer.',
      ].join('\n'),
    );
  });

  it('shows an error that has no code', () => {
    expect(partOf(pages['shared-notes.md'], '## Read a shared note')).toContain(
      '| 410 |  | It isn’t shared any more |',
    );
  });
});

describe('what the file says in its own words', () => {
  it('has the description of an answer, when it says more than its status', () => {
    const description = createNotesApi();

    description.paths['/notes/{note_id}']!.delete!.responses![204] = {
      description: 'It’s gone, with its comments',
    };

    expect(
      partOf(pagesOf(description)['notes.md'], '## Delete a note'),
    ).toContain('**Answer `204`:** nothing\n\nIt’s gone, with its comments.');
  });

  it('has the code of a text as it is, with a language or without one', () => {
    const description = createNotesApi();
    const text =
      'Try:\n\n    notes --list\n\n```\nnotes\n```\n\n```sh\nnotes -l\n```';

    description.paths['/notes']!.get!.description = text;

    expect(partOf(pagesOf(description)['notes.md'], '## List notes')).toContain(
      `\n\n${text}\n\n`,
    );
  });

  it('leaves a text of several lines as it is', () => {
    const description = createNotesApi();

    description.paths['/notes']!.get!.description = 'One of:\n\n- new\n- old';

    expect(partOf(pagesOf(description)['notes.md'], '## List notes')).toContain(
      '\n\nOne of:\n\n- new\n- old\n\n**Who',
    );
  });

  it('knows the parameters that all methods of an address have', () => {
    const description = createNotesApi();
    const item = description.paths['/notes/{note_id}']!;

    item.parameters = item.get!.parameters!;
    delete item.get!.parameters;

    expect(partOf(pagesOf(description)['notes.md'], '## Get a note')).toContain(
      '| `note_id` | string, **required** | The note. Such as `note_7k2m` |',
    );
  });
});

describe('the things an API answers', () => {
  it('are once in the reference, and linked from everywhere', () => {
    const things = partOf(pages['notes.md'], '## Objects');

    expect(partOf(pages['notes.md'], '### Note')).toBe(
      [
        'What somebody wrote.',
        '',
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `id` | string | Its id |',
        '| `object` | string | Always `note` |',
        '| `text` | string | What it says |',
        '| `color` | string or null | Its paper. `red`: read it first. One of `red`, `green` |',
        '| `author_id` | string | Who wrote it |',
        '| `created_at` | string (date-time) | When it was written |',
      ].join('\n'),
    );
    expect(things.match(/^### .*$/gm)).toEqual([
      '### Note',
      '### Note with comments',
      '### Comment',
    ]);
    expect(pages['shared-notes.md']).toContain(
      '**Answer `200`:** [Note](./notes.md#note)',
    );
    expect(pages['shared-notes.md']).not.toContain('## Objects');
  });

  it('say only what they have more than another', () => {
    expect(partOf(pages['notes.md'], '### Note with comments')).toBe(
      [
        'A note, with its comments.',
        '',
        'Every field of [Note](#note), and:',
        '',
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `comments` | array of [Comment](#comment) | What others said of it. Up to 20 items |',
      ].join('\n'),
    );
  });

  it('say what they have more than the one they are closest to', () => {
    const description = createNotesApi();
    const schemas = description.components!.schemas!;

    schemas.NoteWithHistory = {
      ...schemas.NoteWithComments!,
      properties: {
        ...schemas.NoteWithComments!.properties,
        history: { type: 'string' },
      },
    };
    description.paths['/notes/{note_id}']!.delete!.responses![200] = {
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/NoteWithHistory' },
        },
      },
    };

    expect(
      partOf(pagesOf(description)['notes.md'], '### Note with history'),
    ).toContain(
      'Every field of [Note with comments](#note-with-comments), and:\n\n| Field | Type | What it is |\n| --- | --- | --- |\n| `history` |',
    );
  });

  it('keep their link when a route has the same name', () => {
    const description = createNotesApi();

    description.paths['/notes']!.get!.summary = 'Note';

    const page = pagesOf(description)['notes.md'];

    expect(page).toContain('\n## Note\n');
    expect(page).toContain('[Note](#note-1)');
  });

  it('can be a single value, or one of several', () => {
    const description = createNotesApi();
    const schemas = description.components!.schemas!;

    schemas.Note!.properties!.color = { $ref: '#/components/schemas/Color' };
    schemas.Color = { type: 'string', enum: ['red'], description: 'A color' };
    schemas.Comment = {
      description: 'Text or a picture',
      oneOf: [
        { type: 'object', properties: { text: { type: 'string' } } },
        { $ref: '#/components/schemas/Color' },
      ],
    };

    const page = pagesOf(description)['notes.md'];

    expect(partOf(page, '### Color')).toBe('string. A color. One of `red`.');
    expect(partOf(page, '### Comment')).toBe(
      [
        'Text or a picture.',
        '',
        'One of these:',
        '',
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `text` | string | Not always there |',
        '',
        '**Color.** string. A color. One of `red`.',
      ].join('\n'),
    );
  });
});

describe('the page of the events', () => {
  const page = pages['events.md'];

  it('lists them, and shows once what all of them have', () => {
    expect(page).toContain(
      '| [`note.created`](#notecreated) | Somebody left a note: `note_id` |',
    );
    expect(partOf(page, '## What every message has')).toContain(
      [
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `id` | string | The same each time it’s sent |',
        '| `object` | string | Always `event` |',
        '| `type` | string | What happened |',
      ].join('\n'),
    );
    expect(partOf(page, '## What every message has')).toContain(
      '```json\n{\n  "id": "msg_1",',
    );
  });

  it('says of each what it’s about', () => {
    expect(partOf(page, '## `note.created`')).toBe(
      [
        'Somebody left a note: `note_id`.',
        '',
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `data` | object | What it’s about |',
        '| `data.note` | [Note](./notes.md#note) | As it was then |',
      ].join('\n'),
    );
  });

  it('isn’t there without events', () => {
    const description = createNotesApi();

    delete description.webhooks;

    const withoutEvents = pagesOf(description);

    expect(withoutEvents).not.toHaveProperty(['events.md']);
    expect(withoutEvents['api.md']).not.toContain('events.md');
  });
});

describe('the page of the errors', () => {
  const page = pages['errors.md'];

  it('shows the shape of one', () => {
    expect(partOf(page, '## What an error looks like')).toBe(
      [
        '```json\n{\n  "error": {\n    "code": "validation_failed"\n  }\n}\n```',
        '',
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `error` | object |  |',
        '| `error.code` | string | What went wrong |',
        '| `error.details` | object | What else there is to say. Not always there |',
      ].join('\n'),
    );
  });

  it('has every code, by its status', () => {
    expect(partOf(page, '## On every route')).toBe(
      [
        '| Status | Code | What it means, and what to do |',
        '| --- | --- | --- |',
        '| 400 | `validation_failed` | A field isn’t valid |',
        '| 429 | `too_many_requests` | Wait for `Retry-After` |',
      ].join('\n'),
    );
    expect(partOf(page, '## On some routes')).toContain(
      '| 400 | `invalid_cursor` | Begin again without one |\n| 404 | `note_not_found` |',
    );
  });

  it('isn’t there for an API that doesn’t list its codes', () => {
    const description = createNotesApi();

    delete description['x-error-codes'];

    const withoutCodes = pagesOf(description);

    expect(withoutCodes).not.toHaveProperty(['errors.md']);
    expect(withoutCodes['api.md']).not.toContain('errors.md');
    expect(withoutCodes['notes.md']).not.toContain('errors.md');
    expect(withoutCodes['notes.md']).toContain(
      '| 404 | `note_not_found` | `note_not_found`: There is none with this id |',
    );
  });
});

describe('an API that is written in another way', () => {
  it('may not say in words what a permission is', () => {
    const description = createNotesApi();
    const [scheme] = Object.values(description.components!.securitySchemes!);

    delete scheme!['x-permissions'];

    const page = pagesOf(description)['notes.md'];

    expect(partOf(page, '## Leave a note')).toContain(
      '**Who may call it:** A key with the permission `write`\n',
    );
  });

  it('may share an answer between its routes', () => {
    const description = createNotesApi();
    const { responses } = description.paths['/notes/{note_id}']!.get!;
    const answer = responses!['200']!;

    Object.assign(description.components!, { responses: { Note: answer } });
    Object.assign(responses!, { 200: { $ref: '#/components/responses/Note' } });

    const read = readOpenApi(JSON.stringify(description));

    expect(pagesOf(read)['notes.md']).toBe(pages['notes.md']);
  });

  it('may have a name for its error', () => {
    const description = createNotesApi();
    const withErrorNamed = JSON.parse(
      JSON.stringify(description),
      (_name, value) =>
        value?.properties?.error
          ? { $ref: '#/components/schemas/ApiError' }
          : value,
    );
    const shape = partOf(pages['errors.md'], '## What an error looks like');

    withErrorNamed.components.schemas.ApiError = {
      type: 'object',
      required: ['error'],
      properties: {
        error: {
          type: 'object',
          required: ['code'],
          properties: {
            code: {
              type: 'string',
              description: 'What went wrong',
              examples: ['validation_failed'],
            },
            details: {
              type: 'object',
              description: 'What else there is to say',
            },
          },
        },
      },
    };

    expect(
      partOf(
        pagesOf(withErrorNamed)['errors.md'],
        '## What an error looks like',
      ),
    ).toBe(shape);
  });

  it('may say what any other answer is', () => {
    const description = createNotesApi();

    delete description['x-error-codes'];
    description.paths['/notes/{note_id}']!.get!.responses = {
      default: { description: 'Something went wrong' },
    };

    expect(partOf(pagesOf(description)['notes.md'], '## Get a note')).toContain(
      '| Any other |  | Something went wrong |',
    );
  });

  it('may have a field that is one of several things', () => {
    const description = createNotesApi();
    const { properties } = description.components!.schemas!.Note!;

    properties!.place = {
      description: 'Where it hangs',
      oneOf: [
        { type: 'string' },
        {
          type: 'object',
          required: ['wall'],
          properties: { wall: { type: 'string', description: 'Which one' } },
        },
      ],
    };

    expect(partOf(pagesOf(description)['notes.md'], '### Note')).toContain(
      [
        '| `place` | string or object | Where it hangs. Not always there |',
        '| `place.wall` | string | Which one |',
      ].join('\n'),
    );
  });

  it('may have things by a name of their own, and never say what is always there', () => {
    const description = createNotesApi();
    const { Note, NoteWithComments } = description.components!.schemas!;

    delete Note!.required;
    delete NoteWithComments!.required;
    NoteWithComments!.properties!.comments = {
      type: 'object',
      additionalProperties: { $ref: '#/components/schemas/Comment' },
    };

    const page = pagesOf(description)['notes.md'];

    expect(partOf(page, '### Note')).toContain(
      '| `id` | string | Its id. Not always there |',
    );
    expect(partOf(page, '### Note with comments')).toContain(
      'Every field of [Note](#note), and:',
    );
    expect(partOf(page, '### Comment')).toContain('| `text` | string |');
  });

  it('may have a thing with others of its kind in it', () => {
    const description = createNotesApi();

    description.components!.schemas!.Comment!.properties!.answers = {
      type: 'array',
      items: { $ref: '#/components/schemas/Comment' },
    };

    const page = pagesOf(description)['notes.md'];

    expect(page!.match(/^### Comment$/gm)).toHaveLength(1);
    expect(partOf(page, '### Comment')).toContain(
      '| `answers` | array of [Comment](#comment) | Not always there |',
    );
  });

  it('may have events that say nothing of themselves, or have little in common', () => {
    const description = createNotesApi();

    description.webhooks!['note.seen'] = {};

    const page = pagesOf(description)['events.md'];

    expect(page).toContain('| [`note.seen`](#noteseen) |  |');
    expect(partOf(page, '## `note.created`')).toContain('| `id` | string |');
    expect(page).toMatch(/\n## `note\.seen`\n/);
  });
});

describe('an API that says little', () => {
  it('leaves a gap where its words would be, and never breaks', () => {
    const little = pagesOf({
      openapi: '3.1.0',
      info: { title: 'msNotes' },
      security: [{ key: [] }],
      components: {
        securitySchemes: { key: { type: 'http', scheme: 'bearer' } },
        schemas: {
          Note: { type: 'object', properties: { id: { type: 'string' } } },
        },
      },
      paths: {
        '/notes/{id}': {
          get: {
            parameters: [{ in: 'path', name: 'id' }],
            responses: {
              200: {
                headers: { 'X-Seen': {} },
                content: {
                  'application/json': {
                    schema: { $ref: '#/components/schemas/Note' },
                  },
                },
              },
              404: {},
            },
          },
        },
      },
    });
    const route = partOf(little['routes.md'], '## GET /notes/{id}');

    expect(little['api.md']).toContain(
      '## The key\n\n```http\nAuthorization: Bearer <key>\n```',
    );
    expect(route).toContain('**Who may call it:** Every key');
    expect(route).toContain('| `id` | anything |  |');
    expect(route).toContain('| `X-Seen` | anything | Not always there |');
    expect(route).toContain('| 404 |  |  |');
    expect(partOf(little['routes.md'], '### Note')).toBe(
      '| Field | Type | What it is |\n| --- | --- | --- |\n| `id` | string | Not always there |',
    );
  });

  it('has pages all the same', () => {
    const little = pagesOf({
      openapi: '3.1.0',
      info: { title: 'msNotes' },
      paths: { '/notes': { get: { responses: {} } } },
    });

    expect(Object.keys(little)).toEqual(['api.md', 'routes.md']);
    expect(little['api.md']).not.toContain('## The key');
    expect(partOf(little['routes.md'], '## GET /notes')).toBe(
      "```http\nGET /notes\n```\n\n**Who may call it:** Anybody, without a key\n\n```bash\ncurl '/notes'\n```",
    );
  });

  it('asks for a key as a whole, and needs no permission for it', () => {
    const description = createNotesApi();

    description.security = [{ apiKey: [] }];
    description.paths['/notes']!.get!.security = [{ apiKey: ['unknown'] }];

    const { 'api.md': page } = pagesOf(description);

    expect(page).toContain('| A key with the permission `unknown` |');
    expect(page).toContain(
      '[Read a shared note](./shared-notes.md#read-a-shared-note) | Every key |',
    );
  });
});
