import type { Code, Heading, Root as MdastRoot, Nodes } from 'mdast';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';

import { visit } from '../syntax-tree.mjs';

// Markdown by somebody else, without what could do harm on a page: a tag, a picture, a link that
// isn't to a whole address, a live example. Each of them is shown as the text it was written with.
//
// !SECURITY: what is harmful is decided by the parsers, never by a look at the source: the one the
// site uses, and one without tables, for whoever shows a page's Markdown elsewhere.

// NOTE: as rehype-sanitize's list. `xmpp:` is one that GFM makes of a bare address
const WHOLE_ADDRESS__REGEX = /^(?:https?:\/\/|mailto:|xmpp:)/i;
/** The links the pages are made with: `#note`, `./notes.md#note` */
const PAGE_LINK__REGEX =
  /^(?:\.\/[\p{L}\p{M}\p{N}\p{Pc}-]+\.md)?(?:#[\p{L}\p{M}\p{N}\p{Pc}-]+)?$/u;
const CODE_LANGUAGE__REGEX = /^[\w+#.-]+$/;
// NOTE: an escaped sign is found first, and left as it is
const TAG_LIKE__REGEX = /\\.|<(?=[a-z/!?])/gisu;
// NOTE: a tag as text may uncover another one, which its end or its backtick hid
const CLEANING__MAX_STEPS = 20;

/** What begins a tag, a link and a picture, as a character that begins nothing */
const ENTITY__BY_CHARACTER: Record<string, string> = {
  '<': '&lt;',
  '[': '&#91;',
  '!': '&#33;',
};

interface SourceChange {
  end: number;
  text: string;
}

/** By where they begin: two parsers may find the same */
type SourceChanges = Map<number, SourceChange>;

const parseAsPage = (source: string): MdastRoot =>
  unified().use(remarkParse).use(remarkGfm).parse(source);

const parseWithoutTables = (source: string): MdastRoot =>
  unified().use(remarkParse).parse(source);

// NOTE: what a parser read has a place. Only what a plugin adds may have none
const startOf = (node: Nodes) => node.position!.start.offset!;
const endOf = (node: Nodes) => node.position!.end.offset!;

const isSafeUrl = (url: string) =>
  WHOLE_ADDRESS__REGEX.test(url) || PAGE_LINK__REGEX.test(url);

function applyChanges(source: string, changes: SourceChanges): string {
  return Array.from(changes)
    .toSorted(([a], [b]) => b - a)
    .reduce(
      (text, [start, change]) =>
        text.slice(0, start) + change.text + text.slice(change.end),
      source,
    );
}

const languageOf = ({ lang }: Code) =>
  lang && CODE_LANGUAGE__REGEX.test(lang) ? lang : '';

/** What is to change in {source} so that {tree} has nothing harmful */
function findHarm(source: string, tree: MdastRoot): SourceChanges {
  const changes: SourceChanges = new Map();

  const addEntity = (start: number) =>
    changes.set(start, {
      end: start + 1,
      text: ENTITY__BY_CHARACTER[source[start]!]!,
    });

  /** Each {character} in {node}: those of a tag in a tag, or of a picture in a picture, too */
  const addEntities = (node: Nodes, character: string) => {
    for (
      let start = source.indexOf(character, startOf(node));
      start !== -1 && start < endOf(node);
      start = source.indexOf(character, start + 1)
    ) {
      addEntity(start);
    }
  };

  /** `<img/src=x>` is a text in Markdown, and a tag for a browser */
  const addTagLikes = (node: Nodes) =>
    Array.from(
      source.slice(startOf(node), endOf(node)).matchAll(TAG_LIKE__REGEX),
    )
      .filter(([sign]) => sign === '<')
      .forEach(({ index }) => addEntity(startOf(node) + index));

  const addUnsafeLink = (node: Nodes & { url: string }) => {
    if (!isSafeUrl(node.url)) addEntity(startOf(node));
  };

  /** The first line of some code has its language, and nothing else: no `html preview` */
  const addCodeFence = (node: Code) => {
    if (!node.meta && languageOf(node) === (node.lang ?? '')) return;

    const [fence = ''] = /^(?:`+|~+)/.exec(source.slice(startOf(node))) ?? [];
    const start = startOf(node) + fence.length;
    const [info = ''] = /^[^\r\n]*/.exec(source.slice(start)) ?? [];

    changes.set(start, { end: start + info.length, text: languageOf(node) });
  };

  visit(tree, 'html', (node) => addEntities(node, '<'));
  visit(tree, 'text', addTagLikes);
  visit(tree, 'image', (node) => addEntities(node, '!'));
  visit(tree, 'imageReference', (node) => addEntities(node, '!'));
  visit(tree, 'link', addUnsafeLink);
  visit(tree, 'definition', addUnsafeLink);
  visit(tree, 'code', addCodeFence);

  return changes;
}

/** Each heading of {source} as a line in bold */
function findHeadings(source: string): SourceChanges {
  const changes: SourceChanges = new Map();
  const toBold = (node: Heading) => {
    const [first] = node.children;
    const isTextNext = /^\r?\n.*\S/.test(source.slice(endOf(node)));

    return first
      ? `**${source.slice(startOf(first), endOf(node.children.at(-1)!))}**${isTextNext ? '\n' : ''}`
      : '';
  };

  visit(parseAsPage(source), 'heading', (node) => {
    changes.set(startOf(node), { end: endOf(node), text: toBold(node) });
  });

  return changes;
}

/** {source} changed until {findChanges} finds nothing in it */
function changeUntilRight(
  source: string,
  findChanges: (source: string) => SourceChanges,
): string {
  let text = source;

  for (let step = 0; step < CLEANING__MAX_STEPS; step += 1) {
    const changes = findChanges(text);

    if (changes.size === 0) return text;
    text = applyChanges(text, changes);
  }

  throw new Error(
    `its links, pictures or tags are too deep in each other: “${source.slice(0, 40)}…”`,
  );
}

const findHarmForAll = (source: string): SourceChanges =>
  new Map([
    ...findHarm(source, parseWithoutTables(source)),
    ...findHarm(source, parseAsPage(source)),
  ]);

/** {source} with the end of its last code, without which all that follows would be code too */
function closeCode(source: string): string {
  const lastOf = (text: string) => parseAsPage(text).children.at(-1);
  const last = lastOf(source);

  if (last?.type !== 'code' || lastOf(`${source}\n\nend`)?.type !== 'code') {
    return source;
  }

  const [fence] = /^(?:`+|~+)/.exec(source.slice(startOf(last))) ?? [];

  return `${source}\n${fence}`;
}

/** A whole page, whoever wrote the texts in it */
const toSafePage = (source: string): string =>
  changeUntilRight(source, findHarmForAll);

/** A text that is a part of a page, and changes nothing of what is around it */
const toSafeText = (source: string): string =>
  closeCode(
    changeUntilRight(source.trim(), (text) => {
      const harm = findHarmForAll(text);

      return harm.size > 0 ? harm : findHeadings(text);
    }).trim(),
  );

export { toSafePage, toSafeText };
