# Theming with CSS (`@mainset/ui-core`)

Everything here is plain CSS, so it works the same in React, Vue, Svelte, server templates or
static HTML. Read the [overview](../02-theming/overview.md) first for the model.

## Setup

ui-core's CSS is one stylesheet, loaded once per page; components and recipes import no CSS.
**With a bundler**, from a stylesheet the app loads first (in a micro-frontend graph, the
shell's), so the order holds even where a formatter sorts JS imports:

```css
@import '@mainset/ui-core/styles/reset.css'; /* optional, first */
@import '@mainset/ui-core/styles/index.css';
@import './app-theme.css'; /* your overrides */
```

**Without a bundler:**

```html
<link rel="stylesheet" href="…/@mainset/ui-core/styles/reset.css" />
<!-- optional, first -->
<link rel="stylesheet" href="…/@mainset/ui-core/styles/index.min.css" />
<link rel="stylesheet" href="/app-theme.css" />
<!-- your overrides -->
```

The load order of your overrides doesn't matter (every built-in rule has 0 specificity), but
putting them last is the clearest.

## 1. Pick a color scheme

```html
<html data-theme="system">
  <!-- light (default) | dark | system -->
  <body>
    <main>…</main>
    <footer data-theme="dark">…</footer>
    <!-- a dark island in any scheme -->
  </body>
</html>
```

`system` is light, and becomes dark under `prefers-color-scheme: dark`. Switching is just
changing the attribute: `document.documentElement.dataset.theme = 'dark'`.

## 2. Apply tones

```html
<div class="ms-tone-error">
  <!-- everything inside reads the error roles -->
  <div class="ms-background ms-border ms-surface ms-surface--variant-soft">
    Upload failed
  </div>
  <button
    class="ms-background ms-border ms-surface ms-surface--variant-solid ms-surface--hover-all
                 ms-control ms-control--size-base ms-button"
  >
    Retry
  </button>
</div>
```

You rarely write these classes by hand. The recipes produce them:

```ts
import { buttonRecipe, surfaceRecipe, toneRecipe } from '@mainset/ui-core';

buttonRecipe({ srfTheme: 'error', srfVariant: 'outlined', ctlSize: 'sm' });
surfaceRecipe({ srfTheme: 'success', srfVariant: 'soft' });
toneRecipe('warning'); // → "ms-tone-warning"
```

## 3. Re-brand: change a tone

A tone has 7 roles (see the [overview](../02-theming/overview.md#2-tones-ms-tone-tone)). Derived roles are
precomputed, so **override every role you want changed**, in each scheme:

```css
/* app-theme.css: primary becomes teal */
:root,
[data-theme='light'],
[data-theme='system'] {
  --ms-color-primary-solid: #0f766e;
  --ms-color-primary-solid-hover: #0a5e57;
  --ms-color-primary-on-solid: #ffffff;
  --ms-color-primary-subtle: #e5edec;
  --ms-color-primary-subtle-hover: #dae6e4;
  --ms-color-primary-accent: #0f766e;
  --ms-color-primary-text: #0f766e;
}

[data-theme='dark'] {
  --ms-color-primary-solid: #0f766e;
  --ms-color-primary-solid-hover: #428a82;
  --ms-color-primary-on-solid: #ffffff;
  --ms-color-primary-subtle: #1b2c2a;
  --ms-color-primary-subtle-hover: #1d3633;
  --ms-color-primary-accent: #12786f;
  --ms-color-primary-text: #4aa194;
}

@media (prefers-color-scheme: dark) {
  [data-theme='system'] {
    /* same values as [data-theme='dark'] */
  }
}

/* the focus ring follows the brand separately */
:root {
  --ms-color-focus-ring: #0f766e;
}
```

These values are what the build itself derives from `#0f766e`. You don't have to compute or
type them: `createTheme({ tones: { primary: '#0f766e' } })` from `@mainset/ui-core/theme` returns
this whole stylesheet, with the focus ring, and with the grays tinted by a trace of the new brand
instead of the built-in violet (`--ms-palette-gray-*`). Run it once in a
[build script](../02-theming/live-theming.md#static-themes-at-build-time), or at
[runtime](../02-theming/live-theming.md).

**Shortcut:** to change only the base hue and accept stale hover/soft shades for a quick
prototype, override the palette step `primary` is built on:
`:root { --ms-palette-violet-475: #0f766e; }`. That changes `solid` in both schemes (and the light focus ring), but not the precomputed roles.

## Scheme-aware overrides

Use this pattern for **any value that should differ between light and dark** (canvas, text,
borders, tones, `--ms-shadow-color`):

```css
:root,
[data-theme='light'],
[data-theme='system'] {
  /* light values */
}
[data-theme='dark'] {
  /* dark values */
}
@media (prefers-color-scheme: dark) {
  [data-theme='system'] {
    /* dark values */
  }
}
```

Keep the three blocks **in this order**, and set the **same keys in each**. All selectors have
equal specificity, so when `data-theme` sits on `<html>` (which is also `:root`), the later block
wins.

Why not just `:root { … }`? A `:root` override also applies in dark mode when `data-theme="dark"`
is on `<html>`. And every nested `[data-theme]` element re-declares its scheme values, so a
`:root`-only override is lost inside nested themes.

Scheme-independent tokens (fonts, radius, spacing, motion, control sizes) can simply go on `:root`:

```css
:root {
  --ms-font-family-text-sans: 'Inter', system-ui, sans-serif;
  --ms-border-radius-sm: 0.5rem;
  --ms-control-radius: var(--ms-border-radius-pill); /* pill buttons / inputs */
  /* controls are as tall as their text + block padding: base 20px + 2 × 10px = 40px */
  --ms-control-padding-block-base: var(--ms-spacing-scale-element-xl);
}
```

## Neutral surfaces and text

```css
:root,
[data-theme='light'],
[data-theme='system'] {
  --ms-color-bg-default: #fffdf8; /* page */
  --ms-color-bg-raised: #ffffff; /* cards, popovers */
  --ms-color-text-base: #1c1917;
}
[data-theme='dark'] {
  --ms-color-bg-default: #0c0a09;
  --ms-color-bg-raised: #1c1917;
  --ms-color-text-base: #f5f5f4;
}
/* + the prefers-color-scheme block */
```

Note: the precomputed `subtle` roles were mixed against the default page background (`gray-50` / `gray-900`).
A slightly different page background is fine. For a very different one, recompute the tones against it:
`createTheme()` mixes them with the `--ms-color-bg-default` you pass in `light` / `dark`.

## A custom theme name

`data-theme` only knows `light | dark | system`. A brand variant on top of a scheme is just a class
or attribute of your own:

```html
<section data-theme="dark" class="theme-halloween">…</section>
```

```css
.theme-halloween {
  --ms-color-primary-solid: #f97316;
  /* …all primary roles, dark values… */
}
```

That works because `.theme-halloween` sits on the same element as `[data-theme]`, which resolves
the tone contract. Without a `data-theme` on that element, also add `ms-tone-primary` to it
(see below).

## Where an override applies

Custom properties resolve on the element that **declares** them. `--ms-tone-*` is declared on
`:root`, on every `[data-theme]` element and on every `.ms-tone-*` element. Its value is fixed
there and children inherit the result.

| You override…                                                              | Effect                                                                                                                                                                                                    |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--ms-palette-*` / `--ms-color-*` on `:root` (scheme pattern above)        | ✅ everywhere; precomputed roles only change if you override them too                                                                                                                                     |
| `--ms-color-{tone}-*` on an element with `data-theme` or `.ms-tone-{tone}` | ✅ that element and its subtree                                                                                                                                                                           |
| `--ms-color-{tone}-*` on any other element                                 | ⚠️ components inside keep the inherited tone; only `bgColor` / `txtColor` / `brdColor` utilities and elements with their own `.ms-tone-{tone}` pick it up. Add `ms-tone-{tone}` to that element to fix it |
| `--ms-tone-*` on a component class, e.g. `.ms-button { … }`                | ⚠️ applies to **every** tone of that component. Scope it: `.ms-button.ms-tone-warning`                                                                                                                    |
| scheme-dependent tokens on `:root` only                                    | ⚠️ leak into dark mode and get lost in nested themes. Use the scheme pattern                                                                                                                              |

### Re-color one component

```css
/* only warning buttons */
.ms-button.ms-tone-warning {
  --ms-tone-solid: #f59e0b;
  --ms-tone-solid-hover: #d97706;
}

/* one specific button, radius */
.checkout-button {
  --ms-control-radius: 0;
}
```

Named per-component color tokens (e.g. `--ms-button-bg`) are deliberately not exposed: tones keep
components consistent. Use a tone, or the selectors above.

## Beside Tailwind CSS

Two stylesheets that don't know each other, e.g. while an app moves from one to the other. Tailwind 4 puts
its CSS in cascade layers, and CSS outside of a layer beats any layer, whatever its specificity. So
loaded as above, ui-core wins every conflict: a `rounded-none` on a button does nothing, and the reset
takes the margins of all of Tailwind's `m*-*` classes. Give ui-core a layer of its own, below the utilities:

```css
@layer theme, base, mainset, components, utilities;
@import 'tailwindcss';
@import '@mainset/ui-core/styles/index.css' layer(mainset);
```

- The first line sets the order, so it has to stay first.
- Leave ui-core's `reset.css` out: Tailwind has a reset of its own.
- CSS of yours outside of a layer still wins over both.
- For one dark mode, let Tailwind read the same attribute:
  `@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *));`
- Layers need Chrome 99, Firefox 97 and Safari 15.4. Tailwind 4 needs newer ones anyway.

Without Tailwind, drop the layer and add the reset, as in the [setup](#setup).

## Sass helpers

ui-core publishes its Sass mixins for app stylesheets that need the same breakpoints:

```scss
@use '@mainset/ui-core/scss/mixins' as ms;

.hero {
  padding: var(--ms-spacing-scale-block-sm);

  @include ms.media-up(md) {
    // ≥ 48rem, same as responsive props
    padding: var(--ms-spacing-scale-section-base);
  }
}
```

Token values themselves are not configurable through Sass variables. Override the custom
properties instead. Changing the shipped defaults is a source change, see
[Changing the built-in tokens](../02-theming/maintaining-tokens.md).
