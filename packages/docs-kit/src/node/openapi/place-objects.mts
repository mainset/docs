import { createSlugger } from '../slugger.mjs';
import { oneLine, plain } from './markdown-text.mjs';
import type { NamedSchemas } from './named-schemas.mjs';
import { namesIn, objectTitle } from './named-schemas.mjs';
import type { JsonSchema } from './openapi.types.mjs';
import type { LinkTo } from './schema-text.mjs';

// Each thing with a name is explained once in a reference: on the first page that leads to it.
// The others link there.

interface PageContent {
  fileName: string;
  /** Its own headings, which come before the things */
  headings: string[];
  /** What it shows, in its order */
  schemas: JsonSchema[];
}

interface PlacedPage {
  /** The ids of its {headings} */
  anchors: string[];
  /** The names of the things it explains */
  objects: string[];
}

const OBJECTS__HEADING = 'Objects';

function placeObjects(pages: PageContent[], namedSchemas: NamedSchemas) {
  const placeByName = new Map<string, { fileName: string; anchor: string }>();
  const collected = new Set<string>();

  /** {name}, and what is needed to understand it, unless a page before has it */
  const collect = (name: string): string[] => {
    if (collected.has(name)) return [];
    collected.add(name);

    const base = namedSchemas.findBase(name);

    return [
      name,
      ...[
        ...(base === undefined ? [] : [base]),
        ...namesIn(namedSchemas.get(name)),
      ].flatMap(collect),
    ];
  };

  const placePage = ({
    fileName,
    headings,
    schemas,
  }: PageContent): PlacedPage => {
    // NOTE: a page's ids depend on the order of its headings: a second `note` is `note-1`
    const toAnchor = createSlugger();
    const anchors = headings.map((heading) => toAnchor(oneLine(heading)));
    const objects = schemas.flatMap(namesIn).flatMap(collect);

    if (objects.length > 0) toAnchor(OBJECTS__HEADING);

    objects.forEach((name) =>
      placeByName.set(name, {
        fileName,
        anchor: toAnchor(oneLine(objectTitle(name))),
      }),
    );

    return { anchors, objects };
  };

  const placedPages = new Map(
    pages.map((page) => [page.fileName, placePage(page)]),
  );

  /** The links to the things, for a text on the page {fromFile} */
  const createLinkTo =
    (fromFile: string): LinkTo =>
    (name) => {
      const { fileName, anchor } = placeByName.get(name)!;
      const file = fileName === fromFile ? '' : `./${fileName}`;

      return `[${plain(objectTitle(name))}](${file}#${anchor})`;
    };

  return {
    createLinkTo,
    placeOf: (fileName: string) => placedPages.get(fileName)!,
  };
}

export { OBJECTS__HEADING, placeObjects };
export type { PageContent };
