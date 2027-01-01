import { isDeepStrictEqual } from 'node:util';

import { humanizeSegment } from '../../core/content-path.mjs';
import type { JsonSchema } from './openapi.types.mjs';
import { choicesOf, schemaNameOf, valueSchemaOf } from './schema-text.mjs';

// The things an API has a name for (`components.schemas`), and what they have to do with each
// other.

interface SchemaVariant {
  name?: string | undefined;
  schema: JsonSchema;
}

type NamedSchemas = ReturnType<typeof createNamedSchemas>;

// Fewer fields than that are alike by chance, and not worth a reader's click
const BASE_FIELDS__MIN = 5;

/** `NoteWithComments` → `Note with comments` */
const objectTitle = (schemaName: string) =>
  humanizeSegment(
    schemaName.replace(
      /(?<=[\p{Ll}\d])\p{Lu}/gu,
      (letter) => ` ${letter.toLowerCase()}`,
    ),
  );

const fieldsOf = ({ properties = {} }: JsonSchema) => properties;

const countFields = (schema: JsonSchema) =>
  Object.keys(fieldsOf(schema)).length;

/** The things with a name that {schema} leads to, in its order */
const namesIn = (schema: JsonSchema): string[] =>
  schema.$ref
    ? [schemaNameOf(schema.$ref)]
    : [
        ...Object.values(fieldsOf(schema)),
        ...(schema.items ? [schema.items] : []),
        ...[valueSchemaOf(schema) ?? []].flat(),
        ...(choicesOf(schema) ?? []),
      ].flatMap(namesIn);

/** Whether {schema} has all fields of {base}, each of them the same, and some more */
function isExtension(schema: JsonSchema, base: JsonSchema): boolean {
  const isRequired = ({ required = [] }: JsonSchema, field: string) =>
    required.includes(field);

  return (
    countFields(base) >= BASE_FIELDS__MIN &&
    countFields(base) < countFields(schema) &&
    Object.entries(fieldsOf(base)).every(
      ([field, property]) =>
        isDeepStrictEqual(fieldsOf(schema)[field], property) &&
        isRequired(schema, field) === isRequired(base, field),
    )
  );
}

/** {schema} without the fields that {base} has too */
const withoutFieldsOf = (base: JsonSchema, schema: JsonSchema): JsonSchema => ({
  ...schema,
  properties: Object.fromEntries(
    Object.entries(fieldsOf(schema)).filter(
      ([name]) => !Object.hasOwn(fieldsOf(base), name),
    ),
  ),
});

function createNamedSchemas(schemas: Record<string, JsonSchema>) {
  // NOTE: every name in the description is there: read-openapi.mts checks it
  const get = (name: string) => schemas[name]!;

  /** The thing that {schema} names, with what is said of it there, or {schema} itself */
  function resolve({ $ref: ref, ...schema }: JsonSchema): SchemaVariant {
    if (ref === undefined) return { schema };

    const name = schemaNameOf(ref);

    return { name, schema: { ...get(name), ...schema } };
  }

  // NOTE: found once, as each page asks for them: all are compared with each other
  const neededByName = new Map<string, string[]>();

  /** The largest thing that {name} is an extension of: a reader learns only what is more */
  const findBase = (name: string): string | undefined =>
    Object.keys(schemas)
      .filter((other) => isExtension(get(name), get(other)))
      .toSorted((a, b) => countFields(get(b)) - countFields(get(a)))[0];

  /** What a reader has to know to understand {name} */
  function listNeeded(name: string): string[] {
    const known = neededByName.get(name);

    if (known) return known;

    const needed = [...[findBase(name) ?? []].flat(), ...namesIn(get(name))];

    neededByName.set(name, needed);

    return needed;
  }

  /** The names of all that {schemas} lead to, in their order */
  function listReached(schemas: JsonSchema[]): string[] {
    const reached = new Set<string>();

    const reach = (name: string) => {
      if (reached.has(name)) return;
      reached.add(name);
      listNeeded(name).forEach(reach);
    };

    schemas.flatMap(namesIn).forEach(reach);

    return Array.from(reached);
  }

  return { get, resolve, findBase, listReached };
}

export { createNamedSchemas, objectTitle, withoutFieldsOf };
export type { NamedSchemas, SchemaVariant };
