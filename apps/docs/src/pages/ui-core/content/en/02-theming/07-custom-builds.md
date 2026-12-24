---
sidebar:
  label: Custom builds
---

# Custom builds (`buildStylesheet`)

ui-core ships one stylesheet, `@mainset/ui-core/styles/index.css`. Most of it can be customized
in the browser, because its values are CSS custom properties: see
[Theming with CSS](../02-theming/css-overrides.md) and [Live theming](../02-theming/live-theming.md). A few things are
compiled into the stylesheet itself, and the browser can't change them. `buildStylesheet()`
compiles the stylesheet again, from the same Sass, with your values:

- **breakpoint widths**: media queries can't read custom properties;
- **new tones**: each tone is a set of generated classes (`ms-tone-brand`, `ms-text--color-brand`…);
- **brand colors without JS**: the derived roles (hover, subtle, text…) are computed in advance,
  so a recolored tone needs no runtime `createTheme()` and has no first-paint flash.

## What can change where

| You want to change…                                           | Where                     | How                                                                            |
| ------------------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------ |
| colors of the built-in tones, neutrals, radius, fonts, motion | runtime (browser, server) | CSS `--ms-*` overrides, or `createTheme()` / `applyTheme()`                    |
| light / dark / system                                         | runtime                   | `data-theme` on any element                                                    |
| colors of one section or component                            | runtime                   | a tone class (`ms-tone-*`) or a scoped `--ms-*` override                       |
| breakpoint widths                                             | build time                | `buildStylesheet({ breakpoints })`                                             |
| a new tone (name)                                             | build time                | `buildStylesheet({ tones })`                                                   |
| built-in tone colors, baked in                                | build time                | `buildStylesheet({ tones })`                                                   |
| breakpoint names, prop options, elements, the spacing scale   | ui-core itself            | [Changing the built-in tokens](../02-theming/maintaining-tokens.md), a release |

## Setup

`buildStylesheet()` runs in Node, at build time. It needs Sass, Lightning CSS and browserslist,
which ui-core lists as optional peer dependencies (browser code never loads them):

```sh
pnpm add -D sass-embedded lightningcss browserslist   # or `sass` instead of `sass-embedded`
```

Write the stylesheet from a script, run before the app's build (e.g. in `prebuild`):

```js
// scripts/build-ui-core-css.mjs
import { buildStylesheet } from '@mainset/ui-core/build';
import { writeFile } from 'node:fs/promises';

await writeFile(
  'src/styles/ui-core.css',
  await buildStylesheet({
    breakpoints: { md: '50rem', xl: '80rem' },
    tones: {
      brand: '#0f766e', // a new tone
      primary: { light: '#6d28d9', dark: '#a78bfa' }, // a built-in tone, recolored
    },
  }),
);
```

Then load it where you would load `index.css`, once per page, with the typefaces beside it (the
output has none, because their files only resolve next to ui-core's own):

```css
/* src/styles/global.css: where `@mainset/ui-core/styles/index.css` would be */
@import '@mainset/ui-core/styles/reset.css'; /* optional, first */
@import '@mainset/ui-core/styles/fonts.css'; /* the typefaces */
@import './ui-core.css'; /* the custom build */
```

Commit the output, or generate it in CI: it changes only when your options or ui-core change.
A ui-core upgrade needs a rebuild, the same as any other generated file.

## Options

| Option         | Default            | Meaning                                                                                                                                                                                                                  |
| -------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `breakpoints`  | ui-core's          | new `min-width`s for `sm`, `md`, `lg`, `xl`, in `rem`, `em` or `px`. The names stay (they are the responsive props' keys), `base` stays 0, each is wider than the one before.                                            |
| `tones`        | none               | `{ name: color }`. A built-in name recolors that tone; any other name adds a tone. The color is `createTheme()`'s format: one color, `{ solid, onSolid?, text?, accent? }`, or `{ light, dark }` with one of those each. |
| `bundle`       | `'index'`          | `'index'`: foundation and every element with the mainset look. `'normalize'`: the headless layers only, like `styles/normalize.css`.                                                                                     |
| `minify`       | `false`            | minify the output. Leave it off when a bundler minifies the app's CSS.                                                                                                                                                   |
| `browserslist` | ui-core's browsers | the browsers to compile for. The default keeps the output to what ui-core supports (no newer CSS than the shipped stylesheet).                                                                                           |

Invalid options throw before anything is compiled: an unknown breakpoint, widths out of order, a
tone name that isn't a valid class name (lowercase letters, digits, single hyphens), or a color
that can't be parsed. With no options, the output is the shipped `index.css` without its
typefaces.

## Using a new tone

A new tone works like a built-in one: `.ms-tone-brand` re-points the inherited `--ms-tone-*`
variables for a subtree, and every color prop gets the option (`ms-background--color-brand`,
`ms-border--color-brand`, `ms-text--color-brand`, `ms-break--color-brand`…). Its roles are
derived exactly like the built-in tones', so `text` and `accent` keep their contrast on the
page background.

```html
<section class="ms-tone-brand">…</section>
```

The TypeScript types only know the built-in tones, because the custom build happens after
ui-core is compiled. In React and recipes, pass a new tone's class with `className`, or cast the
prop value (`srfTheme={'brand' as ElementColor}`).

## In a micro-frontend graph (Module Federation)

The shell loads the stylesheet, once, for every remote: build it in the shell. Remotes import
`index.css` (or the same custom build) only in the entry they run on their own. Since one
stylesheet serves every remote, they all use the ui-core version it was built from: upgrade
ui-core in the whole graph together, and rebuild the stylesheet with it.

## Limits

These hold for the shipped stylesheet and for custom builds alike:

- **Breakpoints are fixed once the stylesheet is built.** A custom build moves them for the
  whole app; nothing moves them in the browser.
- **A new tone can't be recolored at runtime by `createTheme()`**, which only knows the built-in
  tones. Override its `--ms-color-{tone}-*` variables in CSS instead (all 7 roles), or rebuild.
- **Derived colors are computed in advance.** The supported browsers have no `color-mix()`, so
  overriding one role by hand (e.g. `--ms-color-primary-solid`) leaves its hover and subtle roles
  as they were. Recolor through `createTheme()` or `buildStylesheet()`, which derive them all.
- **A tone override applies only where the tone is resolved**: on `:root`, a `[data-theme]`
  element, or an element with the `.ms-tone-*` class itself
  ([where an override applies](../02-theming/css-overrides.md#where-an-override-applies)).
- **Utility classes have normal specificity (0,1,0).** An app class setting the same property
  wins only when it loads after ui-core: load the stylesheet first. Every other ui-core rule has
  no specificity (`:where()`), so any app CSS beats it in any order.
- **No newer CSS than the supported browsers** (Chrome / Edge 88, Firefox 78, Safari 14.1): no
  cascade layers (`@layer`), container queries, `:has()` or `color-mix()`, in ui-core and in a
  custom build. Layout responds to the viewport only.
- **One theme per document.** `applyTheme()` writes one `<style>` element; in a micro-frontend
  graph it themes the shell and every remote, so only the shell should call it.
- **Inline styles need a Content Security Policy that allows them.** `applyTheme()` writes a
  `<style>` element (allowed by a nonce passed to it), and the responsive props with many options
  set inline variables, which a server-rendered page sends as `style` attributes (allowed only
  by `style-src 'unsafe-inline'`).
- **The whole stylesheet loads, used or not**: about 260 KiB minified, 32 KiB with gzip, 25 KiB with
  Brotli. A custom build with fewer elements isn't possible yet.
