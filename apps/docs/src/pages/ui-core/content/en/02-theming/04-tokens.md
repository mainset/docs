---
sidebar:
  anchors: true
---

# Token reference

Every design token is a CSS custom property on `:root`, prefixed `--ms-`. Values come from
`packages/ui-core/src/tokens/*.mts` in the
[ui-stack repository](https://github.com/mainset/ui-stack/tree/main/packages/ui-core/src/tokens),
which is the source of truth: when this page and the code disagree, the code is right.

**Scheme column:** "per scheme" tokens have different values in light and dark, so override them
with the [scheme-aware pattern](../02-theming/css-overrides.md#scheme-aware-overrides). "global" tokens can be
overridden on `:root` alone.

## Colors

### Palette (Tier 1): global

Literal colors. Elements never read them directly; semantic tokens point at them. `violet-500`
(`#8b14fd`) is the mainset brand violet. The default `primary` is two steps deeper on a light page
(`violet-700`, `#6e00cd`) and a hair lighter in the dark (`violet-475`, `#8f29ff`), to stand out on a card.

The scales are generated in OKLCH from one lightness ramp (so step N contrasts about alike in
every hue) and emitted as `rgb()`; see [Maintaining tokens](../02-theming/maintaining-tokens.md#the-palette-generator).
Steps: `25 50 75 100 200 300 400 450 475 500 600 700 800 900 950`. `gray` has a ramp of its own
(`NEUTRAL_RAMP__TOKENS`: `50 100 150 175 200 300 400 425 450 475 500 600 700 750 800 850 900 950`): its steps are
the surfaces, borders and text of both schemes. It carries only a trace of the brand's hue, so it
reads as gray next to white and next to the violet. Neither end of a page is pure: `50` (`#f7f6fa`) is
the light one, `900` (`#19171f`) the dark one.

| Token                           | Value                                                                              |
| ------------------------------- | ---------------------------------------------------------------------------------- |
| `--ms-palette-white` / `-black` | `rgb(255 255 255)` / `rgb(0 0 0)`                                                  |
| `--ms-palette-gray-{step}`      | neutral with a trace of the brand hue (297.5°): near white (50) → near black (950) |
| `--ms-palette-ink-{step}`       | a calm violet, more tinted than the grays: the `secondary` tone                    |
| `--ms-palette-violet-{step}`    | the brand scale, `#8b14fd` exactly at 500                                          |
| `--ms-palette-magenta-{step}`   | the highlight next to the brand: the `tertiary` tone                               |
| `--ms-palette-red-500`          | `#cb2433`, on the shared ramp, so the status solids weigh the same as the brand    |
| `--ms-palette-red-475`          | `#d12c39`: the same red on a dark card                                             |
| `--ms-palette-green-500`        | `#028747`                                                                          |
| `--ms-palette-blue-500`         | `#146bdc`                                                                          |
| `--ms-palette-amber-400`        | `rgb(247 174 27)`: the one light solid, with dark text on it                       |

### Neutral semantic tokens: per scheme

Backgrounds are four, by elevation (`bgColor="sunken|default|raised"`) and a quiet fill on any of
them (`bgColor="fill"`); the rest are text,
borders and focus. Higher is lighter in both schemes: a white card on a soft gray page, a
lighter card on a dark one. `sunken` is darker than the page in both: the alternating section of a
long page, or a well.

| Token                       | Light                | Dark               | Used for                                                |
| --------------------------- | -------------------- | ------------------ | ------------------------------------------------------- |
| `--ms-color-bg-sunken`      | gray-150             | gray-950           | alternating page sections, wells (segmented tracks)     |
| `--ms-color-bg-default`     | gray-50              | gray-900           | the page / theme root                                   |
| `--ms-color-bg-raised`      | white                | gray-850           | cards, inputs, popovers, dialogs                        |
| `--ms-color-bg-fill`        | gray-175             | gray-800           | a quiet fill: hover, table stripes, inline code         |
| `--ms-color-text-base`      | gray-900             | gray-100           | body text                                               |
| `--ms-color-text-muted`     | gray-600             | gray-400           | secondary text                                          |
| `--ms-color-text-subtle`    | gray-500             | gray-425           | captions, meta (still AA)                               |
| `--ms-color-text-disabled`  | gray-400             | gray-600           |                                                         |
| `--ms-color-text-inverse`   | gray-50              | gray-900           | text on inverted fills                                  |
| `--ms-color-border-subtle`  | gray-200             | gray-750           | hairlines: cards, table rows, separators                |
| `--ms-color-border-default` | gray-300             | gray-700           | a line that has to be noticed: a plain button's edge    |
| `--ms-color-border-strong`  | gray-450             | gray-475           | the edge of a field or a checkbox: 3:1 on every surface |
| `--ms-color-focus-ring`     | violet-500           | violet-450         | `:focus-visible` outline                                |
| `--ms-shadow-color`         | `rgb(15 13 20 / 6%)` | `rgb(0 0 0 / 50%)` | one layer of `--ms-shadow-*`, which stack two or three  |

### Tone roles: per scheme

`--ms-color-{tone}-{role}` for every tone × role:

- **Tones:** `primary` `secondary` `tertiary` `error` `info` `success` `warning` `base` `muted` `inverse`
- **Roles:** `solid` `solid-hover` `on-solid` `subtle` `subtle-hover` `text` (4.5:1) `accent` (3:1: borders, icons, display text)
- `--ms-color-transparent-solid-hover`: hover tint of the `transparent` tone

| Tone      | `solid` (light / dark)  | `on-solid` (light / dark) |
| --------- | ----------------------- | ------------------------- |
| primary   | violet-700 / violet-475 | white                     |
| secondary | ink-700 / ink-300       | white / gray-900          |
| tertiary  | magenta-500 / -475      | white                     |
| error     | red-500 / -475          | white                     |
| info      | blue-500                | white                     |
| success   | green-500               | white                     |
| warning   | amber-400               | gray-900                  |
| base      | gray-900 / gray-100     | white / gray-900          |
| muted     | gray-600 / gray-400     | white / gray-900          |
| inverse   | gray-50 / gray-900      | gray-900 / gray-50        |

`solid` and `on-solid` (and `text` / `accent` for the neutral tones) point at palette variables.
The neutral tones are named after text, so `base` fills with the text color and `inverse` with the
page color: see [the neutral tones](../02-theming/overview.md#the-neutral-tones-are-named-after-text).
The other roles are precomputed hex colors, see [Live theming](../02-theming/live-theming.md#how-it-works).

### Current tone (`--ms-tone-*`): don't set globally

`--ms-tone-solid`, `-solid-hover`, `-on-solid`, `-subtle`, `-subtle-hover`, `-accent`, `-text`.
They point at the active tone (default `primary`). `.ms-tone-{tone}` re-points them. Components
read them, and so can your CSS. Override them only together with a tone class
(`.my-thing.ms-tone-warning { --ms-tone-solid: … }`).

## Typography: global

| Token                                                              | Values                                                                                                                                 |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `--ms-font-family-text-{sans,serif,mono}`                          | Onest / georgia stack / JetBrains Mono, each with a metric-matched fallback ([fonts](../01-getting-started/installation.md#typefaces)) |
| `--ms-font-weight-{regular,medium,semibold,bold}`                  | 400 / 500 / 600 / 700                                                                                                                  |
| `--ms-font-size-text-{size}`                                       | xxs 10px · xs 12 · sm 14 · base 16 · lg 20 · xl 24 · xxl 36                                                                            |
| `--ms-line-height-text-{size}`                                     | paired with each font size                                                                                                             |
| `--ms-letter-spacing-text-{size}`                                  | paired with each font size                                                                                                             |
| `--ms-font-size-display-{sm,base,lg}`                              | fluid: 30→36px · 36→60px · 48→72px (`clamp()`)                                                                                         |
| `--ms-line-height-display-*` / `--ms-letter-spacing-display-*`     | paired with each display size                                                                                                          |
| `--ms-line-height-{tight,relaxed}`                                 | 1.2 / 1.625 (`txtLeading`)                                                                                                             |
| `--ms-text-readable-width`                                         | `33em`, ~70 characters: `Prose` text blocks and `txtIsReadableWidth`                                                                   |
| `--ms-overline-{font-family,font-size,font-weight,letter-spacing}` | mono · xs · medium · 0.16em (`txtVariant="overline"`)                                                                                  |
| `--ms-data-font-family`                                            | mono (`txtVariant="data"`: versions, sizes, scores; tabular, slashed-zero digits)                                                      |
| `--ms-scroll-offset`                                               | 0: room kept above in-page anchor targets (a fixed header's height)                                                                    |

## Spacing: global

| Token                                    | Values                                                                                                        |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `--ms-space-{key}`                       | key × 4px: `0` `0_5` `1` `1_5` `2` `2_5` `3` `4` `5` `6` `7` `8` `10` `12` `14` `16` `18` `20` `24` `28` `32` |
| `--ms-spacing-scale-element-{xs…xl}`     | 2 · 4 · 6 · 8 · 10 px                                                                                         |
| `--ms-spacing-scale-component-{xs…xl}`   | 12 · 16 · 20 · 24 · 28 px                                                                                     |
| `--ms-spacing-scale-block-{xs…xl}`       | 32 · 40 · 48 · 56 · 64 px                                                                                     |
| `--ms-spacing-scale-section-{xs…xl}`     | 72 · 80 · 96 · 112 · 128 px                                                                                   |
| `--ms-space-layout-{row,column}-{xs…xl}` | gaps: 8 · 16 · 24 · 32 · 48 px                                                                                |

Semantic spacing aliases point at `--ms-space-*`, so overriding one primitive moves every alias
that uses it.

## Shape and elevation: global

| Token                            | Values                                                                                                                    |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `--ms-border-radius-{size}`      | xxs 4px · xs 6 · sm 8 · base 12 · lg 16 · xl 20 · xxl 24 · `pill` · `circle` (50%)                                        |
| `--ms-border-width-{size}`       | xs ~0.25px · sm ~0.5px · base 1px · lg 2px · xl 4px                                                                       |
| `--ms-shadow-{xs,sm,base,lg,xl}` | built from `--ms-shadow-color` (per scheme)                                                                               |
| `--ms-z-index-{name}`            | base 0 · dropdown 1000 · sticky 1100 · banner 1200 · overlay 1300 · modal 1400 · popover 1500 · toast 1600 · tooltip 1700 |

## Motion, focus, opacity: global

| Token                                           | Default                                                               |
| ----------------------------------------------- | --------------------------------------------------------------------- |
| `--ms-duration-{fast,base,slow,slower,slowest}` | 120 / 200 / 300 / 500 / 800 ms (0 under `prefers-reduced-motion`)     |
| `--ms-easing-{standard,enter,exit,emphasized}`  | cubic-bezier curves; `emphasized` is a long, soft landing (entrances) |
| `--ms-focus-ring-width` / `-offset`             | 2px / 2px                                                             |
| `--ms-opacity-{disabled,backdrop}`              | 0.5 / 0.4                                                             |

## Layout: global

| Token                      | Values                                                                                                                                                                                             |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--ms-container-{size}`    | xs 320px · sm 576 · base 768 · lg 992 · xl 1200 (max widths)                                                                                                                                       |
| `--ms-breakpoint-{name}`   | sm 36rem · md 48rem · lg 62rem · xl 75rem. **Read-only**: media queries are compiled in, so overriding these changes nothing; move them with [`buildStylesheet()`](../02-theming/custom-builds.md) |
| `--ms-grid-columns-number` | 12                                                                                                                                                                                                 |
| `--ms-container-gutter`    | side padding of `.ms-container`: 16px, 24px from `md`, 32px from `lg`                                                                                                                              |

## Component tokens (Tier 3)

`--ms-{component}-*`: every one with its default is in the
[component token reference](../02-theming/component-tokens.md). What to know before you override them:

- **Controls** (buttons, inputs, textareas, selects) have no fixed heights: a control is as tall as
  its line of text plus `--ms-control-padding-block-{size}` twice: xs 24px · sm 28 · base 36 ·
  lg 44 · xl 52. On touch screens sm grows to 32 and base to 40. `--ms-control-height-{size}` is
  derived: read it, don't set it.
- **Surfaces** take a tone through `ms-tone-*` and a variant; a card, a button or a badge without a
  variant is neutral, and reads its own `-background` and `-border-color`.
- **Tone colors** aren't component tokens: a checked checkbox, a switch, the selected tab, a
  selected table row and an alert read `--ms-tone-*`, so `ms-tone-success` on them, or on a
  wrapper, re-colors them.
- **Fields** use `--ms-color-focus-ring` when focused and `--ms-color-error-accent` when invalid.
- **Headings** `h1`–`h6` with `.ms-heading` take a text size by level (h1 `xl`, h2 `lg`, h3 `base`,
  h4 and h5 `sm`, h6 `xs`) and `--ms-font-weight-semibold`. A `txtSize` class overrides it.
