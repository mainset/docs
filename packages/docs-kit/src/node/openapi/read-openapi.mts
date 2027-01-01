import type { OpenApiDescription } from './openapi.types.mjs';

// Reads an OpenAPI file, and refuses one whose pages would be wrong or would leave something
// out without a word.

type JsonObject = Record<string, unknown>;

const SCHEMAS__POINTER = '#/components/schemas/';
// NOTE: they change which fields a thing has, and the tables have no place for that
const UNREADABLE_KEYWORDS = [
  'allOf',
  'not',
  'if',
  'prefixItems',
  'patternProperties',
];
/** What holds values, not schemas: a `$ref` in it is a text like any other */
const VALUE_KEYWORDS = new Set([
  'example',
  'examples',
  'const',
  'enum',
  'default',
]);

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** `#/components/responses/Error` → what is there */
function findByPointer(root: JsonObject, pointer: string): unknown {
  const keys = pointer.startsWith('#/') ? pointer.slice(2).split('/') : [''];
  const target = keys
    .map((key) => key.replaceAll('~1', '/').replaceAll('~0', '~'))
    .reduce<unknown>(
      (node, key) =>
        isObject(node) && Object.hasOwn(node, key) ? node[key] : undefined,
      root,
    );

  if (target === undefined) {
    throw new Error(`there is no ${pointer} in it`);
  }

  return target;
}

/**
 * {node} with each `$ref` replaced by what it names, but for those to schemas: a thing with a
 * name has one place on the pages, and links to it.
 */
function resolveRefs(node: unknown, root: JsonObject, key = ''): unknown {
  if (Array.isArray(node)) return node.map((item) => resolveRefs(item, root));
  if (!isObject(node)) return node;

  // NOTE: here the keys are the fields' own names: one may be called `not`, or `example`
  const isFieldMap = key === 'properties';

  if (!isFieldMap) {
    const keyword = UNREADABLE_KEYWORDS.find((name) => name in node);

    if (keyword) {
      throw new Error(
        `"${keyword}" can't be shown: write the fields into one schema`,
      );
    }

    if (typeof node.$ref === 'string') {
      const target = findByPointer(root, node.$ref);

      if (!node.$ref.startsWith(SCHEMAS__POINTER)) {
        return resolveRefs(target, root);
      }
    }
  }

  return Object.fromEntries(
    Object.entries(node).map(([name, child]) => [
      name,
      !isFieldMap && VALUE_KEYWORDS.has(name)
        ? child
        : resolveRefs(child, root, isFieldMap ? '' : name),
    ]),
  );
}

function parseJson(source: string): unknown {
  try {
    return JSON.parse(source);
  } catch (error) {
    throw new Error(`it isn’t JSON: ${(error as Error).message}`, {
      cause: error,
    });
  }
}

/** The description in {source}. Throws an error that says what is wrong with it */
function readOpenApi(source: string): OpenApiDescription {
  const root = parseJson(source);
  const version = isObject(root) ? (root.openapi ?? root.swagger) : undefined;

  if (!isObject(root) || typeof version !== 'string') {
    throw new Error(
      'it isn’t OpenAPI 3.1: that begins with { "openapi": "3.1.0"',
    );
  }

  if (!version.startsWith('3.1.')) {
    throw new Error(
      `it’s version ${version}, and only OpenAPI 3.1 can be read`,
    );
  }

  if (!isObject(root.info) || typeof root.info.title !== 'string') {
    throw new Error('it has no info.title');
  }

  if (!isObject(root.paths) || Object.keys(root.paths).length === 0) {
    throw new Error('it has no routes (paths)');
  }

  // NOTE: what isn't checked here is what OpenAPI itself promises of a file of this version
  const description = resolveRefs(root, root) as OpenApiDescription;

  Object.entries(description.components?.securitySchemes ?? {}).forEach(
    ([name, { type, scheme }]) => {
      if (type !== 'http' || scheme?.toLowerCase() !== 'bearer') {
        throw new Error(
          `${name}: only a key in "Authorization: Bearer" can be shown`,
        );
      }
    },
  );

  return description;
}

export { readOpenApi };
