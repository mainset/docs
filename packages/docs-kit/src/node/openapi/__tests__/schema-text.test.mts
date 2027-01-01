import { describe, expect, it } from '@mainset/cli/test';

import type { JsonSchema } from '../openapi.types.mjs';
import { fieldTable, fieldText, typeText } from '../schema-text.mjs';

const linkTo = (name: string) => `[${name}](#${name.toLowerCase()})`;
const note = { $ref: '#/components/schemas/Note' };

describe('the type of a field', () => {
  it.each<[string, JsonSchema, string]>([
    ['one', { type: 'integer' }, 'integer'],
    ['one that can be null', { type: ['string', 'null'] }, 'string or null'],
    ['a moment', { type: 'string', format: 'date-time' }, 'string (date-time)'],
    [
      'a moment that can be null',
      { type: ['string', 'null'], format: 'date-time' },
      'string (date-time) or null',
    ],
    ['a thing with a name', note, '[Note](#note)'],
    [
      'the same, or null',
      { anyOf: [note, { type: 'null' }] },
      '[Note](#note) or null',
    ],
    [
      'one of several',
      { oneOf: [{ type: 'string' }, note] },
      'string or [Note](#note)',
    ],
    ['a list', { type: 'array', items: note }, 'array of [Note](#note)'],
    [
      'a list of two kinds',
      { type: 'array', items: { type: ['string', 'integer'] } },
      'array of (string or integer)',
    ],
    ['a list of anything', { type: 'array' }, 'array'],
    [
      'names of its own',
      { type: 'object', additionalProperties: { type: 'string' } },
      'object of string',
    ],
    ['anything', {}, 'anything'],
    [
      'a format that looks like more',
      { type: 'string', format: '*a*<b>' },
      'string (\\*a\\*\\<b\\>)',
    ],
    [
      'a format of another type',
      { type: ['integer', 'null'], format: 'int32' },
      'integer (int32) or null',
    ],
    ['a format without a type', { format: 'date' }, 'anything (date)'],
    ['a value without a type', { const: 'note' }, 'string'],
    [
      'values without a type',
      { enum: ['a', 1, null] },
      'string or number or null',
    ],
  ])('is said for %s', (_what, schema, text) => {
    expect(typeText(schema, linkTo)).toBe(text);
  });
});

describe('what a field says', () => {
  it.each<[string, JsonSchema, string]>([
    ['its description', { description: 'Its id' }, 'Its id'],
    ['nothing', {}, ''],
    ['what it always is', { const: 'note' }, 'Always `note`'],
    [
      'its values',
      { enum: ['red', 'green', null], description: 'Its paper' },
      'Its paper. One of `red`, `green`',
    ],
    [
      'no value twice',
      {
        enum: ['red', 'green'],
        description: '`red`: read it first. `green`: it can wait',
      },
      '`red`: read it first. `green`: it can wait',
    ],
    [
      'what it is when it’s left out',
      { default: 50, description: 'How many?' },
      'How many? `50` if it’s left out',
    ],
    ['an empty text', { default: '' }, '`""` if it’s left out'],
    ['a range', { minimum: 1, maximum: 100 }, '1 to 100'],
    ['a lowest', { minimum: 0 }, 'At least 0'],
    ['a highest', { maximum: 9 }, 'At most 9'],
    [
      'how long it is',
      { minLength: 1, maxLength: 200 },
      'Up to 200 characters',
    ],
    ['a shortest', { minLength: 12 }, 'At least 12 characters'],
    ['a shortest of one', { minLength: 1 }, 'At least 1 character'],
    ['a list of one', { type: 'array', maxItems: 1 }, 'At most 1 item'],
    ['both', { minLength: 12, maxLength: 128 }, '12 to 128 characters'],
    ['exactly one length', { minLength: 6, maxLength: 6 }, '6 characters'],
    ['how many it holds', { type: 'array', maxItems: 20 }, 'Up to 20 items'],
    ['its pattern', { pattern: '^[a-z]+$' }, 'Matches `^[a-z]+$`'],
    // NOTE: nobody has to follow it, and the format is easier to read
    ['no pattern beside a format', { format: 'date-time', pattern: '^x$' }, ''],
    // NOTE: a cell can't have `\|`: there it's a `|`, which is another rule
    [
      'a pattern that means the same in a cell',
      { pattern: String.raw`^a\|b\\|[c\|]$` },
      'Matches `^a\\x7Cb\\\\|[c\\x7C]$`',
    ],
    [
      'the values in a list',
      { type: 'array', items: { type: 'string', enum: ['a', 'b'] } },
      'Each item: One of `a`, `b`',
    ],
    [
      'the limits of what is in a list',
      {
        type: 'array',
        maxItems: 50,
        uniqueItems: true,
        items: { type: 'string', maxLength: 320, description: 'An address' },
      },
      'Up to 50 items. No item twice. Each item: An address. Up to 320 characters',
    ],
    [
      'the limits of what is in an object, and of its names',
      {
        type: 'object',
        maxProperties: 10,
        propertyNames: { pattern: '^X-', maxLength: 50 },
        additionalProperties: { type: 'string', maxLength: 200 },
      },
      'At most 10 fields. Each name: Up to 50 characters. Matches `^X-`. Each value: Up to 200 characters',
    ],
    [
      'the limits of what it can be',
      {
        description: 'To whom',
        anyOf: [
          { type: 'string', maxLength: 320 },
          { type: 'array', items: { type: 'string' }, maxItems: 50 },
          { type: 'null' },
        ],
      },
      'To whom. Up to 320 characters. Up to 50 items',
    ],
    [
      'the limits of one or a list of them, said once',
      {
        description: 'To whom',
        anyOf: [
          { type: 'string', maxLength: 320 },
          {
            type: 'array',
            items: { type: 'string', maxLength: 320 },
            maxItems: 50,
          },
        ],
      },
      'To whom. Up to 50 items. Each item: Up to 320 characters',
    ],
    [
      'the values it can be one of',
      { oneOf: [{ const: 'a' }, { enum: ['b'] }, { type: 'null' }] },
      'One of `a`, `b`',
    ],
    [
      'what each of its values means',
      {
        oneOf: [
          { const: 'a', description: 'The first' },
          { const: 'b', description: 'The last' },
        ],
      },
      'The first. Always `a`. The last. Always `b`',
    ],
    [
      'no list of values for what can have others too',
      {
        description: 'How many',
        oneOf: [{ const: 'all' }, { type: 'integer', minimum: 1 }],
      },
      'How many. Always `all`. At least 1',
    ],
  ])('is %s', (_what, schema, text) => {
    expect(fieldText(schema, { isRequest: false })).toBe(text);
  });

  it.each<[string, JsonSchema, string]>([
    [
      'the pattern of a format',
      { type: 'string', format: 'uri', pattern: '^https:' },
      'Matches `^https:`',
    ],
    // NOTE: a standard says how a moment is written, and the pattern is longer than a page is wide
    [
      'no pattern of a moment',
      { type: 'string', format: 'date-time', pattern: '^x$' },
      '',
    ],
    [
      'that it takes no other fields',
      { type: 'object', additionalProperties: false, properties: {} },
      'No other fields',
    ],
    [
      'the same of what is in a list',
      {
        type: 'array',
        items: { type: 'object', additionalProperties: false },
      },
      'Each item: No other fields',
    ],
  ])('is, of what somebody sends, %s', (_what, schema, text) => {
    expect(fieldText(schema, { isRequest: true })).toBe(text);
  });
});

