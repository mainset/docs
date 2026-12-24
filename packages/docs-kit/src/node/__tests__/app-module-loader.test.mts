import { afterEach, describe, expect, it } from '@mainset/cli/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import docsAppModuleLoader from '../app-module-loader.mjs';
import type { DocsAppModule } from '../app-module-loader.mjs';

const projects: string[] = [];

/** A project folder with {files} (relative path → content) */
function createProject(files: Record<string, string>): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-kit-app-module-'));
  projects.push(root);

  Object.entries(files).forEach(([filePath, content]) => {
    fs.mkdirSync(path.dirname(path.join(root, filePath)), { recursive: true });
    fs.writeFileSync(path.join(root, filePath), content);
  });

  return root;
}

/** The module's source, and the files the loader asked webpack to watch for */
function load(module: DocsAppModule, root: string, pagesPath?: string) {
  const missing: string[] = [];
  const source = docsAppModuleLoader.call({
    getOptions: () => ({ module, root, pagesPath }),
    addMissingDependency: (file) => missing.push(file),
  });

  return { source, missing };
}

afterEach(() => {
  projects
    .splice(0)
    .forEach((root) => fs.rmSync(root, { recursive: true, force: true }));
});

describe('docsAppModuleLoader(): public-path', () => {
  it("is webpack's own, or the pages' path when the build has one", () => {
    const root = createProject({});

    expect(load('public-path', root).source).toBe(
      'export default __webpack_public_path__;\n',
    );
    expect(load('public-path', root, '/').source).toBe('export default "/";\n');
  });
});

describe('docsAppModuleLoader(): global-styles', () => {
  it("imports the project's global.css and global.scss, in that order", () => {
    const root = createProject({
      'src/styles/global.scss': ':root {}',
      'src/styles/global.css': ':root {}',
    });

    expect(load('global-styles', root)).toEqual({
      source: [
        `import ${JSON.stringify(path.join(root, 'src/styles/global.css'))};\n`,
        `import ${JSON.stringify(path.join(root, 'src/styles/global.scss'))};\n`,
      ].join(''),
      missing: [],
    });
  });

  it('imports nothing without them, and watches for them to be created', () => {
    const root = createProject({});

    expect(load('global-styles', root)).toEqual({
      source: '',
      missing: [
        path.join(root, 'src/styles/global.css'),
        path.join(root, 'src/styles/global.scss'),
      ],
    });
  });
});
