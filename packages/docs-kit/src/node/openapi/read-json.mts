import { oneLine } from './markdown-text.mjs';

// Reading JSON by somebody else: each part is checked, and what isn't known is refused, with its
// place in the file.

type JsonObject = Record<string, unknown>;

interface ReadContext {
  root: JsonObject;
  /** The names on the way to what is read now */
  place: string[];
  /** The `$ref`s on that way: one that comes twice leads to itself */
  refs: string[];
  /** What was made of each text already: many routes name the same answer */
  readTexts: Map<string, string>;
}

type Read<Result> = (value: unknown, context: ReadContext) => Result;
type Readers = Record<string, Read<unknown>>;
type ResultOf<Needed extends Readers, Optional extends Readers> = {
  [Key in keyof Needed]: ReturnType<Needed[Key]>;
} & { [Key in keyof Optional]?: ReturnType<Optional[Key]> };

interface PartOptions<Needed extends Readers, Optional extends Readers> {
  needed?: Needed;
  optional?: Optional;
  /** What a reader of the pages doesn't miss */
  leftOut?: string[];
}

/** Why a name can't be there */
type CheckKey = (key: string, context: ReadContext) => string | undefined;

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const quoted = (text: string) => `“${oneLine(text)}”`;

const placeText = (place: string[]) => place.map(oneLine).join(' > ');

const createError = ({ place }: Pick<ReadContext, 'place'>, reason: string) =>
  new Error(place.length > 0 ? `${placeText(place)}: ${reason}` : reason);

const inside = (context: ReadContext, key: string): ReadContext => ({
  ...context,
  place: [...context.place, key],
});

/** Reads a value of one kind: a text, a number */
function valueOf<Result>(
  isRight: (value: unknown) => value is Result,
  kind: string,
): Read<Result> {
  return (value, context) => {
    if (!isRight(value)) throw createError(context, `it has to be ${kind}`);

    return value;
  };
}

const readText = valueOf((value) => typeof value === 'string', 'a text');
const readNumber = valueOf((value) => typeof value === 'number', 'a number');
const readFlag = valueOf(
  (value) => typeof value === 'boolean',
  'true or false',
);
const readObject = valueOf(isObject, 'an object');
const readArray = valueOf(
  (value): value is unknown[] => Array.isArray(value),
  'a list',
);

/** What nobody reads further: an example, a default */
const readAnything: Read<unknown> = (value) => value;

const CHOICES__FORMAT = new Intl.ListFormat('en', { type: 'disjunction' });

function oneOf<Choice extends string>(
  choices: readonly Choice[],
): Read<Choice> {
  return (value, context) => {
    const text = readText(value, context);
    const choice = choices.find((known) => known === text);

    if (choice === undefined) {
      throw createError(
        context,
        `${quoted(text)} can’t be shown, only ${CHOICES__FORMAT.format(choices)}`,
      );
    }

    return choice;
  };
}

function listOf<Item>(read: Read<Item>): Read<Item[]> {
  return (value, context) =>
    readArray(value, context).map((item, index) =>
      read(item, inside(context, String(index))),
    );
}

/** Names that somebody chose, each with a thing of the same kind */
function mapOf<Item>(
  read: Read<Item>,
  checkKey?: CheckKey,
): Read<Record<string, Item>> {
  return (value, context) =>
    Object.fromEntries(
      Object.entries(readObject(value, context)).map(([key, child]) => {
        const reason = checkKey?.(key, context);

        if (reason !== undefined) throw createError(context, reason);

        return [key, read(child, inside(context, key))];
      }),
    );
}

/** A thing with names that are known: one that isn't is refused, but for an `x-…` of somebody's */
function partOf<
  Needed extends Readers = Record<never, never>,
  Optional extends Readers = Record<never, never>,
>({
  needed,
  optional,
  leftOut = [],
}: PartOptions<Needed, Optional>): Read<ResultOf<Needed, Optional>> {
  const readers = new Map(Object.entries({ ...needed, ...optional }));

  return (value, context) => {
    const source = readObject(value, context);
    const entries = Object.entries(source).flatMap(([key, child]) => {
      const read = readers.get(key);

      if (read) return [[key, read(child, inside(context, key))]];
      if (leftOut.includes(key) || key.startsWith('x-')) return [];
      throw createError(context, `${quoted(key)} can’t be shown`);
    });
    const missing = Object.keys(needed ?? {}).find(
      (key) => !Object.hasOwn(source, key),
    );

    if (missing !== undefined) {
      throw createError(context, `${quoted(missing)} is missing`);
    }

    // NOTE: each of its names was read by the reader of that name just now
    return Object.fromEntries(entries) as ResultOf<Needed, Optional>;
  };
}

export {
  createError,
  inside,
  isObject,
  listOf,
  mapOf,
  oneOf,
  partOf,
  quoted,
  readAnything,
  readArray,
  readFlag,
  readNumber,
  readObject,
  readText,
};
export type { JsonObject, Read, ReadContext };
