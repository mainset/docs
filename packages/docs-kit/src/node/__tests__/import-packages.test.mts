import { afterEach, describe, expect, it } from '@mainset/cli/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { compileMarkdown } from '../compile-markdown.mjs';
import { importPackages, toRepositoryUrl } from '../import-packages.mjs';

const roots: string[] = [];

afterEach(() => {
  roots.splice(0).forEach((root) => fs.rmSync(root, { recursive: true }));
});

/** A folder with {files}, by their paths */
function createFolder(files: Record<string, string>) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-kit-import-'));

  roots.push(root);
  Object.entries(files).forEach(([filePath, content]) => {
    const target = path.join(root, filePath);

    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  });

  return {
    root,
    read: (filePath: string) =>
      fs.readFileSync(path.join(root, filePath), 'utf8'),
    list: (dirPath: string) => fs.readdirSync(path.join(root, dirPath)).sort(),
  };
}

const packageJson = (name: string, directory: string) =>
  JSON.stringify({
    name,
    version: '1.2.0',
    description: `What ${name} does.`,
    repository: {
      type: 'git',
      url: 'git+https://github.com/org/repo.git',
      directory,
    },
  });

const CLI_FILES = {
  'node_modules/@org/cli/package.json': packageJson('@org/cli', 'packages/cli'),
  'node_modules/@org/cli/README.md': [
    '# @org/cli',
    '',
    'Start with [the recipes](./docs/recipes.md), or see [kit](../kit/README.md).',
    '',
    '| Page |',
    '| --- |',
    '| [Build](./docs/build.md) |',
    '| [Recipes](./docs/recipes.md) |',
    '',
    '[License](./LICENSE) ![logo](./logo.png) [web](https://x.dev) [top](#orgcli)',
  ].join('\n'),
  'node_modules/@org/cli/docs/build.md':
    '# Build\n\n[Recipes](./recipes.md#ci), [home](../README.md), [kit](../../kit/docs/api.md#x), [guide](../../../docs/guide.md), [`./recipes.md`][r]\n\n[r]: ./recipes.md\n',
  'node_modules/@org/cli/docs/recipes.md': '# Recipes\n\nText.\n',
};
const KIT_FILES = {
  'node_modules/@org/kit/package.json': packageJson('@org/kit', 'packages/kit'),
  'node_modules/@org/kit/README.md': '# @org/kit\n\n[API](./docs/api.md)\n',
  'node_modules/@org/kit/docs/api.md': '# API\n\nText.\n',
};

