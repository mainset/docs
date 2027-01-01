import { describe, expect, it } from '@mainset/cli/test';

import { readOpenApi } from '../read-openapi.mjs';
import { computingTime } from './computing-time.mjs';
import { NOTES_API__SOURCE } from './notes-api.mjs';

// NOTE: a file before it's read, which a test breaks anywhere
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

const BEARER = { type: 'http', scheme: 'bearer' };

/** What is read of the notes' API after {change} */
function readChanged(change: (api: Json) => void) {
  const api = JSON.parse(NOTES_API__SOURCE);

  change(api);

  return readOpenApi(JSON.stringify(api));
}

const noteFields = (api: Json) => api.components.schemas.Note.properties;
const listNotes = (api: Json) => api.paths['/notes'].get;
const createNote = (api: Json) => api.paths['/notes'].post;
const getNote = (api: Json) => api.paths['/notes/{note_id}'].get;
const newNote = (api: Json) =>
  createNote(api).requestBody.content['application/json'];
const noteCreated = (api: Json) => api.webhooks['note.created'].post;

describe('an OpenAPI file', () => {
  it('is read as it is, but for what the pages have no use for', () => {
    const api = JSON.parse(NOTES_API__SOURCE);
    const description = readOpenApi(NOTES_API__SOURCE);

    expect(description.info).toEqual({
      title: 'msNotes',
      description: 'Notes that your team leaves each other.',
    });
    expect(description.components.schemas).toEqual(api.components.schemas);
    expect(description['x-error-codes']).toEqual(api['x-error-codes']);
    expect(Object.keys(description.paths)).toEqual(Object.keys(api.paths));
  });

  it('may have what the pages don’t show, when a reader misses nothing', () => {
    const description = readChanged((api) => {
      Object.assign(api, { 'x-made-by': 'a tool' });
      Object.assign(api.info, { contact: {}, license: {}, summary: 'x' });
      Object.assign(api.components, { examples: { unused: {} } });
      Object.assign(noteFields(api).id, { title: 'Id', $comment: 'x' });
      Object.assign(api.components.securitySchemes.apiKey, {
        bearerFormat: 'ms_',
      });
    });

    expect(description).toEqual(readOpenApi(NOTES_API__SOURCE));
  });

  it('may name what it has in `components`, wherever OpenAPI lets it', () => {
    const description = readChanged((api) => {
      const { parameters, requestBody, responses } = createNote(api);

      api.components.parameters = {
        Key: parameters[0],
        Id: getNote(api).parameters[0],
      };
      api.components.requestBodies = { NewNote: requestBody };
      api.components.headers = {
        Replayed: responses[201].headers['Idempotent-Replayed'],
      };
      api.components.responses.Created = responses[201];
      parameters[0] = { $ref: '#/components/parameters/Key' };
      getNote(api).parameters[0] = { $ref: '#/components/parameters/Id' };
      createNote(api).requestBody = {
        $ref: '#/components/requestBodies/NewNote',
      };
      api.components.responses.Created.headers['Idempotent-Replayed'] = {
        $ref: '#/components/headers/Replayed',
      };
      responses[201] = { $ref: '#/components/responses/Created' };
    });

    expect(description).toEqual(readOpenApi(NOTES_API__SOURCE));
  });

  it('may say something else of a thing where it names it', () => {
    const description = readChanged((api) => {
      getNote(api).responses.default.description = 'Anything else';
    });

    expect(
      description.paths['/notes/{note_id}']?.get?.responses?.default
        ?.description,
    ).toBe('Anything else');
  });

  it('may have values that look like something to read, and fields with any name', () => {
    const value = { $ref: '#/nowhere', allOf: [] };
    const fields = {
      not: { type: 'string', const: value },
      allOf: { type: 'string', default: value },
      example: { type: 'string', examples: [value] },
      constructor: { type: 'string', enum: [value] },
      'x-seen': { type: 'boolean' },
    };
    const description = readChanged((api) => {
      Object.assign(noteFields(api), fields);
      newNote(api).example = value;
    });

    expect(description.components.schemas?.Note?.properties).toMatchObject(
      fields,
    );
    expect(
      description.paths['/notes']?.post?.requestBody?.content[
        'application/json'
      ].example,
    ).toEqual(value);
  });

  it('has its address without the slash at its end', () => {
    expect(
      readChanged((api) => {
        api.servers[0].url = 'https://api.example.com/notes/v1/';
      }).servers[0]?.url,
    ).toBe('https://api.example.com/notes/v1');
  });

  it('takes no time for a text that many routes share', () => {
    const start = computingTime();
    const description = readChanged((api) => {
      api.components.responses.Hard = {
        description: '*a_ '.repeat(1_000),
      };
      Array.from({ length: 200 }).forEach((_, index) => {
        api.paths[`/many/${index}`] = {
          get: { responses: { 200: { $ref: '#/components/responses/Hard' } } },
        };
      });
    });

    expect(Object.keys(description.paths)).toHaveLength(204);
    // NOTE: once for each route, it would be a minute
    expect(computingTime(start)).toBeLessThan(5_000);
  });

  // NOTE: half of a sign, which no file can hold
  it('has no broken signs in its texts', () => {
    expect(
      readChanged((api) => {
        getNote(api).summary = 'Get \ud83d';
      }).paths['/notes/{note_id}']?.get?.summary,
    ).toBe('Get \ufffd');
  });

  it('has descriptions that are safe on a page', () => {
    const { info } = readChanged((api) => {
      api.info.description = '# Keys\n\n<b>Hello</b>\n\n```\nls';
    });

    expect(info.description).toBe(
      '**Keys**\n\n&lt;b>Hello&lt;/b>\n\n```\nls\n```',
    );
  });
});

