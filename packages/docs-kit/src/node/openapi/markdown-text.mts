// Markdown made of plain texts, names and values, each written so that it reads the same. That
// none of it is ever a tag is safe-markdown.mts's.

/** On one line, as a table's cell and a heading need it */
const oneLine = (text: string) => text.replace(/[\s\p{Cc}]+/gu, ' ').trim();

/** Plain text that reads the same as Markdown */
const plain = (text: string) =>
  oneLine(text).replace(/[\\`*_[\]<>#|~&]/g, String.raw`\$&`);

/** The backticks that {text} can't end */
const ticksAround = (text: string, atLeast: number) =>
  '`'.repeat(
    Math.max(
      atLeast,
      ...Array.from(text.matchAll(/`+/g), ([run]) => run.length + 1),
    ),
  );

/** A name or a value, as `code`. A text is as it is, anything else is JSON */
function code(value: unknown): string {
  const text =
    typeof value === 'string' && value !== ''
      ? oneLine(value)
      : JSON.stringify(value);
  const ticks = ticksAround(text, 1);
  const space = /^`|`$/.test(text) ? ' ' : '';

  return `${ticks}${space}${text}${space}${ticks}`;
}

function codeBlock(language: string, text: string): string {
  const ticks = ticksAround(text, 3);

  return `${ticks}${language}\n${text}\n${ticks}`;
}

const jsonBlock = (value: unknown) =>
  codeBlock('json', JSON.stringify(value, null, 2));

// NOTE: also in code: a table is split into its cells before anything else is read. A `|` that
// is escaped already stays so
const toCell = (text: string) =>
  oneLine(text).replace(/\\.|\|/gsu, (sign) => (sign === '|' ? '\\|' : sign));

const toTableRow = (cells: string[]) => `| ${cells.map(toCell).join(' | ')} |`;

const table = (headings: string[], rows: string[][]) =>
  [headings, headings.map(() => '---'), ...rows].map(toTableRow).join('\n');

/**
 * The parts that follow each other, without the empty ones. Each begins with its text: spaces
 * before it would make code of it here, and a tag where somebody trims the page
 */
const paragraphs = (parts: (string | false | undefined)[]) =>
  parts
    .map((part) => part && part.trim())
    .filter(Boolean)
    .join('\n\n');

/**
 * {title} with what is said of it: behind it, or below it when that has several lines. Code, a list
 * or a line under some words would be something else with a word before it
 */
const titled = (title: string, text: string) =>
  [title, text].filter(Boolean).join(text.includes('\n') ? '\n\n' : ' ');

/** {text} with the full stop that a description of one line often leaves out */
const toSentence = (text: string) =>
  text === '' || text.includes('\n') || /[.!?:…]$/.test(text)
    ? text
    : `${text}.`;

/** What a cell says: sentences that follow each other, the last one as it is */
const sentences = (parts: (string | undefined)[]) =>
  parts
    .filter((part) => part !== undefined && part !== '')
    .map((part) => oneLine(part!))
    .map((part, index, { length }) =>
      index < length - 1 ? toSentence(part) : part,
    )
    .join(' ');

export {
  code,
  codeBlock,
  jsonBlock,
  oneLine,
  paragraphs,
  plain,
  sentences,
  table,
  titled,
  toSentence,
};