describe('importPackages', () => {
  it("writes a package's docs as a section, in the order of its README's list", () => {
    const { root, read, list } = createFolder(CLI_FILES);

    expect(importPackages({ root, packageNames: ['@org/cli'] })).toEqual([
      expect.objectContaining({
        sectionId: 'cli',
        files: ['en/index.md', 'en/build.md', 'en/recipes.md'],
        warnings: [],
      }),
    ]);
    expect(list('src/pages/cli/content/en')).toEqual([
      'build.md',
      'index.md',
      'recipes.md',
    ]);
    expect(read('src/pages/cli/content/en/recipes.md')).toContain('order: 2');
    expect(JSON.parse(read('src/pages/cli/content/_package.json'))).toEqual({
      name: '@org/cli',
      version: '1.2.0',
      description: 'What @org/cli does.',
      repositoryUrl: 'https://github.com/org/repo/tree/main/packages/cli',
    });
  });

  it('leads links to the pages of the site, else to the repository', () => {
    const { root, read } = createFolder({ ...CLI_FILES, ...KIT_FILES });

    importPackages({ root, packageNames: ['@org/cli', '@org/kit'] });

    expect(read('src/pages/cli/content/en/index.md')).toContain(
      '[License](https://github.com/org/repo/blob/main/packages/cli/LICENSE) ![logo](https://github.com/org/repo/raw/main/packages/cli/logo.png) [web](https://x.dev) [top](#orgcli)',
    );
    expect(read('src/pages/cli/content/en/build.md')).toContain(
      [
        '[Recipes](./recipes.md#ci)',
        '[home](./index.md)',
        '[kit](../../../kit/content/en/api.md#x)',
        '[guide](https://github.com/org/repo/blob/main/docs/guide.md)',
        '[`./recipes.md`][r]\n\n[r]: ./recipes.md',
      ].join(', '),
    );
  });

  it('leads to the repository for a package the site does not have', () => {
    const { root, read } = createFolder(CLI_FILES);

    importPackages({ root, packageNames: ['@org/cli'], branch: 'next' });

    expect(read('src/pages/cli/content/en/index.md')).toContain(
      '[kit](https://github.com/org/repo/blob/next/packages/kit/README.md)',
    );
  });

  it('writes pages the kit reads: their edit link, and links to other sections', async () => {
    const { root, read } = createFolder({ ...CLI_FILES, ...KIT_FILES });
    const filePath = 'src/pages/cli/content/en/build.md';

    importPackages({ root, packageNames: ['@org/cli', '@org/kit'] });

    const { meta, html, warnings } = await compileMarkdown(read(filePath), {
      filePath: path.join(root, filePath),
    });

    expect(warnings).toEqual([]);
    expect(meta).toMatchObject({
      title: 'Build',
      frontmatter: {
        sidebar: { order: 1 },
        editUrl:
          'https://github.com/org/repo/edit/main/packages/cli/docs/build.md',
      },
    });
    expect(html).toContain('href="msd://kit/api#x"');
  });

  it('replaces what it wrote before, never pages written by hand', () => {
    const { root, read, list } = createFolder({
      ...CLI_FILES,
      ...KIT_FILES,
      'src/pages/cli/content/uk/index.md': '# Огляд',
      'src/pages/kit/content/en/index.md': '# By hand',
    });

    importPackages({ root, packageNames: ['@org/cli'] });
    fs.rmSync(path.join(root, 'node_modules/@org/cli/docs/build.md'));
    importPackages({ root, packageNames: ['@org/cli'] });

    expect(list('src/pages/cli/content/en')).toEqual([
      'index.md',
      'recipes.md',
    ]);
    expect(read('src/pages/cli/content/uk/index.md')).toBe('# Огляд');
    expect(() => importPackages({ root, packageNames: ['@org/kit'] })).toThrow(
      "holds pages the import didn't write",
    );
    expect(read('src/pages/kit/content/en/index.md')).toBe('# By hand');
  });

  it('reads the packages of a folder, before they are published', () => {
    const { root, list } = createFolder({
      'repo/packages/kit/package.json': packageJson('@org/kit', 'packages/kit'),
      'repo/packages/kit/README.md': '# Kit\n\nText.\n',
      'repo/packages/kit/docs/api.md': '# API\n',
    });

    expect(
      importPackages({
        root,
        packageNames: ['@org/kit'],
        fromDir: 'repo/packages',
      })[0]?.warnings,
    ).toEqual(["@org/kit: its README doesn't link to docs/api.md"]);
    expect(list('src/pages/kit/content/en')).toEqual(['api.md', 'index.md']);
  });

  it('says what is wrong', () => {
    const { root } = createFolder({
      'packages/kit/package.json': packageJson('@other/kit', ''),
      'packages/kit/README.md': '# Kit\n',
    });

    expect(() => importPackages({ root, packageNames: [] })).toThrow(
      'which packages?',
    );
    expect(() => importPackages({ root, packageNames: ['@org/gone'] })).toThrow(
      '@org/gone is not installed',
    );
    expect(() =>
      importPackages({
        root,
        packageNames: ['@org/kit'],
        fromDir: 'packages',
      }),
    ).toThrow('holds @other/kit, not @org/kit');

    const { root: indexRoot } = createFolder({
      ...KIT_FILES,
      'node_modules/@org/kit/docs/index.md': '# Index\n',
    });

    expect(() =>
      importPackages({ root: indexRoot, packageNames: ['@org/kit'] }),
    ).toThrow('rename docs/index.md');
  });
});

describe('toRepositoryUrl', () => {
  it.each([
    ['git+https://github.com/org/repo.git', 'https://github.com/org/repo'],
    ['https://github.com/org/repo', 'https://github.com/org/repo'],
    [
      'https://github.com/org/repo/tree/main/packages/kit',
      'https://github.com/org/repo',
    ],
    ['git@gitlab.com:org/repo.git', 'https://gitlab.com/org/repo'],
    ['ssh://git@github.com/org/repo.git', 'https://github.com/org/repo'],
    ['github:org/repo', 'https://github.com/org/repo'],
    ['org/repo', 'https://github.com/org/repo'],
    ['', undefined],
  ])('reads %s', (repository, url) => {
    expect(toRepositoryUrl(repository)).toBe(url);
  });
});
