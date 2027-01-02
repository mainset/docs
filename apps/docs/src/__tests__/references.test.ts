import { afterAll, describe, expect, it } from '@mainset/cli/test';
import { importOpenApi } from '@mainset/docs-kit/node';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// What our services say of their API (`openapi/<section>.json`, and `<section>.<api>.json` for
// one more of a section) has to reach the pages, all of it, each thing where a reader looks for
// it: under its own heading. It's read here from the file itself, not by the code that makes the
// pages. It takes the built docs-kit (`pnpm run build:packages`).

const APP__PATH = path.resolve(import.meta.dirname, '../..');
const METHODS = ['get', 'post', 'put', 'patch', 'delete'];
const API_NAMES = fs
  .readdirSync(path.join(APP__PATH, 'openapi'))
  .map((fileName) => path.basename(fileName, '.json'));

const ERROR_SHAPE__HEADING = 'What an error looks like';
const SHARED_FIELDS__HEADING = 'What every message has';

interface Schema {
  $ref?: string;
  description?: string;
  properties?: Record<string, Schema>;
  items?: Schema;
  anyOf?: Schema[];
}
interface Content {
  content?: Record<string, { schema: Schema }>;
  headers?: Record<string, { description?: string }>;
  'x-error-codes'?: string[];
}
interface Operation {
  summary: string;
  description?: string;
  parameters?: { name: string; description?: string }[];
  requestBody?: Content;
  responses?: Record<string, Content>;
}
interface Description {
  servers: [{ url: string }];
  paths: Record<string, Record<string, Operation>>;
  webhooks?: Record<string, { post: Operation }>;
  components: { schemas: Record<string, Schema> };
  'x-error-codes': Record<string, { description: string }>;
}

/** What a table has to have: a name, and what the file says of it */
interface Row {
  name: string;
  description?: string | undefined;
}

const nameOf = ({ $ref = '' }: Schema) => $ref.split('/').pop()!;

/** `PaymentWithRefunds` has the heading "Payment with refunds" */
const titleOf = (name: string) =>
  name.replace(/(?<=[a-z\d])[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);

const schemaOf = (content: Content | undefined) =>
  content?.content?.['application/json']?.schema;

/** The names in {schema}, or in each of those it may be */
const listRefs = (schema: Schema | undefined) =>
  [schema, ...(schema?.anyOf ?? [])].flatMap((one) =>
    one?.$ref ? [nameOf(one)] : [],
  );

/** Each field of {schema}, and those inside of it. What has a name has a table of its own. */
function listRows({ properties, items }: Schema, before = ''): Row[] {
  return [
    ...Object.entries(properties ?? {}).flatMap(([name, field]) => [
      { name: `${before}${name}`, description: field.description },
      ...listRows(field, `${before}${name}.`),
    ]),
    ...(items ? listRows(items, `${before.replace(/\.$/, '')}[].`) : []),
  ];
}

/** The text below each heading, up to the next one */
const readBlocks = (text: string) =>
  new Map(
    text.split(/^#{2,3} /m).map((block) => {
      const [heading = ''] = block.split('\n', 1);

      return [heading, block.slice(heading.length)];
    }),
  );

/** As a reader sees it: in a table `\|` is how a `|` is written, in code too */
const findRow = (block: string | undefined, name: string) =>
  block
    ?.split('\n')
    .find((line) => line.startsWith(`| \`${name}\` |`))
    ?.replaceAll('\\|', '|');

/** What a route's {block} says of one answer: two of them may have a field of the same name */
const answerOf = (block: string | undefined, status: string) =>
  block
    ?.split(/^(?=\*\*(?:Answer|Errors))/m)
    .find((part) => part.startsWith(`**Answer \`${status}\``));

/** {row} is in one of {blocks}: a thing may say only what it has more than another */
function expectRow(blocks: (string | undefined)[], { name, description }: Row) {
  const line = blocks.map((block) => findRow(block, name)).find(Boolean);

  expect(line, `no row for ${name}`).toBeDefined();
  expect(line).toContain((description ?? '').replace(/\s+/g, ' '));
}

