import { describe, expect, it } from '@mainset/cli/test';
import { execFileSync } from 'node:child_process';

import { curlExample } from '../curl-example.mjs';
import type { Parameter } from '../openapi.types.mjs';
import { computingTime } from './computing-time.mjs';

const SERVER = 'https://api.example.com/v1';

/** What `curl` gets when somebody pastes {example} into a shell */
const pasted = (example: string) =>
  execFileSync('sh', ['-c', `curl() { printf '%s\\0' "$@"; }\n${example}`], {
    encoding: 'utf8',
    env: { NOTES_API_KEY: 'nk_test' },
  })
    .split('\0')
    .slice(0, -1);

describe('an example with curl', () => {
  it('is one line for a route that is only read', () => {
    expect(
      curlExample({ method: 'get', url: `${SERVER}/notes`, operation: {} }),
    ).toBe(`curl '${SERVER}/notes'`);
  });

  it('has the key from the environment, never in the text', () => {
    const example = curlExample({
      method: 'get',
      url: `${SERVER}/notes`,
      operation: {},
      keyVariable: 'NOTES_API_KEY',
    });

    expect(example).toBe(
      `curl '${SERVER}/notes' \\\n  -H "Authorization: Bearer $NOTES_API_KEY"`,
    );
    expect(pasted(example)).toContain('Authorization: Bearer nk_test');
  });

  it('fills in what has to be there, and leaves out what hasn’t', () => {
    const example = curlExample({
      method: 'delete',
      url: `${SERVER}/notes/{note_id}/tags/{tag}`,
      operation: {
        parameters: [
          {
            name: 'note_id',
            in: 'path',
            required: true,
            schema: { examples: ['note 1/2'] },
          },
          { name: 'tag', in: 'path', required: true, schema: {} },
          {
            name: 'reason',
            in: 'query',
            required: true,
            schema: { examples: ['a&b'] },
          },
          { name: 'limit', in: 'query', schema: { examples: [5] } },
          {
            name: 'Idempotency-Key',
            in: 'header',
            required: true,
            schema: { examples: ['note-1042'] },
          },
        ],
      },
    });

    expect(pasted(example)).toEqual([
      `${SERVER}/notes/note%201%2F2/tags/TAG?reason=a%26b`,
      '-X',
      'DELETE',
      '-H',
      'Idempotency-Key: note-1042',
    ]);
  });

  it('has the value that the file gives for a parameter, or its name', () => {
    const parameters: Omit<Parameter, 'in'>[] = [
      {
        name: 'author',
        example: 'user-7',
        schema: { examples: ['user-1'] },
      },
      { name: 'tag', example: ['a', 'b'] },
      { name: 'color', schema: { enum: ['red', 'green'] } },
      { name: 'kind', schema: { const: 'note' } },
      { name: 'place', example: { wall: 1 } },
      { name: 'since', example: null },
      { name: 'page', example: 0 },
    ];
    const example = curlExample({
      method: 'get',
      url: `${SERVER}/notes`,
      operation: {
        parameters: parameters.map((parameter) => ({
          ...parameter,
          in: 'query',
          required: true,
        })),
      },
    });

    expect(pasted(example)).toEqual([
      `${SERVER}/notes?author=user-7&tag=a&tag=b&color=red&kind=note&place=PLACE&since=SINCE&page=0`,
    ]);
  });

  it('sends a body as JSON', () => {
    const body = { text: "Anna's birthday", tags: ['a', 'b'] };
    const example = curlExample({
      method: 'post',
      url: `${SERVER}/notes`,
      operation: {
        requestBody: {
          content: { 'application/json': { schema: {}, example: body } },
        },
      },
    });
    const sent = pasted(example);

    expect(sent.slice(0, -1)).toEqual([
      `${SERVER}/notes`,
      '-H',
      'Content-Type: application/json',
      '-d',
    ]);
    expect(JSON.parse(sent.at(-1)!)).toEqual(body);
  });

  it('names the method when there is no body to send', () => {
    expect(
      pasted(
        curlExample({
          method: 'post',
          url: `${SERVER}/notes/archive`,
          operation: {},
        }),
      ),
    ).toEqual([`${SERVER}/notes/archive`, '-X', 'POST']);
  });

  // !SECURITY: an example is pasted as it is
  it.each([
    "'; echo harm; '",
    '$(echo harm)',
    '`echo harm`',
    '"; echo harm; "',
    "\\'; echo harm; '",
    "\\\\'; echo harm; \\",
  ])('runs nothing that the file says: %s', (harm) => {
    const sent = pasted(
      curlExample({
        method: 'post',
        url: `${SERVER}${harm}/{id}`,
        operation: {
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { examples: [harm] },
            },
            {
              name: `X-${harm}`,
              in: 'header',
              required: true,
              schema: { examples: [harm] },
            },
          ],
          requestBody: {
            content: { 'application/json': { schema: {}, example: harm } },
          },
        },
      }),
    );

    expect(sent).toEqual([
      `${SERVER}${harm}/${encodeURIComponent(harm)}`,
      '-H',
      `X-${harm}: ${harm}`,
      '-H',
      'Content-Type: application/json',
      '-d',
      JSON.stringify(harm),
    ]);
  });

  // NOTE: in quotes, fish reads a backslash together with the quote after it, and sh doesn't
  it('has no backslash right before the end of a quoted text, for fish', () => {
    const example = curlExample({
      method: 'get',
      url: String.raw`${SERVER}/a\'b\\`,
      operation: {},
    });

    expect(example).toBe(String.raw`curl '${SERVER}/a'\\\''b'\\\\''`);
    expect(pasted(example)).toEqual([String.raw`${SERVER}/a\'b\\`]);
  });

  // NOTE: a sign that is dropped after the quoting would bring the two together again
  it.each(['\u0007', '\u202e'])(
    'is the same with and without a sign that it drops: %j',
    (sign) => {
      const exampleOf = (text: string) =>
        curlExample({
          method: 'get',
          url: `${SERVER}/notes/${text}`,
          operation: {},
        });

      expect(exampleOf(`v\\${sign}'; echo harm #`)).toBe(
        exampleOf("v\\'; echo harm #"),
      );
    },
  );

  it('has one header for a parameter, whatever is in its name and its value', () => {
    const example = curlExample({
      method: 'get',
      url: `${SERVER}/notes`,
      operation: {
        parameters: [
          {
            name: 'X-A\nX-Role',
            in: 'header',
            required: true,
            example: 'admin\r\nX-B: 2',
          },
        ],
      },
    });

    expect(pasted(example)).toEqual([
      `${SERVER}/notes`,
      '-H',
      'X-A X-Role: admin X-B: 2',
    ]);
  });

  // NOTE: curl sends a request for each of `{a,b}`
  it('is one request, also when nobody says what to fill in', () => {
    expect(
      pasted(
        curlExample({
          method: 'get',
          url: `${SERVER}/notes/{a,b}`,
          operation: {},
        }),
      ),
    ).toEqual([`${SERVER}/notes/%7Ba,b%7D`]);
  });

  it('fills in an address that only says what it needs', () => {
    expect(
      pasted(
        curlExample({
          method: 'get',
          url: `${SERVER}/notes/{id}`,
          operation: { parameters: [{ name: 'id', in: 'path' }] },
        }),
      ),
    ).toEqual([`${SERVER}/notes/ID`]);
  });

  it('has no sign that turns the text around it', () => {
    const example = curlExample({
      method: 'get',
      url: `${SERVER}/notes`,
      operation: {
        parameters: [
          {
            name: 'X-A',
            in: 'header',
            required: true,
            example: 'a\u202e\u2066b',
          },
        ],
      },
    });

    expect(pasted(example)).toContain('X-A: ab');
  });

  it('takes no time for many backslashes', () => {
    const start = computingTime();

    curlExample({
      method: 'get',
      url: `${SERVER}/${'\\'.repeat(200_000)}x`,
      operation: {},
    });

    expect(computingTime(start)).toBeLessThan(2_000);
  });

  it('has no sign that a terminal would act on', () => {
    expect(
      pasted(
        curlExample({
          method: 'post',
          url: `${SERVER}/notes\u001b[2J\r`,
          operation: {
            requestBody: {
              content: {
                'application/json': { schema: {}, example: 'a\u009bb' },
              },
            },
          },
        }),
      ),
    ).toEqual([
      `${SERVER}/notes[2J`,
      '-H',
      'Content-Type: application/json',
      '-d',
      '"ab"',
    ]);
  });
});
