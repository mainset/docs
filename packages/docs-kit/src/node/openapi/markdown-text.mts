import type { Code, Definition, Link, Root as MdastRoot, Nodes } from 'mdast';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';

import { visit } from '../syntax-tree.mjs';

// Markdown made of the texts of an OpenAPI file, which may be somebody else's. Its descriptions
// are Markdown, its names and summaries are plain text, and none of them is ever HTML.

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
// is escaped already has an odd number of backslashes before it
const toCell = (text: string) =>
  oneLine(text).replace(/(\\*)\|/g, (pipe, backslashes: string) =>
    backslashes.length % 2 ? pipe : `${backslashes}\\|`,
  );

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

// ========== What a page may hold ==========

// NOTE: as rehype-sanitize's list for links. `xmpp:` is one that GFM makes of a bare address
const SAFE_SCHEME__REGEX = /^(?:https?|mailto|xmpp):/i;
const SCHEME__REGEX = /^[a-z][a-z\d+.-]*:/i;
const CODE_LANGUAGE__REGEX = /^[\w+#.-]+$/;

const isUnsafeUrl = (url: string) =>
  SCHEME__REGEX.test(url) && !SAFE_SCHEME__REGEX.test(url);

interface SourceChange {
  start: number;
  end: number;
  text: string;
}

// NOTE: what the parser read has a place. What a plugin adds may have none
const startOf = (node: Nodes) => node.position!.start.offset!;

/** The first line of a code block: nothing but its language, so no `html preview` */
function toPlainCodeFence(source: string, node: Code): SourceChange | null {
  const start = startOf(node);
  const [line = '', fence] = /^(`{3,}|~{3,}).*/.exec(source.slice(start)) ?? [];

  // NOTE: code by its spaces has no first line of its own
  if (fence === undefined) return null;

  const [language = ''] = CODE_LANGUAGE__REGEX.exec(node.lang ?? '') ?? [];
  const text = `${fence}${language}`;

  return text === line ? null : { start, end: start + line.length, text };
}

/** What is to change in {source} so that it holds no HTML, no picture and no link that runs */
function findUnsafeParts(source: string): SourceChange[] {
  const changes: SourceChange[] = [];
  const tree = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .parse(source) as MdastRoot;
  // NOTE: with a `\` before its first character it's text, for whoever reads the Markdown too
  const escape = (node: Nodes) => {
    const start = startOf(node);

    changes.push({ start, end: start, text: '\\' });
  };

  const escapeUnsafeLink = (node: Link | Definition) => {
    if (isUnsafeUrl(node.url)) escape(node);
  };

  visit(tree, 'html', escape);
  visit(tree, 'image', escape);
  visit(tree, 'imageReference', escape);
  visit(tree, 'link', escapeUnsafeLink);
  visit(tree, 'definition', escapeUnsafeLink);
  visit(tree, 'code', (node) => {
    const change = toPlainCodeFence(source, node);

    if (change) changes.push(change);
  });

  return changes;
}

/**
 * {source} with every tag, picture and link that isn't to a page as text. Of the whole page, as
 * it's the place of a text in it that decides what is code and what is a tag.
 * !IMPORTANT: again until nothing is found: with a tag as text, a backtick in it may begin some
 * code, and end the code that held another tag.
 */
function withoutHtml(source: string): string {
  const changes = findUnsafeParts(source);

  return changes.length === 0
    ? source
    : withoutHtml(
        changes
          .toSorted((a, b) => b.start - a.start)
          .reduce(
            (text, change) =>
              text.slice(0, change.start) +
              change.text +
              text.slice(change.end),
            source,
          ),
      );
}

export {
  code,
  codeBlock,
  jsonBlock,
  oneLine,
  paragraphs,
  plain,
  sentences,
  table,
  toSentence,
  withoutHtml,
};
