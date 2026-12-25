import { describe, expect, it } from '@mainset/cli/test';

import { assetsFolder, pagesBasePath } from '../export-paths.mjs';

describe('pagesBasePath', () => {
  it('follows PUBLIC_PATH, unless PAGES_PATH says otherwise', () => {
    expect(pagesBasePath({})).toBe('/');
    expect(pagesBasePath({ PUBLIC_PATH: '/repo/' })).toBe('/repo');
    expect(pagesBasePath({ PUBLIC_PATH: 'https://cdn.example.com/x/' })).toBe(
      '/',
    );
    expect(
      pagesBasePath({ PUBLIC_PATH: '/docs-assets/', PAGES_PATH: '/' }),
    ).toBe('/');
    expect(
      pagesBasePath({ PUBLIC_PATH: '/repo/assets/', PAGES_PATH: '/repo/' }),
    ).toBe('/repo');
  });
});

describe('assetsFolder', () => {
  it('is next to the pages without PAGES_PATH, or with a URL', () => {
    expect(assetsFolder({})).toBe('');
    expect(assetsFolder({ PUBLIC_PATH: '/repo/' })).toBe('');
    expect(
      assetsFolder({
        PUBLIC_PATH: 'https://cdn.example.com/x/',
        PAGES_PATH: '/',
      }),
    ).toBe('');
    expect(assetsFolder({ PAGES_PATH: '/' })).toBe('');
  });

  it("is PUBLIC_PATH's folder under the pages' root", () => {
    expect(
      assetsFolder({ PUBLIC_PATH: '/docs-assets/', PAGES_PATH: '/' }),
    ).toBe('docs-assets');
    expect(
      assetsFolder({ PUBLIC_PATH: '/repo/static/a', PAGES_PATH: '/repo' }),
    ).toBe('static/a');
  });

  it('refuses scripts outside the export', () => {
    expect(() =>
      assetsFolder({ PUBLIC_PATH: '/assets/', PAGES_PATH: '/docs/' }),
    ).toThrow(/must be under PAGES_PATH/);
    // `/repository/` isn't under `/repo/`
    expect(() =>
      assetsFolder({ PUBLIC_PATH: '/repository/', PAGES_PATH: '/repo/' }),
    ).toThrow(/must be under PAGES_PATH/);
  });
});
