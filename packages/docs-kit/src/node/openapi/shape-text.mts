import {
  paragraphs,
  plain,
  sentences,
  titled,
  toSentence,
} from './markdown-text.mjs';
import type { SchemaVariant } from './named-schemas.mjs';
import { objectTitle } from './named-schemas.mjs';
import type { JsonSchema } from './openapi.types.mjs';
import type { FieldTableOptions } from './schema-text.mjs';
import { choicesOf, fieldTable, fieldText, typeText } from './schema-text.mjs';

// What a body, an answer or a thing with a name is: in words, and with a table of its fields.

interface Shape {
  /** What it is, where its fields don't say it */
  text: string;
  fields: string;
}

interface ShapeOptions extends FieldTableOptions {
  /** One of several things is said to be an object, as others may be a text or a link */
  isOneOfSeveral?: boolean;
}

/** The things it can be, when one of them has fields to show. Others are said in its type */
const listVariants = (schema: JsonSchema): JsonSchema[] | undefined => {
  const choices = choicesOf(schema);

  return choices?.some(({ properties }) => properties) ? choices : undefined;
};

function shapeOf(schema: JsonSchema, options: ShapeOptions): Shape {
  const { description = '', ...limits } = schema;
  const fields = fieldTable(schema, options);
  const type = typeText(schema, options.linkTo);
  const isPlainObject =
    !options.isOneOfSeveral &&
    schema.properties !== undefined &&
    ['object', 'anything'].includes(type);

  if (!isPlainObject) {
    return { text: sentences([type, fieldText(schema, options)]), fields };
  }

  const limitsText = fieldText(limits, options);

  return {
    // NOTE: a description of several lines stays as it is
    text: description.includes('\n')
      ? paragraphs([description, toSentence(limitsText)])
      : toSentence(sentences([description, limitsText])),
    fields,
  };
}

/** Each of the things it can be, one after the other */
const variantsText = (variants: SchemaVariant[], options: FieldTableOptions) =>
  paragraphs(
    variants.flatMap(({ name, schema }) => {
      const { text, fields } = shapeOf(schema, {
        ...options,
        isOneOfSeveral: name === undefined,
      });
      const title =
        name === undefined ? '' : `**${plain(objectTitle(name))}.**`;

      return [titled(title, toSentence(text)), fields];
    }),
  );

/** All that is to be said of a thing */
function shapeText(schema: JsonSchema, options: FieldTableOptions): string {
  const variants = listVariants(schema);

  if (variants) {
    return paragraphs([
      toSentence(schema.description ?? ''),
      'One of these:',
      variantsText(
        variants.map((variant) => ({ schema: variant })),
        options,
      ),
    ]);
  }

  const { text, fields } = shapeOf(schema, options);

  return paragraphs([toSentence(text), fields]);
}

export { listVariants, shapeOf, shapeText, variantsText };
