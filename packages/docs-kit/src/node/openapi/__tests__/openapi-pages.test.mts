import { describe, expect, it } from '@mainset/cli/test';

import { openApiPages } from '../openapi-pages.mjs';
import type {
  ApiResponse,
  JsonSchema,
  OpenApiDescription,
} from '../openapi.types.mjs';
import { readOpenApi } from '../read-openapi.mjs';
import { createNotesApi } from './notes-api.mjs';

const pagesOf = (description: Partial<OpenApiDescription>) =>
  Object.fromEntries(
    openApiPages(readOpenApi(JSON.stringify(description)), {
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

const jsonOf = (schema: JsonSchema, example?: unknown) => ({
  'application/json': { schema, example },
});

const listNotesOf = (description: OpenApiDescription) =>
  description.paths['/notes']!.get!;

/** The notes' API without a list of its error codes, as most APIs are */
function createApiWithoutCodes() {
  const description = createNotesApi();

  delete description['x-error-codes'];

  return JSON.parse(
    JSON.stringify(description, (key, value) =>
      key === 'x-error-codes' ? undefined : value,
    ),
  ) as OpenApiDescription;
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
        '**New note.** A text of your own. No other fields.',
        '',
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `text` | string, **required** | What it says. Up to 500 characters |',
        '| `tags` | array of object | To find it by |',
        '| `tags[].name` | string, **required** | One word. Matches `^[a-z\\|]+$` |',
        '| `color` | string | Its paper. One of `red`, `green`. `green` if it’s left out |',
        '',
        '**Note from template.** A text you wrote before. No other fields.',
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

describe('what a route takes', () => {
  /** What is said of the body of `POST /notes` after {change} */
  function bodyOf(change: (description: OpenApiDescription) => void) {
    const description = createNotesApi();

    change(description);

    const route = partOf(pagesOf(description)['notes.md'], '## Leave a note');

    return route.slice(route.indexOf('**Body,**'), route.indexOf('```bash'));
  }

  it('may be left out', () => {
    expect(
      bodyOf(({ paths }) => {
        const body = paths['/notes']!.post!.requestBody!;

        delete body.required;
        body.description = 'Empty: a note without words';
        body.content['application/json'].schema = {
          $ref: '#/components/schemas/NoteFromTemplate',
        };
      }),
    ).toBe(
      [
        '**Body,** as JSON. It can be left out',
        '',
        'Empty: a note without words.',
        '',
        'A text you wrote before. No other fields.',
        '',
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `template_id` | string, **required** | The template |\n\n',
      ].join('\n'),
    );
  });

  it('may be a list', () => {
    expect(
      bodyOf(({ paths }) => {
        paths['/notes']!.post!.requestBody!.content['application/json'].schema =
          {
            type: 'array',
            maxItems: 20,
            items: {
              type: 'object',
              required: ['text'],
              properties: { text: { type: 'string', maxLength: 500 } },
            },
          };
      }),
    ).toBe(
      [
        '**Body,** as JSON',
        '',
        'array of object. Up to 20 items.',
        '',
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `[].text` | string, **required** | Up to 500 characters |\n\n',
      ].join('\n'),
    );
  });

  it('may be a thing with a name that is one of several', () => {
    expect(
      bodyOf(({ paths, components }) => {
        components.schemas!.AnyNote = {
          description: 'With words, or without',
          oneOf: [
            { $ref: '#/components/schemas/NoteFromTemplate' },
            {
              type: 'object',
              description: 'An empty one',
              properties: { empty: { const: true } },
            },
          ],
        };
        paths['/notes']!.post!.requestBody!.content['application/json'].schema =
          { $ref: '#/components/schemas/AnyNote' };
      }),
    ).toBe(
      [
        '**Body,** as JSON: one of these',
        '',
        'With words, or without.',
        '',
        '**Note from template.** A text you wrote before. No other fields.',
        '',
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `template_id` | string, **required** | The template |',
        '',
        'object. An empty one.',
        '',
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `empty` | boolean | Always `true` |\n\n',
      ].join('\n'),
    );
  });

  it('has the limits of its parameters, those of a list too', () => {
    const description = createNotesApi();

    listNotesOf(description).parameters = [
      {
        name: 'color',
        in: 'query',
        description: 'Only these',
        schema: {
          type: 'array',
          items: { type: 'string', maxLength: 20 },
          maxItems: 5,
        },
        example: ['red', 'green'],
      },
    ];

    expect(partOf(pagesOf(description)['notes.md'], '## List notes')).toContain(
      '| `color` | array of string | Only these. Up to 5 items. Each item: Up to 20 characters. Such as `["red","green"]` |',
    );
  });

  it('has both of two parameters with one name', () => {
    const description = createNotesApi();

    listNotesOf(description).parameters = [
      { name: 'color', in: 'query', required: true, description: 'One' },
      { name: 'color', in: 'query', description: 'Another' },
    ];

    const route = partOf(pagesOf(description)['notes.md'], '## List notes');

    expect(route.match(/^\| `color` .*$/gm)).toEqual([
      '| `color` | anything, **required** | One |',
      '| `color` | anything | Another |',
    ]);
  });

  it('has its words of several lines below its name', () => {
    expect(
      bodyOf(({ components }) => {
        components.schemas!.NewNote!.description = 'One:\n\n- word';
      }),
    ).toContain('**New note.**\n\nOne:\n\n- word\n\nNo other fields.\n\n|');
  });

  it('says what has to be there also of a thing with a name in the body', () => {
    const description = createNotesApi();
    const schemas = description.components.schemas!;

    schemas.Place = {
      type: 'object',
      required: ['wall'],
      additionalProperties: false,
      properties: {
        wall: { type: 'string', format: 'uri', pattern: '^https:' },
        frame: { $ref: '#/components/schemas/Frame' },
      },
    };
    schemas.Frame = {
      type: 'object',
      required: ['width'],
      properties: {
        width: { type: 'integer' },
        // NOTE: one that leads back to where it was
        place: { $ref: '#/components/schemas/Place' },
      },
    };
    schemas.NewNote!.properties!.place = { $ref: '#/components/schemas/Place' };
    // NOTE: also when somebody answers it
    schemas.Comment!.properties!.place = { $ref: '#/components/schemas/Place' };

    const { 'notes.md': page } = pagesOf(description);

    expect(partOf(page, '### Place')).toBe(
      [
        'No other fields.',
        '',
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `wall` | string (uri), **required** | Matches `^https:` |',
        '| `frame` | [Frame](#frame) |  |',
      ].join('\n'),
    );
    expect(partOf(page, '### Frame')).toContain(
      '| `width` | integer, **required** |  |',
    );
    expect(partOf(page, '### Comment')).toContain('| `text` | string |');
  });

  it('has the parameter of the route, where its address has one with the same name', () => {
    const description = createNotesApi();
    const item = description.paths['/notes/{note_id}']!;

    item.parameters = [
      { name: 'note_id', in: 'path', required: true, description: 'Any' },
      { name: 'note_id', in: 'query', description: 'Another' },
    ];

    const route = partOf(pagesOf(description)['notes.md'], '## Get a note');

    expect(route.match(/^\| `note_id` .*$/gm)).toEqual([
      '| `note_id` | string, **required** | The note. Such as `note_7k2m` |',
      '| `note_id` | anything | Another |',
    ]);
  });
});

describe('what a route answers', () => {
  /** What is said of {response} as the answer of `GET /notes` */
  function answerOf(response: ApiResponse, status = '200') {
    const description = createNotesApi();

    listNotesOf(description).responses = { [status]: response };

    const route = partOf(pagesOf(description)['notes.md'], '## List notes');

    return route.slice(
      route.indexOf('**Answer'),
      route.lastIndexOf('\n\n**Errors**'),
    );
  }

  it('may be a list, or a thing with names of its own', () => {
    expect(
      answerOf({
        content: jsonOf({
          type: 'array',
          items: { $ref: '#/components/schemas/Note' },
          maxItems: 9,
        }),
      }),
    ).toBe('**Answer `200`:** array of [Note](#note). Up to 9 items');
    expect(
      answerOf({
        content: jsonOf({
          type: 'object',
          additionalProperties: {
            type: 'object',
            properties: { count: { type: 'integer', minimum: 0 } },
            required: ['count'],
          },
        }),
      }),
    ).toBe(
      [
        '**Answer `200`:** object of object',
        '',
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `*.count` | integer | At least 0 |',
      ].join('\n'),
    );
  });

  it('may be one of several things', () => {
    const note = { $ref: '#/components/schemas/Note' };

    expect(
      answerOf({ content: jsonOf({ anyOf: [note, { type: 'null' }] }) }),
    ).toBe('**Answer `200`:** [Note](#note) or null');
    expect(
      answerOf({
        description: 'It depends',
        content: jsonOf({
          description: 'The note, or where it went',
          oneOf: [
            note,
            {
              type: 'object',
              properties: { place: { type: 'string' } },
              required: ['place'],
            },
          ],
        }),
      }),
    ).toBe(
      [
        '**Answer `200`:** one of these',
        '',
        'It depends.',
        '',
        'The note, or where it went.',
        '',
        '[Note](#note).',
        '',
        'object.',
        '',
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `place` | string |  |',
      ].join('\n'),
    );
  });

  it('says what it is, and that it may be nothing', () => {
    expect(
      answerOf({
        content: jsonOf({
          type: ['object', 'null'],
          description: 'The last one',
          properties: { id: { type: 'string' } },
          required: ['id'],
        }),
      }),
    ).toContain('**Answer `200`:** object or null. The last one\n\n|');
    expect(
      answerOf({
        content: jsonOf({
          type: 'object',
          description: 'The last one',
          properties: { id: { type: 'string' } },
        }),
      }),
    ).toContain('**Answer `200`:** The last one.\n\n|');
  });

  it('may have any status of its kind', () => {
    expect(answerOf({}, '2XX')).toBe('**Answer `2XX`:** nothing');
  });

  it('has the things that only its headers name', () => {
    const description = createNotesApi();

    description.components.schemas!.Moment = {
      type: 'string',
      format: 'date-time',
    };
    listNotesOf(description).responses!['200']!.headers = {
      Expires: { schema: { $ref: '#/components/schemas/Moment' } },
    };

    const page = pagesOf(description)['notes.md'];

    expect(page).toContain('| `Expires` | [Moment](#moment) |');
    expect(partOf(page, '### Moment')).toBe('string (date-time).');
  });
});

describe('what a route refuses', () => {
  it('says which headers a refusal has', () => {
    const description = createNotesApi();

    description.paths['/notes/{note_id}']!.get!.responses!['404']!.headers = {
      'Retry-After': {
        description: 'Seconds to wait',
        schema: { type: 'integer' },
      },
      'X-Seen': {},
    };

    expect(partOf(pagesOf(description)['notes.md'], '## Get a note')).toContain(
      '| 404 | `note_not_found` | There is none with this id. `Retry-After` (integer): Seconds to wait. `X-Seen` (anything) |',
    );
  });

  it('has what only this route says of it, beside what its code means', () => {
    const description = createNotesApi();
    const { responses } = description.paths['/notes/{note_id}']!.get!;
    const refusalWith = (text: string) => {
      responses!['404']!.description = text;

      return partOf(pagesOf(description)['notes.md'], '## Get a note').match(
        /^\| 404 .*$/gm,
      );
    };

    const meaning = '| 404 | `note_not_found` | There is none with this id |';

    expect(refusalWith('Also one of another team')).toEqual([
      '| 404 |  | Also one of another team |',
      meaning,
    ]);
    expect(
      refusalWith(
        '`note_not_found`: There is none with this id\n\nAlso one of another team',
      ),
    ).toEqual(['| 404 |  | Also one of another team |', meaning]);
    expect(refusalWith('There is none with this id')).toEqual([meaning]);
    expect(refusalWith('Not Found')).toEqual([meaning]);
    expect(refusalWith('')).toEqual([meaning]);
  });

  it('is shown like an answer in an API that doesn’t list its codes', () => {
    const description = createApiWithoutCodes();
    const withoutCodes = pagesOf(description);
    const route = partOf(withoutCodes['notes.md'], '## Get a note');

    expect(withoutCodes).not.toHaveProperty(['errors.md']);
    expect(withoutCodes['api.md']).not.toContain('errors.md');
    expect(withoutCodes['notes.md']).not.toContain('errors.md');
    expect(route).not.toContain('**Errors**');
    expect(route).toContain(
      '**Answer `404`:** [Error](#error)\n\n`note_not_found`: There is none with this id.',
    );
    expect(route).toContain(
      '**Any other answer:** [Error](#error)\n\nAny other error.',
    );
    expect(partOf(withoutCodes['notes.md'], '### Error')).toContain(
      '| `error.code` | string | What went wrong |',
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

  it('has no heading of a text, which would take the link of a route', () => {
    const description = createNotesApi();

    listNotesOf(description).description = '## Get a note\n\nSee below.';

    const page = pagesOf(description)['notes.md'];

    expect(page!.match(/^## Get a note$/gm)).toHaveLength(1);
    expect(partOf(page, '## List notes')).toContain(
      '**Get a note**\n\nSee below.',
    );
  });

  it('ends the code of a text, before the rest of the page becomes code', () => {
    const description = createNotesApi();

    listNotesOf(description).description = 'Try:\n\n```\nnotes';

    expect(partOf(pagesOf(description)['notes.md'], '## List notes')).toContain(
      'Try:\n\n```\nnotes\n```\n\n**Who may call it:**',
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
    const schemas = description.components.schemas!;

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
    const schemas = description.components.schemas!;

    schemas.Note!.properties!.color = { $ref: '#/components/schemas/Color' };
    schemas.Color = { type: 'string', enum: ['red'], description: 'A color' };
    schemas.NoteWithComments = {
      oneOf: [
        {
          type: 'object',
          properties: { comment: { $ref: '#/components/schemas/Comment' } },
        },
        { type: 'null' },
      ],
    };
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
        'object.',
        '',
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `text` | string | Not always there |',
        '',
        '[Color](#color).',
      ].join('\n'),
    );
    expect(partOf(page, '### Note with comments')).toMatch(
      /^One of these:\n\nobject\.\n/,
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
  });

  it('says what your app answers, once', () => {
    expect(page!.match(/^- `2XX`: It’s taken$/gm)).toHaveLength(1);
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
        '',
        '```json',
        '{',
        '  "id": "msg_1",',
        '  "type": "note.created",',
        '  "data": {',
        '    "note": {',
        '      "id": "note_7k2m",',
        '      "object": "note",',
        '      "text": "Anna\'s birthday",',
        '      "color": "red",',
        '      "author_id": "user-7",',
        '      "created_at": "2027-01-01T09:30:00.000Z"',
        '    }',
        '  }',
        '}',
        '```',
      ].join('\n'),
    );
  });

  it('has every word that the file says of an event', () => {
    const description = createNotesApi();
    const { post } = description.webhooks!['note.created']!;

    post.description = 'Within a minute';
    post.requestBody.description = 'At most 20 KB';
    post.requestBody.content['application/json'].schema.description = 'Signed';

    expect(
      partOf(pagesOf(description)['events.md'], '## `note.created`'),
    ).toContain(
      'Somebody left a note: `note_id`.\n\nWithin a minute.\n\nAt most 20 KB.\n\nSigned.\n\n|',
    );
  });

  it('has the limits of a message as a whole', () => {
    const description = createNotesApi();
    const { schema } =
      description.webhooks!['note.created']!.post.requestBody.content[
        'application/json'
      ];

    schema.maxProperties = 9;

    expect(
      partOf(pagesOf(description)['events.md'], '## `note.created`'),
    ).toContain('Somebody left a note: `note_id`.\n\nAt most 9 fields.\n\n|');
  });

  it('says of all only what is true of each', () => {
    const description = createNotesApi();
    const [created, deleted] = ['note.created', 'note.deleted'].map(
      (name) =>
        description.webhooks![name]!.post.requestBody.content[
          'application/json'
        ].schema,
    );

    created!.properties = {
      ...created!.properties,
      // NOTE: only here
      seen: { const: true },
      constructor: {},
      // NOTE: another value in each, and the name of neither
      gone: { const: false },
      // NOTE: always here, and there not always
      at: { type: 'string' },
    };
    deleted!.properties = {
      ...deleted!.properties,
      gone: { const: true },
      at: { type: 'string' },
    };
    created!.required!.push('gone', 'at');
    deleted!.required!.push('gone');

    const { 'events.md': events } = pagesOf(description);

    expect(
      partOf(events, '## What every message has').match(/^\| `.*$/gm),
    ).toEqual([
      '| `id` | string | The same each time it’s sent |',
      '| `object` | string | Always `event` |',
      '| `type` | string | What happened |',
    ]);
    expect(partOf(events, '## `note.created`').match(/^\| `.*$/gm)).toEqual([
      '| `data` | object | What it’s about |',
      '| `data.note` | [Note](./notes.md#note) | As it was then |',
      '| `seen` | boolean | Always `true`. Not always there |',
      '| `constructor` | anything | Not always there |',
      '| `gone` | boolean | Always `false` |',
      '| `at` | string |  |',
    ]);
    expect(partOf(events, '## `note.deleted`').match(/^\| `.*$/gm)).toEqual([
      '| `data` | object | What it’s about |',
      '| `data.note_id` | string | Its id |',
      '| `gone` | boolean | Always `true` |',
      '| `at` | string | Not always there |',
    ]);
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
        'What every error looks like.',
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

  it('explains the things that only an error has', () => {
    const description = createNotesApi();
    const schemas = description.components.schemas!;
    const { properties } = schemas.Error!.properties!.error!;

    schemas.ErrorDetails = {
      type: 'object',
      properties: { field: { type: 'string' } },
    };
    properties!.details = { $ref: '#/components/schemas/ErrorDetails' };

    const { 'errors.md': errors } = pagesOf(description);

    expect(errors).toContain('| [Error details](#error-details) |');
    expect(partOf(errors, '### Error details')).toContain(
      '| `field` | string |',
    );
  });
});

describe('an API that is written in another way', () => {
  it('may not say in words what a permission is', () => {
    const description = createNotesApi();
    const [scheme] = Object.values(description.components.securitySchemes!);

    delete scheme!['x-permissions'];

    const page = pagesOf(description)['notes.md'];

    expect(partOf(page, '## Leave a note')).toContain(
      '**Who may call it:** A key with the permission `write`\n',
    );
  });

  it.each(['constructor', 'toString', '__proto__'])(
    'may need a permission with the name %s',
    (permission) => {
      const description = createNotesApi();

      listNotesOf(description).security = [{ apiKey: [permission] }];

      expect(
        partOf(pagesOf(description)['notes.md'], '## List notes'),
      ).toContain(
        `**Who may call it:** A key with the permission \`${permission}\`\n`,
      );
    },
  );

  it('may say in several lines what a permission is', () => {
    const description = createNotesApi();
    const [scheme] = Object.values(description.components.securitySchemes!);

    scheme!['x-permissions'] = { read: 'A key:\n\n- any\n- of yours' };

    expect(partOf(pagesOf(description)['notes.md'], '## List notes')).toContain(
      '**Who may call it:** A key: - any - of yours\n',
    );
  });

  it('may share an answer between its routes', () => {
    const description = createNotesApi();
    const { responses } = description.paths['/notes/{note_id}']!.get!;
    const answer = responses!['200']!;

    Object.assign(Object(description.components).responses, { Note: answer });
    Object.assign(responses!, { 200: { $ref: '#/components/responses/Note' } });

    expect(pagesOf(description)['notes.md']).toBe(pages['notes.md']);
  });

  it('may have no name for its error, and no example', () => {
    const description = createNotesApi();
    const shape = description.components.schemas!.Error!;
    const { Error: response } = Object(description.components).responses;

    delete response.content['application/json'].example;

    const unnamed = JSON.parse(JSON.stringify(description), (_key, value) =>
      value?.$ref === '#/components/schemas/Error' ? shape : value,
    );

    expect(
      partOf(pagesOf(unnamed)['errors.md'], '## What an error looks like'),
    ).toBe(
      partOf(pages['errors.md'], '## What an error looks like').replace(
        /^```json[^]*?```\n\n/,
        '',
      ),
    );
  });

  it('may say what any other answer is', () => {
    const description = createNotesApi();

    Object.values(description['x-error-codes']!).forEach((error) => {
      delete error.common;
    });
    description.paths['/notes/{note_id}']!.get!.responses = {
      default: { description: 'Something went wrong' },
    };

    const withCodes = pagesOf(description)['notes.md'];

    expect(partOf(withCodes, '## Get a note')).toContain(
      '| Any other |  | Something went wrong |',
    );
    expect(withCodes).not.toContain('that [every route]');
  });

  it('may have a field that is one of several things', () => {
    const description = createNotesApi();
    const { properties } = description.components.schemas!.Note!;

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
    const { Note, NoteWithComments } = description.components.schemas!;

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

    description.components.schemas!.Comment!.properties!.answers = {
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

    description.webhooks!['note.seen'] = {
      post: {
        requestBody: {
          content: jsonOf({
            type: 'object',
            properties: { seen: { type: 'string' } },
          }),
        },
      },
    };

    const page = pagesOf(description)['events.md'];

    expect(page).toContain('| [`note.seen`](#noteseen) |  |');
    expect(partOf(page, '## `note.created`')).toContain('| `id` | string |');
    expect(partOf(page, '## `note.seen`')).toBe(
      '| Field | Type | What it is |\n| --- | --- | --- |\n| `seen` | string | Not always there |',
    );
    expect(page).not.toContain('## What every message has');
  });
});

describe('an API whose only key is a token', () => {
  const description = createNotesApi();
  description.components.securitySchemes = {
    accessToken: {
      type: 'http',
      scheme: 'bearer',
      description: 'Yours, made in the console.',
      'x-permissions': { read: 'An access token that may read' },
    },
  };
  for (const { get, post, patch, delete: remove } of Object.values(
    description.paths,
  )) {
    [get, post, patch, remove].forEach((route) => {
      if (route) route.security = [{ accessToken: ['read'] }];
    });
  }

  description.paths['/notes']!.post!.security = [{ accessToken: ['write'] }];
  description.paths['/notes/{note_id}']!.get!.security = [{ accessToken: [] }];
  const { 'api.md': page, 'notes.md': notes } = pagesOf(description);

  it('calls it a token, also in the examples', () => {
    expect(page).not.toContain('## The key');
    expect(partOf(page, '## The access token')).toContain(
      '```http\nAuthorization: Bearer <access token>\n```',
    );
    expect(partOf(notes, '## List notes')).toContain(
      '"Authorization: Bearer $MS_NOTES_ACCESS_TOKEN"',
    );
  });

  it('and in who may call a route', () => {
    expect(partOf(page, '### Notes')).toContain(
      '| An access token that may read |',
    );
    expect(partOf(page, '### Notes')).toContain(
      '| Every access token with the permission `write` |',
    );
    expect(partOf(page, '### Notes')).toContain('| Every access token |');
  });
});

describe('an API with several kinds of keys', () => {
  const description = createNotesApi();

  description.components.securitySchemes = {
    accessToken: {
      type: 'http',
      scheme: 'bearer',
      description: 'Of whoever is signed in',
      'x-permissions': { own: 'Whoever is signed in' },
    },
    secretKey: {
      type: 'http',
      scheme: 'bearer',
      description: 'For your server',
      'x-permissions': { own: 'Your server' },
    },
  };
  description.security = [{ secretKey: [] }];
  description.paths['/notes']!.get!.security = [{ accessToken: ['own'] }];
  description.paths['/notes']!.post!.security = [
    { secretKey: ['own'] },
    { accessToken: ['full'] },
  ];
  description.paths['/notes/{note_id}']!.get!.security = [{ accessToken: [] }];
  description.paths['/notes/{note_id}']!.delete!.security = [{ secretKey: [] }];
  description.paths['/notes/{note_id}/archive']!.post!.security = [
    { secretKey: [] },
  ];
  const { 'api.md': page, 'notes.md': notes } = pagesOf(description);

  it('explains each of them under its own name', () => {
    expect(page).not.toContain('## The key');
    expect(partOf(page, '## Access token')).toBe(
      'Of whoever is signed in.\n\n```http\nAuthorization: Bearer <access token>\n```',
    );
    expect(partOf(page, '## Secret key')).toBe(
      'For your server.\n\n```http\nAuthorization: Bearer <secret key>\n```',
    );
  });

  it('says of each route which of them opens it, in that one’s words', () => {
    expect(partOf(page, '### Notes')).toContain(
      '[List notes](./notes.md#list-notes) | Whoever is signed in |',
    );
    expect(partOf(page, '### Notes')).toContain(
      '[Leave a note](./notes.md#leave-a-note) | Your server or Every access token with the permission `full` |',
    );
    expect(partOf(page, '### Notes')).toContain(
      '[Get a note](./notes.md#get-a-note) | Every access token |',
    );
    expect(partOf(page, '### Shared notes')).toContain('| Every secret key |');
  });

  it('has the right one in each example', () => {
    expect(partOf(notes, '## List notes')).toContain(
      '"Authorization: Bearer $MS_NOTES_ACCESS_TOKEN"',
    );
    // One is enough: the first that is named
    expect(partOf(notes, '## Leave a note')).toContain(
      '"Authorization: Bearer $MS_NOTES_SECRET_KEY"',
    );
    expect(partOf(notes, '## Leave a note')).not.toContain('ACCESS_TOKEN');
  });
});

describe('an API that says little', () => {
  it('leaves a gap where its words would be, and never breaks', () => {
    const little = pagesOf({
      openapi: '3.1.0',
      info: { title: 'msNotes' },
      servers: [{ url: 'https://api.example.com' }],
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
            summary: '',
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
    expect(route).toContain('**Answer `404`:** nothing');
    expect(partOf(little['routes.md'], '### Note')).toBe(
      '| Field | Type | What it is |\n| --- | --- | --- |\n| `id` | string | Not always there |',
    );
  });

  it('has pages all the same', () => {
    const little = pagesOf({
      openapi: '3.1.0',
      info: { title: 'msNotes' },
      servers: [{ url: 'https://api.example.com' }],
      paths: { '/notes': { get: {} } },
    });

    expect(Object.keys(little)).toEqual(['api.md', 'routes.md']);
    expect(little['api.md']).not.toContain('## The key');
    expect(partOf(little['routes.md'], '## GET /notes')).toBe(
      "```http\nGET https://api.example.com/notes\n```\n\n**Who may call it:** Anybody, without a key\n\n```bash\ncurl 'https://api.example.com/notes'\n```",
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
