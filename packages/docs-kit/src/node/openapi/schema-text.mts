import { code, sentences, table } from './markdown-text.mjs';
import type { JsonSchema } from './openapi.types.mjs';

// A JSON Schema as a person reads it: a row for each field, with its type and its limits.

/** Gives a thing with a name its link: `Note` → `[Note](#note)` */
type LinkTo = (schemaName: string) => string;

/** What an answer doesn't promise */
const NOT_ALWAYS__TEXT = 'Not always there';

interface Field {
  name: string;
  schema: JsonSchema;
  isRequired: boolean;
}

/** `#/components/schemas/Note` → `Note` */
const schemaNameOf = (ref: string) => ref.slice(ref.lastIndexOf('/') + 1);

const choicesOf = ({ anyOf, oneOf }: JsonSchema) => anyOf ?? oneOf;

const valuesOf = (schema: JsonSchema): unknown[] =>
  schema.const === undefined ? (schema.enum ?? []) : [schema.const];

const typeOfValue = (value: unknown) =>
  value === null ? 'null' : typeof value;

function listTypes(schema: JsonSchema, linkTo: LinkTo): string[] {
  if (schema.$ref) return [linkTo(schemaNameOf(schema.$ref))];

  const choices = choicesOf(schema);

  if (choices) return choices.flatMap((choice) => listTypes(choice, linkTo));

  return [schema.type ?? valuesOf(schema).map(typeOfValue)]
    .flat()
    .map((type) => {
      if (type === 'array' && schema.items) {
        const items = typeText(schema.items, linkTo);

        return `array of ${items.includes(' or ') ? `(${items})` : items}`;
      }

      if (type === 'string' && schema.format)
        return `string (${schema.format})`;
      if (
        type === 'object' &&
        typeof schema.additionalProperties === 'object'
      ) {
        const values = typeText(schema.additionalProperties, linkTo);

        return values === 'anything' ? type : `object of ${values}`;
      }

      return type;
    });
}

/** `string or null`, `array of [Note](#note)` */
const typeText = (schema: JsonSchema, linkTo: LinkTo): string =>
  Array.from(new Set(listTypes(schema, linkTo))).join(' or ') || 'anything';

const rangeText = (min: number | undefined, max: number | undefined) => {
  if (min === undefined) return max === undefined ? '' : `At most ${max}`;
  if (max === undefined) return `At least ${min}`;

  return min === max ? String(min) : `${min} to ${max}`;
};

// NOTE: that a text or a list has one thing at least says itself, when there is a most
const sizeText = (
  min: number | undefined,
  max: number | undefined,
  unit: string,
) => {
  const range =
    max !== undefined && (min ?? 0) <= 1 && max > 1
      ? `Up to ${max}`
      : rangeText(min, max);

  return range && `${range} ${unit}`;
};

/** The values it can have, but for those its description explains already */
function valuesText({ description = '', ...schema }: JsonSchema): string {
  if (schema.const !== undefined) return `Always ${code(schema.const)}`;

  const values = (schema.enum ?? schema.items?.enum ?? [])
    .filter((value) => value !== null)
    .map(code);

  return values.every((value) => description.includes(value))
    ? ''
    : `One of ${values.join(', ')}`;
}

/** What a field is, and its limits */
const fieldText = (schema: JsonSchema): string =>
  sentences([
    schema.description,
    valuesText(schema),
    rangeText(schema.minimum, schema.maximum),
    sizeText(schema.minLength, schema.maxLength, 'characters'),
    sizeText(schema.minItems, schema.maxItems, 'items'),
    // NOTE: a format with a name says the same, and is easier to read
    schema.pattern !== undefined && schema.format === undefined
      ? `Matches ${code(schema.pattern)}`
      : undefined,
    schema.default === undefined
      ? undefined
      : `${code(schema.default)} if it’s left out`,
  ]);

/** The fields of {schema} and those inside of them: `tags`, `tags[].name` */
function listFields(schema: JsonSchema, prefix = ''): Field[] {
  const { properties = {}, required = [] } = schema;

  return Object.entries(properties).flatMap(([key, property]) => {
    const name = `${prefix}${key}`;

    return [
      { name, schema: property, isRequired: required.includes(key) },
      ...listInnerFields(property, name),
    ];
  });
}

const listInnerFields = (schema: JsonSchema, name: string): Field[] => [
  ...listFields(schema, `${name}.`),
  ...(schema.items ? listInnerFields(schema.items, `${name}[]`) : []),
  ...(choicesOf(schema) ?? []).flatMap((choice) =>
    listInnerFields(choice, name),
  ),
];

interface FieldTableOptions {
  linkTo: LinkTo;
  /** What has to be sent is marked. Of an answer, what may be missing is */
  isRequest: boolean;
}

const fieldTable = (
  schema: JsonSchema,
  { linkTo, isRequest }: FieldTableOptions,
): string =>
  table(
    ['Field', 'Type', 'What it is'],
    listFields(schema).map(({ name, schema: field, isRequired }) => [
      code(name),
      `${typeText(field, linkTo)}${isRequest && isRequired ? ', **required**' : ''}`,
      sentences([
        fieldText(field),
        isRequest || isRequired ? undefined : NOT_ALWAYS__TEXT,
      ]),
    ]),
  );

export {
  NOT_ALWAYS__TEXT,
  choicesOf,
  fieldTable,
  fieldText,
  schemaNameOf,
  typeText,
};
export type { LinkTo };
