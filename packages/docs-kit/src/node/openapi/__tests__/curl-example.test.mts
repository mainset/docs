import { describe, expect, it } from '@mainset/cli/test';
import { execFileSync } from 'node:child_process';

import { curlExample } from '../curl-example.mjs';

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
});
