import type { Nodes } from 'mdast';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';

import { visit } from '../../syntax-tree.mjs';

/**
 * The tags and pictures in {markdown} for whoever shows it: with tables or without, and also what
 * only looks like the beginning of a tag. What is in code isn't one
 */
function findTags(markdown: string): string[] {
  const found: string[] = [];

  [
    unified().use(remarkParse),
    unified().use(remarkParse).use(remarkGfm),
  ].forEach((parser) => {
    const tree = parser.parse(markdown);
    // NOTE: the text around a bare address has no place with tables. Without them it has
    const sourceOf = ({ position }: Pick<Nodes, 'position'>) =>
      position
        ? markdown.slice(position.start.offset, position.end.offset)
        : '';

    visit(tree, 'html', (node) => found.push(sourceOf(node)));
    visit(tree, 'image', (node) => found.push(sourceOf(node)));
    visit(tree, 'imageReference', (node) => found.push(sourceOf(node)));
    visit(tree, 'text', (node) =>
      found.push(...(sourceOf(node).match(/(?<!\\)<[a-z/!?].*/gi) ?? [])),
    );
  });

  return found;
}

export { findTags };