describe('the address of an API', () => {
  it.each([
    'http://localhost:4400/notes/v1',
    'http://[::1]:4400',
    'https://нотатки.example/v1',
    "https://api.example.com/~a/b.c-d_e/%20(f)'g",
  ])('can be %s', (url) => {
    expect(
      readChanged((api) => {
        api.servers[0].url = url;
        api.paths["/~a/b.c-d_e/%20(f)'g:h/{note id}"] = { get: {} };
      }).servers[0]?.url,
    ).toBe(url);
  });
});

describe('a file with something the pages can’t show', () => {
  it.each<[string, (api: Json) => void, string]>([
    [
      'a schema made of several',
      (api) => {
        api.components.schemas.Note.allOf = [{}];
      },
      'components > schemas > Note: “allOf” can’t be shown',
    ],
    ...[
      'not',
      'if',
      'prefixItems',
      'patternProperties',
      'dependentSchemas',
      '$dynamicRef',
      'exclusiveMinimum',
      'readOnly',
      'deprecated',
      'nullable',
    ].map((keyword): [string, (api: Json) => void, string] => [
      `the keyword ${keyword}`,
      (api) => {
        noteFields(api).text[keyword] = true;
      },
      `components > schemas > Note > properties > text: “${keyword}” can’t be shown`,
    ]),
    [
      'fields beside the things it can be',
      (api) => {
        newNote(api).schema.properties = { text: {} };
      },
      '“properties” beside “anyOf”',
    ],
    [
      'a type that JSON doesn’t have',
      (api) => {
        noteFields(api).text.type = ['string', 'file'];
      },
      'text > type > 1: “file” can’t be shown, only string',
    ],
    [
      'two kinds of choices at once',
      (api) => {
        newNote(api).schema.oneOf = [{}];
      },
      '“oneOf” beside “anyOf”',
    ],
    [
      'fields beside the name of a thing',
      (api) => {
        getNote(api).responses[200].content[
          'application/json'
        ].schema.properties = {};
      },
      '“properties” beside “$ref”',
    ],
    [
      'a part of a thing with a name',
      (api) => {
        noteFields(api).color = {
          $ref: '#/components/schemas/NewNote/properties/color',
        };
      },
      '#/components/schemas/NewNote/properties/color',
    ],
    [
      'another kind of body',
      (api) => {
        createNote(api).requestBody.content['text/csv'] = {};
      },
      'paths > /notes > post > requestBody > content: “text/csv” can’t be shown',
    ],
    [
      'another kind of answer',
      (api) => {
        listNotes(api).responses[200].content = { 'text/csv': {} };
      },
      'paths > /notes > get > responses > 200 > content: “text/csv” can’t be shown',
    ],
    [
      'a cookie',
      (api) => {
        listNotes(api).parameters[0].in = 'cookie';
      },
      'paths > /notes > get > parameters > 0 > in: “cookie” can’t be shown, only path, query, or header',
    ],
    [
      'a parameter written in another way',
      (api) => {
        listNotes(api).parameters[0].style = 'deepObject';
      },
      '“style” can’t be shown',
    ],
    [
      'a route with an address of its own',
      (api) => {
        listNotes(api).servers = [{ url: 'https://x.example' }];
      },
      'paths > /notes > get: “servers” can’t be shown',
    ],
    [
      'a route that is no longer to be used',
      (api) => {
        listNotes(api).deprecated = true;
      },
      '“deprecated” can’t be shown',
    ],
    [
      'another method',
      (api) => {
        api.paths['/notes'].trace = {};
      },
      'paths > /notes: “trace” can’t be shown',
    ],
    [
      'another kind of key',
      (api) => {
        api.components.securitySchemes.apiKey.type = 'oauth2';
      },
      'components > securitySchemes > apiKey > type: “oauth2” can’t be shown, only http',
    ],
    [
      'two keys at once: a request has one header for them',
      (api) => {
        api.components.securitySchemes.token = BEARER;
        listNotes(api).security = [{ apiKey: [], token: [] }];
      },
      'paths > /notes > get > security > 0: two keys at once can’t be shown',
    ],
    [
      'two kinds of keys that the examples would call the same',
      (api) => {
        api.components.securitySchemes['api-key'] = BEARER;
      },
      'components > securitySchemes: “api-key” and “apiKey” need names that differ more',
    ],
    [
      // !SECURITY: the example's variable is made of it, for somebody's shell
      'a kind of key that has no name for a program',
      (api) => {
        api.components.securitySchemes['$(reboot)'] = BEARER;
      },
      'components > securitySchemes: “$(reboot)” isn’t a name',
    ],
    [
      'two addresses',
      (api) => api.servers.push({ url: 'https://test.example.com' }),
      'servers: one address is needed',
    ],
    [
      'a field that is needed, and that nobody describes',
      (api) => {
        api.components.schemas.NewNote.required = ['text', 'secret_needed'];
      },
      'components > schemas > NewNote: “secret_needed” is required, and isn’t one of its “properties”',
    ],
    [
      'choices that only say which fields are needed',
      (api) => {
        newNote(api).schema = {
          anyOf: [{ required: ['text'] }, { required: ['template_id'] }],
        };
      },
      'schema > anyOf > 0: “text” is required, and isn’t one of its “properties”',
    ],
    [
      'the code of an error for what is no error',
      (api) => {
        listNotes(api).responses[200]['x-error-codes'] = ['note_not_found'];
      },
      'paths > /notes > get > responses > 200: “x-error-codes” can’t be shown',
    ],
  ])('is refused: %s', (_what, change, reason) => {
    expect(() => readChanged(change)).toThrow(reason);
  });
});