describe.each(API_NAMES)('the reference of %s', (apiName) => {
  const [sectionId = ''] = apiName.split('.');
  const site = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-references-'));
  const source = fs.readFileSync(
    path.join(APP__PATH, 'openapi', `${apiName}.json`),
    'utf8',
  );
  const description: Description = JSON.parse(source);

  fs.writeFileSync(path.join(site, `${apiName}.json`), source);
  fs.mkdirSync(path.join(site, 'src/pages', sectionId), { recursive: true });

  const [reference] = importOpenApi({
    root: site,
    files: [`${apiName}.json`],
  });
  const files = reference?.files ?? [];
  const text = files
    .map((file) =>
      fs.readFileSync(
        path.join(site, 'src/pages', sectionId, 'content', file),
        'utf8',
      ),
    )
    .join('\n');
  const blocks = readBlocks(text);

  const routes = Object.entries(description.paths).flatMap(
    ([routePath, item]) =>
      METHODS.filter((method) => item[method]).map((method) => ({
        operation: item[method]!,
        address: `${method.toUpperCase()} ${description.servers[0].url}${routePath}`,
        block: blocks.get(item[method]!.summary),
      })),
  );
  const answers = routes.flatMap(({ operation, block }) =>
    Object.entries(operation.responses ?? {}).map(([status, answer]) => ({
      status,
      answer,
      block,
    })),
  );
  const events = Object.entries(description.webhooks ?? {});
  const { schemas } = description.components;

  afterAll(() => fs.rmSync(site, { recursive: true }));

  it('has every route by its name, with its address and what it does', () => {
    expect(routes.length).toBeGreaterThan(0);
    routes.forEach(({ operation, address, block }) => {
      expect(block).toContain(`\n${address}\n`);
      expect(block).toContain(operation.description ?? '');
    });
  });

  it('has at each route what it takes', () => {
    const rows = routes.flatMap(({ operation, block }) => {
      const body = schemaOf(operation.requestBody);

      return [
        ...(operation.parameters ?? []),
        ...listRows(body ?? {}),
        ...listRefs(body).flatMap((name) => listRows(schemas[name]!)),
      ].map((row) => ({ row, block }));
    });

    expect(rows.length).toBeGreaterThan(0);
    rows.forEach(({ row, block }) => expectRow([block], row));
  });

  it('has at each route what it answers', () => {
    const successes = answers.filter(({ status }) => status.startsWith('2'));

    expect(successes.length).toBeGreaterThan(0);
    successes.forEach(({ status, answer, block }) => {
      const schema = schemaOf(answer);
      const part = answerOf(block, status);

      expect(part, `no answer ${status}`).toBeDefined();
      listRefs(schema).forEach((name) =>
        expect(part).toContain(`[${titleOf(name)}](`),
      );
      [
        ...listRows(schema ?? {}),
        ...Object.entries(answer.headers ?? {}).map(([name, header]) => ({
          name,
          description: header.description,
        })),
      ].forEach((row) => expectRow([part], row));
    });
  });

  it('has at each route what it refuses', () => {
    const refusals = answers.flatMap(({ status, answer, block }) =>
      status === 'default'
        ? []
        : (answer['x-error-codes'] ?? []).map((code) => ({
            line: `| ${status} | \`${code}\` |`,
            block,
          })),
    );

    expect(refusals.length).toBeGreaterThan(0);
    refusals.forEach(({ line, block }) => expect(block).toContain(line));
  });

  it('has every field of a thing under its name', () => {
    // NOTE: a body is shown at its route
    const inBodies = routes.flatMap(({ operation }) =>
      listRefs(schemaOf(operation.requestBody)),
    );
    const things = Object.keys(schemas).filter(
      (name) => !inBodies.includes(name),
    );

    expect(things.length).toBeGreaterThan(0);
    things.forEach((name) => {
      const block = blocks.get(
        name === 'Error' ? ERROR_SHAPE__HEADING : titleOf(name),
      );
      // "Every field of [Payment](#payment), and:"
      const [, base = ''] =
        /^Every field of \[(.+?)\]/m.exec(block ?? '') ?? [];
      const rows = listRows(schemas[name]!);

      expect(rows.length).toBeGreaterThan(0);
      rows.forEach((row) => expectRow([block, blocks.get(base)], row));
    });
  });

  it('has every error code, with what it means', () => {
    const codes = Object.entries(description['x-error-codes']);

    expect(codes.length).toBeGreaterThan(0);
    codes.forEach(([code, { description: means }]) =>
      expect(text).toContain(`| \`${code}\` | ${means} |`),
    );
  });

  it('has every event by its name, with its fields', () => {
    expect(files.some((file) => file.endsWith('/events.md'))).toBe(
      events.length > 0,
    );
    events.forEach(([name, { post }]) => {
      const block = blocks.get(`\`${name}\``);
      const schema = schemaOf(post.requestBody)!;
      const rows = listRows(schema);

      expect(block).toContain(post.summary);
      expect(rows.length).toBeGreaterThan(0);
      rows.forEach((row) =>
        expectRow([block, blocks.get(SHARED_FIELDS__HEADING)], row),
      );
      Object.values(schema.properties?.data?.properties ?? {})
        .flatMap(listRefs)
        .forEach((thing) => expect(block).toContain(`[${titleOf(thing)}](`));
    });
  });
});
