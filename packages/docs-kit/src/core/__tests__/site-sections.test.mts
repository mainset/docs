import { describe, expect, it } from '@mainset/cli/test';

import { defineDocsSection, defineDocsSite } from '../define-docs.mjs';
import type {
  DocsContentContext,
  DocsSectionOptions,
  DocsSiteOptions,
} from '../docs.types.mjs';
import {
  findSection,
  groupSections,
  repositoryHost,
} from '../site-sections.mjs';

// A section with one page, as `import.meta.webpackContext()` would list it
const emptyContent: DocsContentContext = Object.assign(
  () => ({
    meta: { title: 'Index', description: '', headings: [], frontmatter: {} },
    loadContent: async () => ({ html: '' }),
  }),
  { keys: () => ['./en/index.md'] },
);

const section = (options: Omit<DocsSectionOptions, 'content' | 'label'>) =>
  defineDocsSection({ label: options.id, content: emptyContent, ...options });

const site = (
  options: Partial<DocsSiteOptions>,
  sections = [section({ id: 'a' })],
) =>
  defineDocsSite({
    title: 'Docs',
    defaultLocale: 'en',
    locales: { en: { label: 'English' }, uk: { label: 'Українська' } },
    ...options,
    sections,
  });

const ids = (lists: ReturnType<typeof groupSections>) =>
  lists.map(({ group, sections }) => [group?.id, sections.map(({ id }) => id)]);

describe('groupSections', () => {
  it('lists the ungrouped sections first, then each group in its order, skipping empty ones', () => {
    const docs = site(
      {
        groups: {
          packages: { label: 'Packages' },
          empty: { label: 'Nothing here' },
          services: { label: { en: 'Services', uk: 'Сервіси' } },
        },
      },
      [
        section({ id: 'auth', group: 'services' }),
        section({ id: 'intro' }),
        section({ id: 'ui-core', group: 'packages' }),
        section({ id: 'chat', group: 'services' }),
      ],
    );

    expect(ids(groupSections(docs))).toEqual([
      [undefined, ['intro']],
      ['packages', ['ui-core']],
      ['services', ['auth', 'chat']],
    ]);
  });

  it('is one list without groups', () => {
    expect(ids(groupSections(site({})))).toEqual([[undefined, ['a']]]);
  });

  it('rejects a section in a group that is not one of the groups', () => {
    expect(() =>
      site({ groups: { packages: { label: 'Packages' } } }, [
        section({ id: 'auth', group: 'servces' }),
      ]),
    ).toThrow(/"auth" is in the group "servces".*packages/);
  });
});

describe('sectionNavigation', () => {
  it('is a menu with groups, links without, as set otherwise', () => {
    expect(site({}).sectionNavigation).toBe('links');
    expect(
      site({ groups: { packages: { label: 'Packages' } } }).sectionNavigation,
    ).toBe('menu');
    expect(site({ sectionNavigation: 'menu' }).sectionNavigation).toBe('menu');
    expect(
      site({
        groups: { packages: { label: 'Packages' } },
        sectionNavigation: 'links',
      }).sectionNavigation,
    ).toBe('links');
  });
});

describe('findSection', () => {
  const docs = site({ prefixDefaultLocale: true, basePath: 'docs' }, [
    section({ id: 'ui-core' }),
    section({ id: 'ui', path: 'ui' }),
  ]);

  it('finds the section of a page, in any locale, by whole segments', () => {
    expect(findSection(docs, 'en', '/en/docs/ui-core')?.id).toBe('ui-core');
    expect(findSection(docs, 'uk', '/uk/docs/ui-core/x/y')?.id).toBe('ui-core');
    expect(findSection(docs, 'en', '/en/docs/ui/x')?.id).toBe('ui');
  });

  it('finds none on the home page and outside the sections', () => {
    expect(findSection(docs, 'en', '/en/docs')).toBeUndefined();
    expect(findSection(docs, 'en', '/en/docs/ui-corex')).toBeUndefined();
  });
});

describe('repositoryHost', () => {
  it('knows the common code hosts, and names any other by its host name', () => {
    expect(repositoryHost('https://github.com/org/repo')).toEqual({
      id: 'github',
      name: 'GitHub',
    });
    expect(repositoryHost('https://www.gitlab.com/org/repo').id).toBe('gitlab');
    expect(repositoryHost('https://bitbucket.org/org/repo').id).toBe(
      'bitbucket',
    );
    expect(repositoryHost('https://git.example.com/org/repo')).toEqual({
      id: 'other',
      name: 'git.example.com',
    });
    expect(repositoryHost('not a url').id).toBe('other');
  });
});