describe('a table of fields', () => {
  const schema: JsonSchema = {
    type: 'object',
    properties: {
      text: { type: 'string' },
      tags: {
        type: 'array',
        items: {
          type: 'object',
          properties: { name: { type: 'string', pattern: 'a|b' } },
          required: ['name'],
        },
      },
      paper: {
        type: ['object', 'null'],
        properties: { color: { type: 'string', description: 'One\n\nword' } },
      },
    },
    required: ['text'],
  };

  it('has the fields inside of a field, and what has to be there', () => {
    expect(fieldTable(schema, { linkTo, isRequest: true })).toBe(
      [
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `text` | string, **required** |  |',
        '| `tags` | array of object |  |',
        '| `tags[].name` | string, **required** | Matches `a\\|b` |',
        '| `paper` | object or null |  |',
        '| `paper.color` | string | One word |',
      ].join('\n'),
    );
  });

  it('has those in a list, in an object with names of its own, and in what it can be', () => {
    const named: JsonSchema = {
      type: 'object',
      properties: { name: { type: 'string' } },
    };
    const namesIn = (whole: JsonSchema) =>
      Array.from(
        fieldTable(whole, { linkTo, isRequest: true }).matchAll(
          /^\| `(.*?)`/gm,
        ),
        ([, name]) => name,
      );

    expect(namesIn({ type: 'array', items: named })).toEqual(['[].name']);
    expect(namesIn({ type: 'object', additionalProperties: named })).toEqual([
      '*.name',
    ]);
    expect(
      namesIn({
        type: 'object',
        properties: {
          byId: { type: 'object', additionalProperties: named },
          rows: { type: 'array', items: { type: 'array', items: named } },
          one: { oneOf: [named, { type: 'array', items: named }] },
        },
      }),
    ).toEqual([
      'byId',
      'byId.*.name',
      'rows',
      'rows[][].name',
      'one',
      'one.name',
      'one[].name',
    ]);
  });

  it('isn’t there for a thing without fields', () => {
    expect(fieldTable({ type: 'object' }, { linkTo, isRequest: true })).toBe(
      '',
    );
  });

  it('says of an answer which fields may be missing', () => {
    expect(fieldTable(schema, { linkTo, isRequest: false })).toBe(
      [
        '| Field | Type | What it is |',
        '| --- | --- | --- |',
        '| `text` | string |  |',
        '| `tags` | array of object | Not always there |',
        '| `tags[].name` | string | Matches `a\\|b` |',
        '| `paper` | object or null | Not always there |',
        '| `paper.color` | string | One word. Not always there |',
      ].join('\n'),
    );
  });
});
