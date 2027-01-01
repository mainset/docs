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
    ['both', { minLength: 12, maxLength: 128 }, '12 to 128 characters'],
    ['exactly one length', { minLength: 6, maxLength: 6 }, '6 characters'],
    ['how many it holds', { type: 'array', maxItems: 20 }, 'Up to 20 items'],
    ['its pattern', { pattern: '^[a-z]+$' }, 'Matches `^[a-z]+$`'],
    [
      'no pattern beside a format, which says the same',
      { format: 'date-time', pattern: '^x$' },
      '',
    ],
    [
      'the values in a list',
      { type: 'array', items: { type: 'string', enum: ['a', 'b'] } },
      'One of `a`, `b`',
    ],
  ])('is %s', (_what, schema, text) => {
    expect(fieldText(schema)).toBe(text);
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
