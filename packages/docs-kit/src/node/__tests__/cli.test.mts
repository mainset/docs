import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from '@mainset/cli/test';
import { once } from 'node:events';
import fs from 'node:fs';
import type http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';

import { runDocsCli } from '../cli.mjs';
import { createNotesApi } from '../openapi/__tests__/notes-api.mjs';
import * as staticPreview from '../static-preview.mjs';

// What somebody who types `ms-docs …` finds in the folder after it, and reads in the terminal

class ProcessExit extends Error {
  constructor(readonly code: number) {
    super(`exit ${code}`);
  }
}

describe('ms-docs', () => {
  let root: string;
  let output: string[];

  beforeEach(() => {
    root = fs.realpathSync(
      fs.mkdtempSync(path.join(os.tmpdir(), 'docs-kit-cli-')),
    );
    output = [];

    const print = (text: unknown) => output.push(String(text)) > 0;

    vi.spyOn(process, 'cwd').mockReturnValue(root);
    vi.spyOn(process, 'exit').mockImplementation((code) => {
      throw new ProcessExit(Number(code));
    });
    vi.spyOn(process.stdout, 'write').mockImplementation(print);
    vi.spyOn(console, 'log').mockImplementation(print);
    vi.spyOn(console, 'warn').mockImplementation(print);
    vi.spyOn(console, 'error').mockImplementation(print);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    fs.rmSync(root, { recursive: true });
  });

  const write = (filePath: string, content: string) => {
    const target = path.join(root, filePath);

    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  };

  const has = (filePath: string) => fs.existsSync(path.join(root, filePath));

  /** Runs `ms-docs {args}`: how it ended, and what it said */
  async function run(...args: string[]) {
    let code = 0;

    try {
      await runDocsCli(args);
    } catch (error) {
      if (!(error instanceof ProcessExit)) throw error;
      code = error.code;
    }

    return { code, text: output.join('\n') };
  }

  /** A built site with one page, whose HTML is {html} */
  const writeBuild = (html: string) => {
    write('dist/public/server.html', '');
    write(
      'dist/private/ssr-server.config.mjs',
      `export default { renderSSRContentByPath: { '/{*any}': async ({ reqUrl }) =>
        ({ '/': { html: ${JSON.stringify(html)} } })[reqUrl] ?? { html: 'Not found', status: 404 } } };`,
    );
  };

  describe('without a command', () => {
    it('explains itself when it is asked to', async () => {
      const { code, text } = await run('--help');

      expect(code).toBe(0);
      expect(text).toContain('Usage: ms-docs');
      expect(text).toContain('openapi <file…>');
    });

    it.each([[[]], [['opnapi']]])(
      'explains itself and fails: %j',
      async (args) => {
        const { code, text } = await run(...args);

        expect(code).toBe(1);
        expect(text).toContain('Usage: ms-docs');
      },
    );
  });

  describe('openapi', () => {
    beforeEach(() => write('src/pages/ms-notes/index.ts', ''));

    it('makes the reference of each file, and says where it is', async () => {
      write('openapi/ms-notes.json', JSON.stringify(createNotesApi()));

      const { code, text } = await run('openapi', 'openapi/ms-notes.json');

      expect(code).toBe(0);
      expect(text).toMatch(
        /ms-notes: \d+ pages in src\/pages\/ms-notes\/content/,
      );
      expect(has('src/pages/ms-notes/content/en/reference/api.md')).toBe(true);
    });

    it('writes it in the language it was told', async () => {
      write('openapi/ms-notes.json', JSON.stringify(createNotesApi()));

      await run('openapi', 'openapi/ms-notes.json', '--locale', 'uk');

      expect(has('src/pages/ms-notes/content/uk/reference/api.md')).toBe(true);
      expect(has('src/pages/ms-notes/content/en')).toBe(false);
    });

    it('fails on a file that isn’t OpenAPI 3.1, says why, and writes nothing', async () => {
      write('openapi/ms-notes.json', '{ "swagger": "2.0" }');

      const { code, text } = await run('openapi', 'openapi/ms-notes.json');

      expect(code).toBe(1);
      expect(text).toContain('openapi/ms-notes.json');
      expect(text).toContain('3.1');
      expect(has('src/pages/ms-notes/content')).toBe(false);
    });

    it('fails when it is told no file', async () => {
      const { code, text } = await run('openapi');

      expect(code).toBe(1);
      expect(text).toContain('which files?');
    });
  });

  describe('init', () => {
    it('makes a project in a new folder, and says how to start it', async () => {
      const { code, text } = await run('init', 'my-docs');

      expect(code).toBe(0);
      expect(has('my-docs/src/docs.config.tsx')).toBe(true);
      expect(text).toContain('cd my-docs && pnpm install');
    });

    it('makes one in this folder, and leaves the files that are there', async () => {
      write('src/docs.config.tsx', '// mine');

      const { text } = await run('init');

      expect(
        fs.readFileSync(path.join(root, 'src/docs.config.tsx'), 'utf8'),
      ).toBe('// mine');
      expect(text).toMatch(
        /already there, left as they were:\n(.*\n)*.*src\/docs\.config\.tsx/,
      );
      expect(text).toContain('Next: pnpm install');
    });
  });

  describe('import', () => {
    const writePackage = (dir: string) => {
      write(
        `${dir}/package.json`,
        JSON.stringify({
          name: '@org/cli',
          version: '1.2.0',
          description: 'What it does.',
          repository: {
            type: 'git',
            url: 'git+https://github.com/org/repo.git',
            directory: 'packages/cli',
          },
        }),
      );
      write(`${dir}/README.md`, '# @org/cli\n\n[Out](../../LICENSE)\n');
      write(`${dir}/docs/alone.md`, '# Alone\n\nNo page links here.\n');
    };

    it('makes a section of an installed package, and warns of a page nobody links to', async () => {
      writePackage('node_modules/@org/cli');

      const { code, text } = await run('import', '@org/cli');

      expect(code).toBe(0);
      expect(text).toContain('⚠️');
      expect(text).toContain('alone.md');
      expect(text).toMatch(/@org\/cli 1\.2\.0: \d+ pages in src\/pages\/cli/);
      expect(has('src/pages/cli/content/en/index.md')).toBe(true);
    });

    it('reads the packages of a folder, in the language and of the branch it was told', async () => {
      writePackage('packages/cli');

      const { code } = await run(
        ...['import', '@org/cli', '--from', path.join(root, 'packages')],
        ...['--locale', 'uk', '--branch', 'next'],
      );

      expect(code).toBe(0);
      expect(
        fs.readFileSync(
          path.join(root, 'src/pages/cli/content/uk/index.md'),
          'utf8',
        ),
      ).toContain('/blob/next/');
    });

    it('fails on a package that isn’t there, and says which', async () => {
      const { code, text } = await run('import', '@org/gone');

      expect(code).toBe(1);
      expect(text).toContain('@org/gone');
    });
  });

  describe('export', () => {
    it('writes the pages of a build, and says how many', async () => {
      writeBuild('Home');

      const { code, text } = await run('export');

      expect(code).toBe(0);
      expect(has('dist/static/index.html')).toBe(true);
      expect(text).toMatch(/exported 1 pages in \d+\.\ds/);
    });

    it('fails on a broken link, and only warns of it when it was told to', async () => {
      writeBuild('<a href="/gone">Gone</a>');

      const failed = await run('export');

      expect(failed.code).toBe(1);
      expect(failed.text).toContain('/gone (404)');

      const allowed = await run('export', '--allow-broken-links');

      expect(allowed.code).toBe(0);
      expect(allowed.text).toContain(
        '⚠️  broken link /gone (404), linked from /',
      );
    });

    it('takes the folder, the first pages and the base path it was told', async () => {
      write('dist/public/server.html', '');
      write(
        'dist/private/ssr-server.config.mjs',
        `export default { renderSSRContentByPath: { '/{*any}': async ({ reqUrl }) => ({
          '/docs/a': { html: 'A <link rel="alternate" type="text/markdown" href="/docs/a.md" />' },
          '/docs/a.md': { html: '# A', headers: { 'Content-Type': 'text/markdown' } },
          '/docs/old': { html: '', status: 302, headers: { Location: '/docs/a' } },
          '/docs/lost': { html: 'Lost', status: 404 },
        })[reqUrl] ?? { html: 'Not found', status: 404 } } };`,
      );

      const { code, text } = await run(
        ...['export', '--out', 'site', '--base', '/docs/'],
        ...['--entry', '/a', '--entry', '/old'],
        ...['--not-found', '/lost'],
      );

      expect(text).toMatch(/exported \d+ pages, 1 text files/);
      expect(code).toBe(0);
      expect(has('dist/static')).toBe(false);
      expect(
        fs.readFileSync(path.join(root, 'site/404.html'), 'utf8'),
      ).toContain('Lost');
    });

    it('reads the project’s .env, as the build did', async () => {
      // NOTE: put back by unstubAllEnvs; loadEnvFile leaves a variable that is set alone
      vi.stubEnv('PAGES_PATH', undefined);
      write('.env', 'PAGES_PATH=/from-env/\n');
      writeBuild('Home');

      await run('export', '--allow-broken-links');

      expect(process.env.PAGES_PATH).toBe('/from-env/');
    });
  });

  describe('preview', () => {
    it('serves the export at the port and the path it was told', async () => {
      const servers: http.Server[] = [];
      const { previewStaticSite } = staticPreview;

      vi.spyOn(staticPreview, 'previewStaticSite').mockImplementation(
        (options) => {
          const server = previewStaticSite(options);

          servers.push(server);

          return server;
        },
      );
      write('site/box/index.html', 'Box');

      await run('preview', '--out', 'site', '--port', '0', '--base', '/docs/');

      const [server] = servers;

      await once(server!, 'listening');

      const { port } = server!.address() as AddressInfo;
      const response = await fetch(`http://localhost:${port}/docs/box`);

      expect(await response.text()).toBe('Box');
      server!.close();
    });
  });

  describe('eject', () => {
    it('puts the engine into the project, and fails when it is there already', async () => {
      const first = await run('eject');

      expect(first.code).toBe(0);
      expect(has('src/index.ssr.ts')).toBe(true);
      expect(first.text).toContain('src/index.ssr.ts');

      const second = await run('eject');

      expect(second.code).toBe(1);
      expect(second.text).toContain('eject would overwrite');
    });
  });
});
