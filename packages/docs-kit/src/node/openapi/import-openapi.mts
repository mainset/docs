import fs from 'node:fs';
import path from 'node:path';

import { parsePathSegment } from '../../core/content-path.mjs';
import { GENERATED__MARK, openApiPages } from './openapi-pages.mjs';
import { readOpenApi } from './read-openapi.mjs';

// `ms-docs openapi <file…>`: the reference of an API, made of its OpenAPI file, as a folder of
// the section with the file's name: `openapi/ms-notes.json` is
// `src/pages/ms-notes/content/<locale>/reference/`, and `openapi/ms-notes.archive.json`, another
// API of the same section, `…/archive-reference/`. What it writes is generated: kept out of
// Git, written again before every build. The section's other pages are written by hand.
//
// !SECURITY: the file may be somebody else's. What it says reaches the pages as text, never as
// HTML (safe-markdown.mts).

const PAGES__PATH = path.join('src', 'pages');
const REFERENCE__FOLDER = 'reference';
/** Of a section and of a locale: each is a folder */
const FOLDER_NAME__REGEX = /^[a-z][\w-]*$/i;
/** Of a section's second API. It's in an address, so it's in lower case */
const API_NAME__REGEX = /^[a-z][a-z\d-]*$/;

interface ImportOpenApiOptions {
  /**
   * OpenAPI 3.1 as JSON, each named after its section: `openapi/ms-notes.json`. Another API of the
   * same section has a name of its own: `openapi/ms-notes.archive.json`
   */
  files: string[];
  /** The site's folder @default process.cwd() */
  root?: string;
  /** The locale the files are written in @default 'en' */
  locale?: string;
}

interface ImportedReference {
  sectionId: string;
  /** Relative to the section's content folder */
  files: string[];
}

const nameOf = (file: string) => path.basename(file, path.extname(file));

/** Where the pages of {file} go: its section, and the folder there */
function readTarget(file: string) {
  const [sectionId = '', apiName, ...others] = nameOf(file).split('.');

  if (
    !FOLDER_NAME__REGEX.test(sectionId) ||
    (apiName !== undefined && !API_NAME__REGEX.test(apiName)) ||
    others.length > 0
  ) {
    throw new Error(
      'it has to have the name of a section, and may have the name of an API after a dot',
    );
  }

  return {
    sectionId,
    folder:
      apiName === undefined
        ? REFERENCE__FOLDER
        : `${apiName}-${REFERENCE__FOLDER}`,
  };
}

function readReference(file: string, root: string, files: string[]) {
  try {
    const { sectionId, folder } = readTarget(file);
    const firstFile = files.find((other) => nameOf(other) === nameOf(file));

    if (firstFile !== file) {
      throw new Error(`${firstFile} is for the same section`);
    }

    if (!fs.existsSync(path.join(root, PAGES__PATH, sectionId))) {
      throw new Error(`there is no ${path.join(PAGES__PATH, sectionId)}`);
    }

    const description = readOpenApi(
      fs.readFileSync(path.resolve(root, file), 'utf8'),
    );

    return {
      sectionId,
      folder,
      pages: openApiPages(description, { sectionId, source: file }),
    };
  } catch (error) {
    throw new Error(`[docs-kit] ${file}: ${(error as Error).message}`, {
      cause: error,
    });
  }
}

const listFiles = (dir: string) =>
  fs.existsSync(dir) ? fs.readdirSync(dir) : [];

/** Whether {filePath} is one of ours: the mark is right after the line that begins a page */
const isGenerated = (filePath: string) =>
  fs.statSync(filePath).isFile() &&
  fs.readFileSync(filePath, 'utf8').startsWith(`---\n${GENERATED__MARK}`);

/** Throws when {localePath} has pages at the address of {folder} that somebody wrote */
function checkOwnPages(localePath: string, folder: string) {
  const referencePath = path.join(localePath, folder);
  const ownFile = listFiles(referencePath).find(
    (fileName) => !isGenerated(path.join(referencePath, fileName)),
  );
  const otherFolder = listFiles(localePath).find(
    (name) => name !== folder && parsePathSegment(name).name === folder,
  );

  if (ownFile !== undefined || otherFolder !== undefined) {
    throw new Error(
      `[docs-kit] ${path.join(localePath, otherFolder ?? path.join(folder, ownFile!))} isn’t made of an OpenAPI file, and would be at the same address: move it away first`,
    );
  }
}

/** Writes the reference of each file; what an earlier run wrote there is replaced */
function importOpenApi({
  files,
  root = process.cwd(),
  locale = 'en',
}: ImportOpenApiOptions): ImportedReference[] {
  if (files.length === 0) {
    throw new Error('[docs-kit] which files? ms-docs openapi openapi/*.json');
  }

  // NOTE: what is in the folder of the reference is replaced: it has to be one of the section
  if (!FOLDER_NAME__REGEX.test(locale)) {
    throw new Error(`[docs-kit] “${locale}” isn’t a locale, such as en`);
  }

  const references = files.map((file) => {
    const { sectionId, folder, pages } = readReference(file, root, files);
    const localePath = path.join(
      root,
      PAGES__PATH,
      sectionId,
      'content',
      locale,
    );

    checkOwnPages(localePath, folder);

    return { sectionId, folder, pages, localePath };
  });

  // NOTE: only when every file is right, so that a mistake in one leaves the site as it was
  return references.map(({ sectionId, folder, pages, localePath }) => {
    const referencePath = path.join(localePath, folder);

    fs.rmSync(referencePath, { recursive: true, force: true });
    fs.mkdirSync(referencePath, { recursive: true });
    pages.forEach(({ fileName, content }) =>
      fs.writeFileSync(path.join(referencePath, fileName), content),
    );

    return {
      sectionId,
      files: pages.map(({ fileName }) => `${locale}/${folder}/${fileName}`),
    };
  });
}

export { importOpenApi };
export type { ImportOpenApiOptions, ImportedReference };
