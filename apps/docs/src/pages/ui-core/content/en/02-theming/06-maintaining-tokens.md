---
sidebar:
  label: Changing the tokens
---

# Changing the built-in tokens

This page is for **maintainers of the [ui-stack](https://github.com/mainset/ui-stack)
repository**, who change what `@mainset/ui-core` ships by default. Product teams should override tokens instead, see
[Theming with CSS](../02-theming/css-overrides.md), or build the stylesheet with their own breakpoints and
tones, see [Custom builds](../02-theming/custom-builds.md); no fork needed.

## Where each value lives

Paths are in the ui-stack repository.

| What                                              | Source (edit this)                                           | Generated?        |
| ------------------------------------------------- | ------------------------------------------------------------ | ----------------- |
| palette, tones, neutral scheme colors             | `packages/ui-core/src/tokens/color.tokens.mts`               | yes, via codegen  |
| spacing primitives, scales, layout gaps           | `packages/ui-core/src/tokens/spacing.tokens.mts`             | yes               |
| radius, border widths                             | `packages/ui-core/src/tokens/border.tokens.mts`              | yes               |
| breakpoints, containers, z-index                  | `packages/ui-core/src/tokens/layout.tokens.mts`              | yes               |
| how derived tone roles are mixed (hover, subtle…) | `TONE_DERIVATION__TOKENS` in `color.tokens.mts`              | yes               |
| the derivation itself (oklab / oklch)             | `packages/ui-core/src/theme/derive.mts`, `color.mts`         | shipped as JS too |
| fonts, motion, focus ring, opacity                | `packages/ui-core/src/styles/foundation.scss`                | no (Sass)         |
| typeface files (`@font-face`) and fallbacks       | `packages/ui-core/src/styles/fonts.scss`, `styles/fonts/`    | no (Sass)         |
| control sizes and radius                          | `packages/ui-core/src/elements/control/_control.tokens.scss` | no (Sass)         |
| every other component token                       | `packages/ui-core/src/elements/*/_*.tokens.scss`             | no (Sass)         |

TS tokens are the single source of truth: `pnpm codegen` (run by `build` and `dev`) writes
`src/styles/_generated.scss`, and Sass turns it into custom properties and classes. Never edit
`_generated.scss` by hand.

The same command writes the [component token reference](../02-theming/component-tokens.md) from the
`_*.tokens.scss` files: a comment above a token, or after it, becomes its note.

## Workflow

In the ui-stack repository:

```sh
cd packages/ui-core
pnpm codegen            # regenerate _generated.scss and docs/component-tokens.md after a token change
pnpm build              # build + minify + browser-support guard
pnpm codegen:check      # fails if a committed generated file is stale (CI)
```

Commit the regenerated files together with the token change.

## Recipes

### The palette generator

`SCALE__SOURCES` in `color.tokens.mts` generates the hue scales (`ink`, `violet`, `magenta`) and
`NEUTRAL_SCALE__SOURCES` the neutral one (`gray`), in OKLCH, through `generatePalette()`
(`src/theme/palette.mts`):

- **`SCALE_RAMP__TOKENS`**: one lightness per step for every hue, so step N has about the same
  contrast everywhere, and the share of the scale's peak chroma per step (low at the ends).
- **`NEUTRAL_RAMP__TOKENS`**: the neutrals' own lightness and chroma per step, placed where the
  surfaces, borders and text of both schemes need them; its chroma grows toward the dark end,
  where the eye sees less of it. A ramp lists its own steps, for the surfaces it serves. Retune a
  surface here, then check contrast (below).
- **A source** is a `hue` + peak `chroma`, or an `anchor` color pinned exactly at a `step` (its
  hue and chroma carry across the scale): `violet: { anchor: 'rgb(139 20 253)', step: 500 }`.
- **`STATUS__SOURCES`**: red, green and blue are one color each (`generatePaletteStep()`), at step
  500 of the shared ramp, so an error, a success and the brand weigh the same side by side. Amber
  is the exception: it only looks like a warning when it's bright, so it's a literal.
- **Output** is `rgb()` (the 2021 baseline has no `oklch()`); a too-vivid step is reduced to
  the most vivid sRGB color of its lightness and hue.

### Change a brand color

Change the scale's anchor (or hue / chroma). The whole scale and every tone on it, derived roles
included, are recomputed:

```ts
// color.tokens.mts
const SCALE__SOURCES = {
  violet: { anchor: 'rgb(124 58 237)', step: 500 },
  …
};
```

### Check contrast

`src/theme/__tests__/contrast.test.mts` fails when a built-in text or UI color drops below WCAG 2 (4.5 text,
3 borders and focus rings) on any surface it sits on. `pnpm contrast:report` prints every pair
with its WCAG ratio and APCA Lc (advisory, a perceptual second opinion) after a palette change.

### Point a tone at another color

```ts
const TONE__TOKENS = {
  primary: {
    light: { solid: 'teal-700', 'on-solid': 'white' },
    dark: { solid: 'teal-500', 'on-solid': 'gray-900' },
  },
  …
};
```

Add the palette color first (a scale in `SCALE__SOURCES`, or a literal in `PALETTE__TOKENS`). Only `solid` and `on-solid` are
required; `text` and `accent` are optional and default to `solid` (light) or a lighter `solid`
(dark). Check `on-solid` contrast: at least 4.5:1 for small text.

### Add a tone

1. Add the name to `TONE__OPTIONS` and a light + dark definition to `TONE__TOKENS` (the
   `satisfies` check fails until both schemes exist).
2. `pnpm codegen && pnpm build`.

That alone generates `.ms-tone-{tone}`, the `--ms-color-{tone}-*` roles in both schemes, the
`bgColor` / `txtColor` / `brdColor` classes, and the TS types (`ElementColor`, so `srfTheme`,
`bgColor` etc. autocomplete it in React). Every tone adds CSS to the foundation, which every
bundle ships, so report the size change in the PR.

### Add a neutral semantic token

Add a key to both schemes in `SCHEME__TOKENS` (e.g. `'bg-overlay': 'gray-900'`). It becomes
`--ms-color-bg-overlay`, light in full and dark only where it differs.

### Change the derivation

`TONE_DERIVATION__TOKENS` in `color.tokens.mts` sets how far `solid` is mixed toward
black/white/canvas for each role, per scheme. `text` and `accent` aren't set by an amount but by
a WCAG contrast target, each on the surfaces it sits on:

- `text` (4.5:1) on the scheme's `bg-fill` (its lightest quiet fill: stripes, menus) and on
  the tone's own `subtle` fill;
- `accent` (3:1: borders, focus, display text) on the page (`bg-default`) and cards (`bg-raised`).

Each is `solid` with its OKLCH lightness moved just far enough, chroma kept as far as sRGB holds
it. Lightening for dark mode also turns the hue toward yellow (`tintHueShift`, degrees per unit
of lightness): a violet leans to magenta, a blue to azure, so a tint stays as vivid as the brand
instead of turning pastel. The turn is full opposite yellow and fades near it, so a red stays red.
Darkening keeps the hue (a darker yellow would turn muddy green). So the brand color stays itself
wherever it has the contrast: the solid `#8f29ff` is also the accent in both schemes, and the text on a
light page is all but the same (`#8e28fe`). Only the dark text is another color, `#b76fff`.

`subtle` amounts are for a solid of the ramp's lightness. A much lighter or darker one takes more or
less of itself, so a warning, an error and a brand soft fill look equally strong. The derivation runs in `deriveToneRoles()`
(`src/theme/derive.mts`), which both codegen (the shipped CSS) and `createTheme()` (runtime
themes) call, so the two can't drift. Codegen writes the computed values into
`$scheme-token-map` in `_generated.scss`; Sass only prints them.

A derivation change is a visual change for every product: compare `dist/esm/styles/foundation.css`
before and after, and report it in the PR.

## Constraints

- **Browser baseline (2021):** Chrome 88, Firefox 78, Safari 14.1. No `@layer`, `color-mix()`,
  `:has()`, container queries or media range syntax in shipped CSS; the build guard fails
  otherwise. That's why derived colors are precomputed.
- **Two layers per component:** mechanics in `{element}-normalize.scss` (no colors, typography,
  radius, shadows or motion: a test enforces it), the look in `{element}.scss`. Add both to
  `styles/index.scss`, and the normalize layer to `styles/normalize.scss` (a test checks both).
- **Direction-agnostic:** logical properties and flex / grid `start` / `end` only; no
  `left` / `right`, `translateX`, `[dir]` or `:dir()`. Mark a symmetric glyph that needs physical
  sides with `rtl-safe:` on the line above.
- **0 specificity:** token and component rules stay inside `:where()`, so app overrides always win.
- **Keep customization hooks:** don't remove or rename a public `--ms-*` token without calling it
  out as a breaking change and offering a migration path.
- **Per-component color tokens** (e.g. `--ms-button-bg`) are deliberately absent. If one is
  needed, add it with a fallback so `:root`, subtree and element overrides all work:
  `var(--ms-button-radius, var(--ms-control-radius))`.
