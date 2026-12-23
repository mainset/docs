import { describe, expect, it } from '@mainset/cli/test';

import { defineDocsSite } from '../define-docs.mjs';
import {
  localeHomePath,
  routerBasename,
  sectionPagePath,
  splitLocalePath,
  switchLocalePath,
} from '../locale-path.mjs';

const SITE = defineDocsSite({
  title: 'Docs',
  defaultLocale: 'en',
  locales: { en: { label: 'English' }, uk: { label: 'Українська' } },
  sections: [],
});
const SECTION = {
  id: 'ui-core',
  path: 'ui-core',
  pagePath: (pageKey: string) => pageKey,
} as Parameters<typeof sectionPagePath>[1];

describe('locale paths', () => {
  it('leaves the default locale unprefixed', () => {
    expect(localeHomePath(SITE, 'en')).toBe('/');
    expect(localeHomePath(SITE, 'uk')).toBe('/uk');
    expect(sectionPagePath(SITE, SECTION, 'en')).toBe('/ui-core');
    expect(sectionPagePath(SITE, SECTION, 'uk', 'layout/box')).toBe(
      '/uk/ui-core/layout/box',
    );
  });

  it('tells the locale of a path', () => {
    expect(splitLocalePath(SITE, '/uk/ui-core')).toEqual({
      locale: 'uk',
      restPath: '/ui-core',
    });
    expect(splitLocalePath(SITE, '/uk')).toEqual({
      locale: 'uk',
      restPath: '/',
    });
    expect(splitLocalePath(SITE, '/ui-core')).toEqual({
      locale: 'en',
      restPath: '/ui-core',
    });
    // NOTE: the default locale has no prefix, so `/en/…` is just a path
    expect(splitLocalePath(SITE, '/en/x').restPath).toBe('/en/x');
  });

  it('switches a path to another locale', () => {
    expect(switchLocalePath(SITE, '/ui-core/layout/box', 'uk')).toBe(
      '/uk/ui-core/layout/box',
    );
    expect(switchLocalePath(SITE, '/uk/ui-core/layout/box', 'en')).toBe(
      '/ui-core/layout/box',
    );
    expect(switchLocalePath(SITE, '/', 'uk')).toBe('/uk');
    expect(switchLocalePath(SITE, '/uk', 'en')).toBe('/');
  });

  it('prefixes every locale and puts the base path after it', () => {
    const site = { ...SITE, prefixDefaultLocale: true, basePath: 'docs' };

    expect(localeHomePath(site, 'en')).toBe('/en/docs');
    expect(sectionPagePath(site, SECTION, 'uk', 'layout/box')).toBe(
      '/uk/docs/ui-core/layout/box',
    );
    expect(splitLocalePath(site, '/en/docs/ui-core')).toEqual({
      locale: 'en',
      restPath: '/ui-core',
    });
    expect(splitLocalePath(site, '/uk/docs')).toEqual({
      locale: 'uk',
      restPath: '/',
    });
    expect(switchLocalePath(site, '/en/docs/ui-core/layout/box', 'uk')).toBe(
      '/uk/docs/ui-core/layout/box',
    );
    expect(switchLocalePath(site, '/uk/docs', 'en')).toBe('/en/docs');
  });

  it('puts the base path after an unprefixed default locale too', () => {
    const site = { ...SITE, basePath: 'docs' };

    expect(localeHomePath(site, 'en')).toBe('/docs');
    expect(splitLocalePath(site, '/uk/docs/x').locale).toBe('uk');
    expect(switchLocalePath(site, '/uk/docs/x', 'en')).toBe('/docs/x');
  });
});

describe('routerBasename', () => {
  it("is the public path's path, or the root when it is a URL", () => {
    expect(routerBasename('/')).toBe('/');
    expect(routerBasename('/repo/')).toBe('/repo');
    expect(routerBasename('https://mainset.github.io/docs/')).toBe('/');
    expect(routerBasename('//cdn.example.com/docs/')).toBe('/');
  });
});
