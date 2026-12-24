# Live theming (runtime)

Re-brand from one color per tone, computed in the browser or on the server: a user picks a color
with `<input type="color">` and the whole UI follows, or each tenant of a multi-tenant app gets
its own brand from the database. No rebuild, no page reload.

```ts
import { createTheme } from '@mainset/ui-core/theme';

createTheme({ tones: { primary: '#0f766e' } }); // → CSS text for light, dark and system
```

In React it's one prop: [`<MainSetProvider theme={…}>`](https://github.com/mainset/ui-stack/blob/main/packages/react/docs/theming.md#4-live-theming).

## How it works

1. Tones are CSS custom properties, so new values apply on the next frame.
2. You give one color per tone. The other roles (hover, subtle, dark-mode accent and text) are
   derived by `deriveToneRoles()`, **the same function the build uses** to generate the shipped
   CSS. A runtime theme can't drift from the built-in one: given the built-in
   `{ light: '#6e00cd', dark: '#8f29ff' }`, `createTheme()` returns exactly the shipped
   `--ms-color-primary-*` values.
3. The result is written in the [scheme-aware pattern](../02-theming/css-overrides.md#scheme-aware-overrides), so
   light, dark, `system` and nested `data-theme` subtrees all update. Its selectors outrank the
   built-in 0-specificity tokens, so it wins in any load order.

`@mainset/ui-core/theme` imports no CSS and has no dependencies: it runs in Node (SSR, build
scripts) and in every supported browser. It adds about 5 KB gzipped to a bundle, color math
included, and nothing if you don't import it.

## `createTheme(options)`

```ts
createTheme({
  tones: {
    primary: '#0f766e', // one color for both schemes
    error: { light: '#be123c', dark: '#f43f5e' }, // one per scheme
    warning: { solid: '#f59e0b', onSolid: '#111827' }, // force the text color on solid
    base: { solid: '#1c1917', text: '#1c1917', accent: '#1c1917' }, // explicit roles skip mixing
  },
  light: {
    '--ms-color-bg-default': '#fffdf8',
    '--ms-border-radius-sm': '0.5rem',
  },
  dark: { '--ms-color-bg-default': '#0c0a09' },
});
```

| Option          | Type                                                                | Notes                                                                |
| --------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `tones.{tone}`  | `color` · `{ solid, onSolid?, text?, accent? }` · `{ light, dark }` | any built-in tone; `null` / `undefined` keeps the built-in one       |
| `light`, `dark` | `{ '--ms-…': value }`                                               | any other token for that scheme; applied after the tones, so it wins |

- **Colors** are `#rgb`, `#rrggbb`, `#rrggbbaa` or `rgb()` / `rgba()` (what `<input type="color">`
  and most color pickers return). Named colors, `hsl()` and `var()` aren't parsed for tones.
- **`onSolid`** defaults to light (`white`) or dark (`gray-900`) text, whichever has more WCAG
  contrast on `solid`: a user's bright yellow gets dark text without you doing anything.
- **Grays:** when `primary` is set, every gray (pages, borders, text) takes a trace of its hue, as the
  built-in ones have of the built-in violet: a teal product has no violet shadows in the dark. A gray
  brand has plain grays. They are the `--ms-palette-gray-*` colors; set them to keep others.
- **Focus ring:** when `primary` is set, `--ms-color-focus-ring` follows it (the solid color in
  light, the lighter text tint in dark), unless you set the focus ring yourself.
- **Page background:** a `--ms-color-bg-default` color in `light` / `dark` is also used as the background the
  `subtle` roles are mixed against, so soft surfaces stay right on a very different page color.
- **Validation:** an unparsable tone color, an unknown tone, a name that isn't `--ms-*`, or a value
  containing `; { } < >` throws a `TypeError`. The output can't break out of its `<style>`
  element, so it's safe to build from user input.
- An empty theme returns `''`.

### Presets

`THEME__PRESETS` holds ready themes: `violet` (the built-in look), `ink` (black on white, white on
black), `blue`, `teal`, `orange` and `rose`. Each is a `createTheme()` argument, checked for contrast
in both schemes, so offer them as they are or start from one:

```ts
import { THEME__PRESETS, createTheme } from '@mainset/ui-core/theme';

createTheme(THEME__PRESETS.teal);
createTheme({
  ...THEME__PRESETS.ink,
  light: { '--ms-control-radius': '0' },
  dark: { '--ms-control-radius': '0' },
});
```

Related exports:

| Export                                                 | Returns                                                                                 |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `createThemeTokens(options)`                           | `{ light, dark }` maps of custom properties, e.g. for tests or your own selectors       |
| `applyTheme(options \| null)`                          | browser: writes the CSS into one `<style id="ms-theme">` in `<head>`; `null` removes it |
| `THEME__PRESETS`                                       | ready themes by name ([Presets](#presets))                                              |
| `saveTheme`, `readSavedTheme`, `savedThemeScript`      | a visitor's own theme, kept in the browser ([below](#a-visitors-own-theme))             |
| `deriveToneRoles(scheme, …)`                           | the 7 roles of one tone for one scheme, from parsed colors (low level)                  |
| `parseColor`, `mixOklab`, `contrastRatio`, `formatHex` | the color math, if you need it                                                          |

New tone **names** can't be added at runtime: tone classes are generated at build time, see
[Changing the built-in tokens](../02-theming/maintaining-tokens.md#add-a-tone).

## React

`@mainset/react` wraps this API: `<MainSetProvider theme={…}>` server-renders the theme and
`useTheme()` changes it. See [Theming in React: live theming](https://github.com/mainset/ui-stack/blob/main/packages/react/docs/theming.md#4-live-theming).

## Plain JS

```html
<input type="color" id="brand" value="#6e00cd" />

<script type="module">
  import { applyTheme } from '@mainset/ui-core/theme';

  document.getElementById('brand').addEventListener('input', (event) => {
    applyTheme({ tones: { primary: event.target.value } });
  });
</script>
```

`applyTheme()` creates `<style id="ms-theme">` once and then only updates its text. If the server
already rendered one with that id, it's reused. Options: `{ id, nonce, document }`.

## A visitor's own theme

Let people pick how the product looks for them, and keep it in their browser:

```ts
import { applyTheme, readSavedTheme, saveTheme } from '@mainset/ui-core/theme';

applyTheme(readSavedTheme()); // when the page starts: `null` is the built-in theme

function pickTheme(theme) {
  applyTheme(theme); // the page changes at once
  saveTheme(theme); // `null` forgets it
}
```

The theme is kept in `localStorage` (under `ms-theme`; every function takes another key) with its
CSS, so an inline script can show it before the first paint, without loading `createTheme()`. Put
`savedThemeScript()` in the `<head>`, after your stylesheets:

```ts
const head = `<script nonce="${nonce}">${savedThemeScript()}</script>`;
```

It writes the same `<style id="ms-theme">` that `applyTheme()` keeps. A saved theme that is no longer
valid is ignored. In React this is one prop:
[`themeStorageKey`](https://github.com/mainset/ui-stack/blob/main/packages/react/docs/theming.md#keeping-a-visitors-choice).

A theme kept per account (it follows the person to another device) belongs in your database: save
the same object, and render its CSS on the server.

## Server rendering and CSP

Outside React, render the CSS into `<head>` yourself:

```ts
const css = createTheme(themeFromDb);
const head = `<style id="ms-theme" nonce="${nonce}">${css}</style>`;
```

A strict CSP (`style-src` without `'unsafe-inline'`) blocks inline `<style>` elements unless they
carry the page's nonce. Pass `themeNonce` to `MainSetProvider`, or `nonce` to `applyTheme()`, and
test updates under your policy.

## Static themes at build time

The same API generates a stylesheet in a build script, instead of hand-writing every role as in
[Re-brand: change a tone](../02-theming/css-overrides.md#3-re-brand-change-a-tone):

```js
// scripts/build-theme.mjs
import { createTheme } from '@mainset/ui-core/theme';
import { writeFileSync } from 'node:fs';

writeFileSync(
  'src/app-theme.css',
  createTheme({ tones: { primary: '#0f766e' } }),
);
```

## What you can change at runtime

| Token family                                         | Runtime-safe? | How                                                                                                                |
| ---------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------ |
| tones (`--ms-color-{tone}-*`)                        | ✅            | `tones` in `createTheme()`; all roles are derived                                                                  |
| neutrals (`--ms-color-bg-*`, `--ms-color-text-*`, …) | ✅            | `light` / `dark` in `createTheme()`                                                                                |
| radius, fonts, control sizes, motion                 | ✅            | `light` / `dark` (set both), or `document.documentElement.style.setProperty()` (scheme-independent)                |
| breakpoints (`--ms-breakpoint-*`)                    | ❌            | media queries are compiled in: move them at build time, with [`buildStylesheet()`](../02-theming/custom-builds.md) |
| a brand-new tone name                                | ❌            | tone classes are generated: add one at build time, with [`buildStylesheet()`](../02-theming/custom-builds.md)      |
