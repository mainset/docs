import { afterAll, describe, expect, it } from '@mainset/cli/test';
import { importOpenApi } from '@mainset/docs-kit/node';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// What our services say of their API (`openapi/<section>.json`) has to reach the pages, all of
// it: read here from the file itself, not by the code that makes the pages. It takes the built
// docs-kit (`pnpm run build:packages`).

const APP__PATH = path.resolve(import.meta.dirname, '../..');
const METHODS = ['get', 'post', 'put', 'patch', 'delete'];
const SECTION_IDS = fs
  .readdirSync(path.join(APP__PATH, 'openapi'))
  .map((fileName) => path.basename(fileName, '.json'));

type Json = Record<string, unknown>;

/** Each object in {value}, itself too */
const listObjects = (value: unknown): Json[] =>
  typeof value === 'object' && value !== null
    ? [
        ...(Array.isArray(value) ? [] : [value as Json]),
        ...Object.values(value).flatMap(listObjects),
      ]
    : [];

describe.each(SECTION_IDS)('the reference of %s', (sectionId) => {
  const site = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-references-'));
  const source = fs.readFileSync(
    path.join(APP__PATH, 'openapi', `${sectionId}.json`),
    'utf8',
  );
  const description = JSON.parse(source);

  fs.writeFileSync(path.join(site, `${sectionId}.json`), source);

  const [reference] = importOpenApi({
    root: site,
    files: [`${sectionId}.json`],
  });
  const text = (reference?.files ?? [])
    .map((file) =>
      fs.readFileSync(
        path.join(site, 'src/pages', sectionId, 'content', file),
        'utf8',
      ),
    )
    .join('\n');

  afterAll(() => fs.rmSync(site, { recursive: true }));

  it('has every route, by its name and its address', () => {
    const [{ url }] = description.servers;
    const routes = Object.entries<Record<string, Json>>(
      description.paths,
    ).flatMap(([routePath, item]) =>
      METHODS.filter((method) => item[method]).map((method) => ({
        title: item[method]!.summary,
        address: `${method.toUpperCase()} ${url}${routePath}`,
      })),
    );

    expect(routes.length).toBeGreaterThan(0);
    routes.forEach(({ title, address }) => {
      expect(text).toContain(`\n## ${title}\n`);
      expect(text).toContain(`\n${address}\n`);
    });
  });

  it('has every field, parameter and header', () => {
    const objects = listObjects(description);
    const names = [
      ...objects.flatMap(({ type, properties }) =>
        type === 'object' ? Object.keys(properties ?? {}) : [],
      ),
      ...objects
        .filter((object) => object.in && object.schema)
        .map(({ name }) => String(name)),
      ...objects.flatMap(({ content, headers }) =>
        content ? Object.keys(headers ?? {}) : [],
      ),
    ];

    expect(names.length).toBeGreaterThan(0);
    new Set(names).forEach((name) =>
      // NOTE: in a table, and of one inside of another only the end: `data.payment`
      expect(text).toMatch(
        new RegExp(`^\\| \`([\\w.[\\]]+\\.)?${name}\` `, 'm'),
      ),
    );
  });

  it('has every error code, with what it means', () => {
    const codes = Object.entries<Json>(description['x-error-codes']);

    expect(codes.length).toBeGreaterThan(0);
    codes.forEach(([code, { description: means }]) =>
      expect(text).toContain(`| \`${code}\` | ${means} |`),
    );
  });

  it('has every event', () => {
    Object.keys(description.webhooks ?? {}).forEach((name) =>
      expect(text).toContain(`\n## \`${name}\`\n`),
    );
  });

  it('leaves nothing unsaid that the file says of a route', () => {
    const texts = listObjects(description.paths)
      .filter(({ operationId }) => operationId)
      .flatMap(({ description: about }) => (about ? [String(about)] : []));

    texts.forEach((about) => expect(text).toContain(about));
  });
});
