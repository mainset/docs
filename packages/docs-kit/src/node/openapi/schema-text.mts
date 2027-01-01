import { code, plain, sentences, table } from './markdown-text.mjs';
import type { JsonSchema } from './openapi.types.mjs';

// A JSON Schema as a person reads it: a row for each field, with its type and its limits.

/** Gives a thing with a name its link: `Note` → `[Note](#note)` */
type LinkTo = (schemaName: string) => string;

/** A standard says how these are written: a pattern beside them says nothing more */
const MOMENT__FORMATS = ['date-time', 'date', 'time'];

/** What an answer doesn't promise */
const NOT_ALWAYS__TEXT = 'Not always there';

interface SchemaUse {
  /** What has to be sent is marked, and each limit is said. Of an answer, what may be missing is */
  isRequest: boolean;
}

interface Field {
  name: string;
  schema: JsonSchema;
  isRequired: boolean;
}

/** `#/components/schemas/Note` → `Note` */
const schemaNameOf = (ref: string) => ref.slice(ref.lastIndexOf('/') + 1);

const choicesOf = ({ anyOf, oneOf }: JsonSchema) => anyOf ?? oneOf;

/** What the fields of an object with names of its own are */
const valueSchemaOf = ({ additionalProperties }: JsonSchema) =>
  typeof additionalProperties === 'object' ? additionalProperties : undefined;

/** The only values it can have. None: it can have others, or says itself what each of them means */
function valuesOf(schema: JsonSchema): unknown[] {
  if (schema.const !== undefined) return [schema.const];
  if (schema.type === 'null') return [null];

  const values = choicesOf(schema)?.map((choice) =>
    choice.description ? [] : valuesOf(choice),
  );

  return values?.every(({ length }) => length > 0)
    ? values.flat()
    : (schema.enum ?? []);
}

const typeOfValue = (value: unknown) =>
  value === null ? 'null' : typeof value;

const formatText = ({ format }: JsonSchema) =>
  format ? ` (${plain(format)})` : '';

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

      const values = valueSchemaOf(schema);

      if (type === 'object' && values) {
        const text = typeText(values, linkTo);

        return text === 'anything' ? type : `object of ${text}`;
      }

      return type === 'null' ? type : `${type}${formatText(schema)}`;
    });
}

/** `string or null`, `array of [Note](#note)` */
const typeText = (schema: JsonSchema, linkTo: LinkTo): string =>
  Array.from(new Set(listTypes(schema, linkTo))).join(' or ') ||
  `anything${formatText(schema)}`;

const rangeText = (min: number | undefined, max: number | undefined) => {
  if (min === undefined) return max === undefined ? '' : `At most ${max}`;
  if (max === undefined) return `At least ${min}`;

  return min === max ? String(min) : `${min} to ${max}`;
};

const unitText = (count: number | undefined, unit: string) =>
  count === 1 ? unit : `${unit}s`;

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

  return range && `${range} ${unitText(max ?? min, unit)}`;
};

/** The values it can have, but for those its description explains already */
function valuesText(schema: JsonSchema): string {
  const values = valuesOf(schema)
    .filter((value) => value !== null)
    .map(code);

  if (values.every((value) => schema.description?.includes(value))) return '';

  return schema.const === undefined
    ? `One of ${values.join(', ')}`
    : `Always ${values[0]}`;
}

/** What something has to look like, written so that a table's cell can have it */
const patternText = (pattern: string) =>
  // NOTE: in a cell `\|` is `|`, which is another rule. This is the same sign by its number
  code(
    pattern.replace(/\\(.)/gs, (pair, sign) =>
      sign === '|' ? String.raw`\x7C` : pair,
    ),
  );

const innerText = (
  title: string,
  schema: JsonSchema | undefined,
  use: SchemaUse,
) => {
  const text = schema && fieldText(schema, use);

  return text && `${title}: ${text}`;
};

/** The pattern of what is sent is said beside its format: both have to be followed */
function matchesText({ pattern, format }: JsonSchema, use: SchemaUse): string {
  const isSaidByFormat =
    format && (!use.isRequest || MOMENT__FORMATS.includes(format));

  return pattern === undefined || isSaidByFormat
    ? ''
    : `Matches ${patternText(pattern)}`;
}

/** The limits of each thing it can be. Of one or a list of them, only the list's: it says both */
function choicesText(schema: JsonSchema, use: SchemaUse): string[] {
  const choices = choicesOf(schema) ?? [];
  const inLists = choices.flatMap(({ items }) =>
    items ? [fieldText(items, use)] : [],
  );

  return choices
    .map((choice) => fieldText(choice, use))
    .filter((text) => !inLists.includes(text));
}

/** What a field is, and its limits, with those of what is in it */
const fieldText = (schema: JsonSchema, use: SchemaUse): string =>
  sentences([
    schema.description,
    valuesText(schema),
    rangeText(schema.minimum, schema.maximum),
    sizeText(schema.minLength, schema.maxLength, 'character'),
    sizeText(schema.minItems, schema.maxItems, 'item'),
    schema.maxProperties === undefined
      ? undefined
      : `At most ${schema.maxProperties} ${unitText(schema.maxProperties, 'field')}`,
    schema.uniqueItems ? 'No item twice' : undefined,
    matchesText(schema, use),
    use.isRequest && schema.additionalProperties === false
      ? 'No other fields'
      : undefined,
    ...(valuesOf(schema).length > 0 ? [] : choicesText(schema, use)),
    innerText('Each item', schema.items, use),
    innerText('Each name', schema.propertyNames, use),
    innerText('Each value', valueSchemaOf(schema), use),
    schema.default === undefined
      ? undefined
      : `${code(schema.default)} if it’s left out`,
  ]);

/**
 * The fields of {schema} and those inside of them, by the way to them: `tags`, `tags[].name`, and
 * `*` for a name that isn't known
 */
function listFields(schema: JsonSchema, place = ''): Field[] {
  const { properties = {}, required = [], items } = schema;
  const values = valueSchemaOf(schema);
  const prefix = place && `${place}.`;

  return [
    ...Object.entries(properties).flatMap(([key, property]) => [
      {
        name: `${prefix}${key}`,
        schema: property,
        isRequired: required.includes(key),
      },
      ...listFields(property, `${prefix}${key}`),
    ]),
    ...(items ? listFields(items, `${place}[]`) : []),
    ...(values ? listFields(values, `${prefix}*`) : []),
    ...(choicesOf(schema) ?? []).flatMap((choice) => listFields(choice, place)),
  ];
}

interface FieldTableOptions extends SchemaUse {
  linkTo: LinkTo;
}

/** `''` for a thing without fields */
function fieldTable(
  schema: JsonSchema,
  { linkTo, isRequest }: FieldTableOptions,
): string {
  const rows = listFields(schema).map(({ name, schema: field, isRequired }) => [
    code(name),
    `${typeText(field, linkTo)}${isRequest && isRequired ? ', **required**' : ''}`,
    sentences([
      fieldText(field, { isRequest }),
      isRequest || isRequired ? undefined : NOT_ALWAYS__TEXT,
    ]),
  ]);

  return rows.length > 0 ? table(['Field', 'Type', 'What it is'], rows) : '';
}

export {
  NOT_ALWAYS__TEXT,
  choicesOf,
  fieldTable,
  fieldText,
  schemaNameOf,
  typeText,
  valueSchemaOf,
};
export type { FieldTableOptions, LinkTo };