describe('a file that isn’t right', () => {
  it.each<[string, (api: Json) => void, string]>([
    ['no address', (api) => delete api.servers, '“servers” is missing'],
    [
      'an address that isn’t whole',
      (api) => {
        api.servers[0].url = '/notes/v1';
      },
      'servers > 0 > url: “/notes/v1” has to begin with https:// or http://',
    ],
    [
      'an address to fill in',
      (api) => {
        api.servers[0].url = 'https://{region}.example.com';
      },
      '“https://{region}.example.com”',
    ],
    // !SECURITY: the request in the example goes there, with the key
    [
      'an address with somebody’s name in it',
      (api) => {
        api.servers[0].url = 'https://api.example.com@evil.example';
      },
      '“https://api.example.com@evil.example”',
    ],
    [
      'an address with a sign that no address has',
      (api) => {
        api.servers[0].url = 'https://api.example.com\\@evil.example';
      },
      'servers > 0 > url',
    ],
    ...['@evil.example/a', 'notes', '/a b', '/a?b=1', '/a#b', '/a/[1-9]'].map(
      (path): [string, (api: Json) => void, string] => [
        `a route at ${path}`,
        (api) => {
          api.paths[path] = { get: {} };
        },
        `paths: “${path}” isn’t the path of an address`,
      ],
    ),
    [
      'a text that is longer than any page',
      (api) => {
        listNotes(api).description = 'a'.repeat(10_001);
      },
      'paths > /notes > get > description: it has more than 10000 characters',
    ],
    ['no title', (api) => delete api.info.title, 'info: “title” is missing'],
    [
      'no routes',
      (api) => {
        api.paths = {};
      },
      'paths: it has no routes',
    ],
    [
      'a parameter without a name',
      (api) => delete listNotes(api).parameters[0].name,
      'paths > /notes > get > parameters > 0: “name” is missing',
    ],
    [
      'a number for a text',
      (api) => {
        listNotes(api).summary = 5;
      },
      'paths > /notes > get > summary: it has to be a text',
    ],
    [
      'a text for a number',
      (api) => {
        noteFields(api).text.maxLength = '5';
      },
      'text > maxLength: it has to be a number',
    ],
    [
      'a text for yes or no',
      (api) => {
        listNotes(api).parameters[0].required = 'yes';
      },
      'required: it has to be true or false',
    ],
    [
      'one thing for a list',
      (api) => {
        listNotes(api).parameters = {};
      },
      'paths > /notes > get > parameters: it has to be a list',
    ],
    [
      'a list for a thing',
      (api) => {
        listNotes(api).responses = [];
      },
      'paths > /notes > get > responses: it has to be an object',
    ],
    [
      'a name of nothing',
      (api) => {
        noteFields(api).text = { $ref: '#/components/schemas/Gone' };
      },
      'there is no “#/components/schemas/Gone”',
    ],
    [
      'a name that every object has',
      (api) => {
        getNote(api).responses[200] = {
          $ref: '#/components/responses/constructor',
        };
      },
      'there is no “#/components/responses/constructor”',
    ],
    [
      'a name in another file',
      (api) => {
        getNote(api).parameters[0] = { $ref: 'https://evil.example/x.json' };
      },
      'there is no “https://evil.example/x.json”',
    ],
    [
      'a thing of another kind than is needed',
      (api) => {
        getNote(api).parameters[0] = { $ref: '#/components/responses/Error' };
      },
      'paths > /notes/{note_id} > get > parameters > 0',
    ],
    [
      'names that lead to each other',
      (api) => {
        api.components.responses.A = { $ref: '#/components/responses/B' };
        api.components.responses.B = { $ref: '#/components/responses/A' };
        getNote(api).responses[200] = { $ref: '#/components/responses/A' };
      },
      '“#/components/responses/A” leads to itself',
    ],
    [
      'a body without an example',
      (api) => delete newNote(api).example,
      'paths > /notes > post > requestBody > content > application/json: “example” is missing',
    ],
    [
      'a key that it doesn’t describe',
      (api) => {
        listNotes(api).security = [{ token: [] }];
      },
      'paths > /notes > get > security > 0: there is no key “token”',
    ],
    [
      'an error that it doesn’t describe',
      (api) => getNote(api).responses[404]['x-error-codes'].push('gone'),
      'paths > /notes/{note_id} > get > responses > 404 > x-error-codes > 1: nobody says what “gone” means',
    ],
    [
      'errors that look different',
      (api) => {
        getNote(api).responses[404].content['application/json'].schema = {
          type: 'string',
        };
      },
      'paths > /notes/{note_id} > get > responses > 404: it looks different from the other errors',
    ],
    [
      'a status that isn’t one',
      (api) => {
        getNote(api).responses.ok = {};
      },
      'paths > /notes/{note_id} > get > responses: “ok” isn’t a status',
    ],
    [
      'an event without fields',
      (api) => {
        noteCreated(api).requestBody.content['application/json'].schema = {
          $ref: '#/components/schemas/Note',
        };
      },
      'webhooks > note.created: its message needs fields of its own',
    ],
    [
      'an event without a message',
      (api) => delete noteCreated(api).requestBody,
      'webhooks > note.created > post: “requestBody” is missing',
    ],
    [
      'a text that can’t be made safe',
      (api) => {
        listNotes(api).description =
          `${'['.repeat(99)}${'](data:)'.repeat(99)}`;
      },
      'paths > /notes > get > description: its links, pictures or tags are too deep',
    ],
  ])(
    'is refused, with what is wrong and where: %s',
    (_what, change, reason) => {
      expect(() => readChanged(change)).toThrow(reason);
    },
  );

  it.each([
    ['not JSON', '{ "openapi"', 'it isn’t JSON'],
    ['nothing', 'null', 'it isn’t OpenAPI 3.1'],
    ['a list', '[]', 'it isn’t OpenAPI 3.1'],
    ['another kind of JSON', '{ "name": "notes" }', 'it isn’t OpenAPI 3.1'],
    ['Swagger 2', '{ "swagger": "2.0" }', 'it’s version 2.0'],
    ['OpenAPI 3.0', '{ "openapi": "3.0.3" }', 'it’s version 3.0.3'],
    ['OpenAPI 3.10', '{ "openapi": "3.10.0" }', 'it’s version 3.10.0'],
  ])('is refused when it’s %s', (_what, source, reason) => {
    expect(() => readOpenApi(source)).toThrow(reason);
  });
});
