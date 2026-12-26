import type { Definition, Image, Link, Root as MdastRoot } from 'mdast';
import fs from 'node:fs';
import path from 'node:path';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';

import type { DocsPackage } from '../core/docs.types.mjs';
import { replaceUrls } from './markdown-urls.mjs';
import { visit } from './syntax-tree.mjs';

// `ms-docs import <package…>`: the docs an npm package ships (`README.md`, `docs/*.md`) as a
// section of the site, `src/pages/<name>/content/<locale>/`. So they are written once, next to
// the code, and the site shows the ones of the version it has installed. What it writes is
// generated: kept out of Git, written again before every build.
//
// NOTE: the Markdown's HTML reaches the pages as it is: import only packages you trust

const PACKAGE_INFO__FILE_NAME = '_package.json';
const README__FILE_NAME = 'README.md';
const DOCS__FOLDER = 'docs';

interface ImportPackagesOptions {
  /** npm names: `@mainset/cli` */
  packageNames: string[];
  /** The site's folder @default process.cwd() */
  root?: string;
  /**
   * The folder that holds the packages' own folders, by their name without the scope: to see
   * docs before they are published @default the installed packages (`node_modules`)
   */
  fromDir?: string;
  /** The locale the docs are written in @default 'en' */
  locale?: string;
  /** The branch the links to the repository lead to @default 'main' */
  branch?: string;
}

interface ImportedSection {
  sectionId: string;
  package: DocsPackage;
  /** Relative to the section's content folder */
  files: string[];
  warnings: string[];
}

interface PackageSource {
  name: string;
  sectionId: string;
  /** Where its files are */
  packagePath: string;
  version: string;
  description?: string;
  /** `https://github.com/mainset/dev-stack-fe`, when the package names one */
  repositoryUrl?: string;
  /** Its folder in the repository: `packages/cli`, `''` for the root */
  directory: string;
  /** Page file in the package (`docs/web-app.md`) → page file of the section (`web-app.md`) */
  pageByFile: Map<string, string>;
  warnings: string[];
}

