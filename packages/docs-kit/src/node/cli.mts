import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { ejectDocsApp } from './eject.mjs';
import { importPackages } from './import-packages.mjs';
import { initDocsApp } from './init.mjs';
import { importOpenApi } from './openapi/import-openapi.mjs';
import { exportStaticSite } from './static-export.mjs';
import { previewStaticSite } from './static-preview.mjs';

const USAGE = `Usage: ms-docs <init [dir] | import <package…> | openapi <file…> | export | preview | eject> [options]

init     creates a docs project in [dir] (default: the current folder): config, home page,
         routes, a first section; never overwrites a file
import   makes a section of the docs each npm package ships (README.md, docs/*.md); run it before
         every build, what it writes is generated
openapi  makes the reference of each API from its OpenAPI 3.1 file, in the section with the file's
         name (another API of a section: <section>.<api>.json); run it before every build too
export   renders every page of an ms-cli SSR build (run \`ms-cli web-app --exec build\` first)
         into static HTML, following the site's links from the entries
preview  serves the export like a static host would (GitHub Pages), to check it locally
eject    copies the app engine (entries, server render, routes, HTML template) into the
         project, to change it; the project's copies are built instead of the kit's

Options:
  --from <dir>         import: the folder that holds the packages' folders, to see docs before they
                       are published (default: the installed packages)
  --locale <locale>    import, openapi: the locale the docs are written in (default: en)
  --branch <name>      import: the branch of the links to the repository (default: main)
  --out <dir>          output folder (default: dist/static)
  --entry <path>       where crawling starts, repeatable (default: /)
  --not-found <path>   rendered into 404.html (default: /404)
  --base <path>        the pages' base path (default: $PAGES_PATH, or the path of $PUBLIC_PATH,
                       / when that is a URL)
  --allow-broken-links report broken links without failing
  --port <number>      preview: the port (default: 4173)
`;

const parseCliArgs = (argv: string[]) =>
  parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      from: { type: 'string' },
      locale: { type: 'string' },
      branch: { type: 'string' },
      out: { type: 'string' },
      entry: { type: 'string', multiple: true },
      'not-found': { type: 'string' },
      base: { type: 'string' },
      'allow-broken-links': { type: 'boolean' },
      port: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });

type CliArgs = ReturnType<typeof parseCliArgs>;

const reportFailure = (error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
};

function initCommand({ positionals }: CliArgs) {
  const root = path.resolve(positionals[1] ?? '.');
  const { created, updated, skipped } = initDocsApp({ root });
  const list = (title: string, files: string[]) =>
    files.length
      ? `\n   ${title}:\n${files.map((file) => `     ${file}`).join('\n')}\n`
      : '';
  const cdStep =
    root === process.cwd()
      ? ''
      : `cd ${path.relative(process.cwd(), root)} && `;

  console.log(
    `\n✅ [ms-docs] a docs project in ${root}\n` +
      list('created', created) +
      list('completed (scripts, dependencies)', updated) +
      list('already there, left as they were', skipped) +
      `\n   Next: ${cdStep}pnpm install && pnpm run dev\n`,
  );
}

function importCommand({ positionals, values }: CliArgs) {
  try {
    const sections = importPackages({
      packageNames: positionals.slice(1),
      ...(values.from !== undefined && { fromDir: values.from }),
      ...(values.locale !== undefined && { locale: values.locale }),
      ...(values.branch !== undefined && { branch: values.branch }),
    });

    sections
      .flatMap(({ warnings }) => warnings)
      .forEach((warning) => console.warn(`⚠️  ${warning}`));
    console.log(
      `\n✅ [ms-docs] imported:\n${sections
        .map(
          (section) =>
            `   ${section.package.name} ${section.package.version}: ${section.files.length} pages in src/pages/${section.sectionId}/content`,
        )
        .join('\n')}\n`,
    );
  } catch (error) {
    reportFailure(error);
  }
}

function openApiCommand({ positionals, values }: CliArgs) {
  try {
    const references = importOpenApi({
      files: positionals.slice(1),
      ...(values.locale !== undefined && { locale: values.locale }),
    });

    console.log(
      `\n✅ [ms-docs] made the reference of:\n${references
        .map(
          ({ sectionId, files }) =>
            `   ${sectionId}: ${files.length} pages in src/pages/${sectionId}/content`,
        )
        .join('\n')}\n`,
    );
  } catch (error) {
    reportFailure(error);
  }
}

function ejectCommand() {
  try {
    const { files } = ejectDocsApp();

    console.log(
      `\n✅ [ms-docs] the engine is in the project now:\n${files.map((file) => `   ${file}`).join('\n')}\n\n` +
        "   config/webpack.config.mjs (docsWebpackConfig) builds these instead of the kit's.\n",
    );
  } catch (error) {
    reportFailure(error);
  }
}

// NOTE: the commands get only the options given: `parseArgs` leaves the others out, and
// they take their defaults
function previewCommand({ values }: CliArgs) {
  previewStaticSite({
    ...(values.out !== undefined && { root: path.resolve(values.out) }),
    ...(values.port !== undefined && { port: Number(values.port) }),
    ...(values.base !== undefined && { basePath: values.base }),
  });
}

async function exportCommand({ values }: CliArgs) {
  process.env.NODE_ENV ??= 'production';

  const startedAt = Date.now();

  try {
    const result = await exportStaticSite({
      ...(values.out !== undefined && { outDir: path.resolve(values.out) }),
      ...(values.entry !== undefined && { entries: values.entry }),
      ...(values['not-found'] !== undefined && {
        notFoundPath: values['not-found'],
      }),
      ...(values.base !== undefined && { basePath: values.base }),
      ...(values['allow-broken-links'] !== undefined && {
        isBrokenLinkAllowed: values['allow-broken-links'],
      }),
    });

    result.brokenLinks.forEach(({ href, linkedFrom }) =>
      console.warn(
        `⚠️  broken link ${href}, linked from ${linkedFrom.join(', ')}`,
      ),
    );
    console.log(
      `\n✅ [ms-docs] exported ${result.pages.length} pages` +
        (result.texts.length ? `, ${result.texts.length} text files` : '') +
        (result.redirects.length
          ? `, ${result.redirects.length} redirects`
          : '') +
        ` in ${((Date.now() - startedAt) / 1000).toFixed(1)}s\n`,
    );
  } catch (error) {
    reportFailure(error);
  }
}

const COMMAND__BY_NAME: Record<
  string,
  (args: CliArgs) => void | Promise<void>
> = {
  init: initCommand,
  import: importCommand,
  openapi: openApiCommand,
  export: exportCommand,
  preview: previewCommand,
  eject: ejectCommand,
};

async function runDocsCli(argv: string[]) {
  const args = parseCliArgs(argv);
  const command = COMMAND__BY_NAME[args.positionals[0] ?? ''];

  if (args.values.help || !command) {
    process.stdout.write(USAGE);
    process.exit(args.values.help ? 0 : 1);
  }

  // NOTE: the same `.env` ms-cli loads for the build, so its paths match (export-paths.mts)
  const envFile = path.join(process.cwd(), '.env');

  if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

  await command(args);
}

export { runDocsCli };