/** `@mainset/cli` → `cli` */
const toSectionId = (packageName: string) =>
  packageName.replace(/^@[^/]+\//, '');

function findInstalledPackage(packageName: string, root: string): string {
  let dir = path.resolve(root);

  for (;;) {
    const packagePath = path.join(dir, 'node_modules', packageName);

    if (fs.existsSync(path.join(packagePath, 'package.json')))
      return packagePath;

    const parentDir = path.dirname(dir);

    if (parentDir === dir) {
      throw new Error(
        `[docs-kit] ${packageName} is not installed in ${root}: add it to the site's devDependencies`,
      );
    }

    dir = parentDir;
  }
}

/** `git+https://github.com/org/repo.git`, `git@github.com:org/repo.git`, `github:org/repo` → its URL */
function toRepositoryUrl(repository: string): string | undefined {
  const [, host, repositoryPath] =
    /^(?:git\+)?(?:https?|ssh|git):\/\/(?:[^/@]+@)?([^/:]+)\/(.+?)(?:\.git)?\/?$/.exec(
      repository,
    ) ??
    /^[^/@]+@([^/:]+):(.+?)(?:\.git)?$/.exec(repository) ??
    [];

  if (host && repositoryPath) {
    // NOTE: some packages name their folder in it: `…/repo/tree/main/packages/cli`
    return `https://${host}/${repositoryPath.replace(/\/tree\/.*$/, '')}`;
  }

  const [, shorthand] =
    /^(?:github:)?([\w.-]+\/[\w.-]+)$/.exec(repository) ?? [];

  return shorthand && `https://github.com/${shorthand}`;
}

const parseMarkdown = (source: string) =>
  unified().use(remarkParse).use(remarkGfm).parse(source) as MdastRoot;

const isRelativeUrl = (url: string) =>
  !/^(?:[a-z][a-z\d+.-]*:|[#/?])/i.test(url);

/**
 * The files of {docFiles} a README links to, in its order. Its own list of them comes first: the
 * block (a table, a list) with the most of these links; its other text names some in passing.
 */
function listLinkedFiles(readme: MdastRoot, docFiles: string[]): string[] {
  const filesByBlock = readme.children.map((block) => {
    const files = new Set<string>();

    visit(block, 'link', ({ url }) => {
      const filePath = path.posix.normalize(url.replace(/[#?].*$/, ''));

      if (docFiles.includes(filePath)) files.add(filePath);
    });

    return Array.from(files);
  });

  return Array.from(
    new Set(filesByBlock.toSorted((a, b) => b.length - a.length).flat()),
  );
}

/**
 * The package's pages in reading order: the README is the section's first page, then `docs/` as
 * the README lists it. The files keep their names, without a `01-` prefix: a new page would change
 * those of the pages after it, and break the links that translations and other sections have.
 */
function listPages(packagePath: string, packageName: string) {
  const readmePath = path.join(packagePath, README__FILE_NAME);

  if (!fs.existsSync(readmePath)) {
    throw new Error(`[docs-kit] ${packageName} has no ${README__FILE_NAME}`);
  }

  const docsPath = path.join(packagePath, DOCS__FOLDER);
  const docFiles = fs.existsSync(docsPath)
    ? fs
        .readdirSync(docsPath)
        .filter((fileName) => fileName.endsWith('.md'))
        .sort()
        .map((fileName) => `${DOCS__FOLDER}/${fileName}`)
    : [];
  const linkedFiles = listLinkedFiles(
    parseMarkdown(fs.readFileSync(readmePath, 'utf8')),
    docFiles,
  );
  const unlistedFiles = docFiles.filter(
    (filePath) => !linkedFiles.includes(filePath),
  );

  if (docFiles.includes(`${DOCS__FOLDER}/index.md`)) {
    throw new Error(
      `[docs-kit] ${packageName}: rename docs/index.md, the section's first page is the ${README__FILE_NAME}`,
    );
  }

  return {
    pageByFile: new Map([
      [README__FILE_NAME, 'index.md'],
      ...[...linkedFiles, ...unlistedFiles].map(
        (filePath): [string, string] => [
          filePath,
          path.posix.basename(filePath),
        ],
      ),
    ]),
    warnings: unlistedFiles.map(
      (filePath) => `${packageName}: its README doesn't link to ${filePath}`,
    ),
  };
}

function readPackage(
  packageName: string,
  { root, fromDir }: { root: string; fromDir?: string | undefined },
): PackageSource {
  const sectionId = toSectionId(packageName);
  const packagePath = fromDir
    ? path.resolve(root, fromDir, sectionId)
    : findInstalledPackage(packageName, root);
  const packageJsonPath = path.join(packagePath, 'package.json');

  if (!fs.existsSync(packageJsonPath)) {
    throw new Error(`[docs-kit] there is no package in ${packagePath}`);
  }

  const { name, version, description, repository } = JSON.parse(
    fs.readFileSync(packageJsonPath, 'utf8'),
  );

  if (name !== packageName) {
    throw new Error(
      `[docs-kit] ${packagePath} holds ${name}, not ${packageName}`,
    );
  }

  const repositoryUrl = toRepositoryUrl(
    (typeof repository === 'string' ? repository : repository?.url) ?? '',
  );

  return {
    name,
    sectionId,
    packagePath,
    version,
    ...(description && { description }),
    ...(repositoryUrl && { repositoryUrl }),
    directory: path.posix
      .normalize(`${repository?.directory ?? ''}/`)
      .replace(/^\.?\/|\/$/g, ''),
    ...listPages(packagePath, packageName),
  };
}

/**
 * Where a relative link of {filePath} leads on the site: to the page made of the file it names,
 * in this section or another imported one, else to the file in the repository.
 */
function resolveUrl(
  url: string,
  filePath: string,
  source: PackageSource,
  {
    sources,
    branch,
    locale,
    kind,
  }: {
    sources: PackageSource[];
    branch: string;
    locale: string;
    kind: 'file' | 'image';
  },
): string | null {
  if (!isRelativeUrl(url)) return null;

  const [, urlPath = '', suffix = ''] = /^([^#?]*)(.*)$/.exec(url) ?? [];
  // NOTE: from the repository's root, where the packages are beside each other
  const repositoryPath = path.posix.join(
    source.directory,
    path.posix.dirname(filePath),
    decodeURI(urlPath),
  );
  const linkedSource = sources.find(
    ({ repositoryUrl, directory }) =>
      repositoryUrl === source.repositoryUrl &&
      (directory === '' || repositoryPath.startsWith(`${directory}/`)),
  );
  const linkedPage = linkedSource?.pageByFile.get(
    path.posix.relative(linkedSource.directory, repositoryPath),
  );

  if (linkedSource && linkedPage) {
    return linkedSource === source
      ? `./${linkedPage}${suffix}`
      : `../../../${linkedSource.sectionId}/content/${locale}/${linkedPage}${suffix}`;
  }

  if (!source.repositoryUrl || repositoryPath.startsWith('..')) return null;

  return `${source.repositoryUrl}/${kind === 'image' ? 'raw' : 'blob'}/${branch}/${encodeURI(repositoryPath)}${suffix}`;
}

function toPageSource(
  filePath: string,
  source: PackageSource,
  context: { sources: PackageSource[]; branch: string; locale: string },
): string {
  const markdown = fs.readFileSync(
    path.join(source.packagePath, filePath),
    'utf8',
  );
  const replacements: { node: Link | Definition | Image; url: string }[] = [];
  const collectUrl = (node: Link | Definition | Image) => {
    const url = resolveUrl(node.url, filePath, source, {
      ...context,
      kind: node.type === 'image' ? 'image' : 'file',
    });

    if (url) {
      replacements.push({ node, url });
    } else if (isRelativeUrl(node.url)) {
      source.warnings.push(
        `${source.name}: the link to "${node.url}" in ${filePath} leads nowhere`,
      );
    }
  };

  const tree = parseMarkdown(markdown);

  visit(tree, 'link', collectUrl);
  visit(tree, 'definition', collectUrl);
  visit(tree, 'image', collectUrl);

  const order = Array.from(source.pageByFile.keys()).indexOf(filePath);
  const editUrl =
    source.repositoryUrl &&
    `${source.repositoryUrl}/edit/${context.branch}/${path.posix.join(source.directory, filePath)}`;

  return [
    '---',
    `# Generated by \`ms-docs import\` from ${source.name} ${source.version}: edit it there`,
    'sidebar:',
    `  order: ${order}`,
    ...(editUrl ? [`editUrl: ${editUrl}`] : []),
    '---',
    '',
    replaceUrls(markdown, replacements),
  ].join('\n');
}

/** Writes the section of each package; what an earlier import wrote there is replaced */
function importPackages({
  packageNames,
  root = process.cwd(),
  fromDir,
  locale = 'en',
  branch = 'main',
}: ImportPackagesOptions): ImportedSection[] {
  if (packageNames.length === 0) {
    throw new Error(
      '[docs-kit] which packages? ms-docs import @mainset/cli @mainset/toolkit-js',
    );
  }

  const sources = packageNames.map((packageName) =>
    readPackage(packageName, { root, fromDir }),
  );

  return sources.map((source) => {
    const contentPath = path.join(
      root,
      'src',
      'pages',
      source.sectionId,
      'content',
    );
    const localePath = path.join(contentPath, locale);
    const packageInfoPath = path.join(contentPath, PACKAGE_INFO__FILE_NAME);

    // NOTE: written by the import, so the pages beside it are too
    if (fs.existsSync(localePath) && !fs.existsSync(packageInfoPath)) {
      throw new Error(
        `[docs-kit] ${localePath} holds pages the import didn't write: move them away first`,
      );
    }

    const files = Array.from(source.pageByFile, ([filePath, pageFile]) => ({
      pageFile,
      content: toPageSource(filePath, source, { sources, branch, locale }),
    }));
    const packageInfo: DocsPackage = {
      name: source.name,
      version: source.version,
      ...(source.description && { description: source.description }),
      ...(source.repositoryUrl && {
        repositoryUrl: source.directory
          ? `${source.repositoryUrl}/tree/${branch}/${source.directory}`
          : source.repositoryUrl,
      }),
    };

    fs.mkdirSync(contentPath, { recursive: true });
    fs.writeFileSync(
      packageInfoPath,
      `${JSON.stringify(packageInfo, null, 2)}\n`,
    );
    fs.rmSync(localePath, { recursive: true, force: true });
    fs.mkdirSync(localePath);
    files.forEach(({ pageFile, content }) =>
      fs.writeFileSync(path.join(localePath, pageFile), content),
    );

    return {
      sectionId: source.sectionId,
      package: packageInfo,
      files: files.map(({ pageFile }) => `${locale}/${pageFile}`),
      warnings: source.warnings,
    };
  });
}

export { PACKAGE_INFO__FILE_NAME, importPackages, toRepositoryUrl };
export type { ImportPackagesOptions, ImportedSection };
