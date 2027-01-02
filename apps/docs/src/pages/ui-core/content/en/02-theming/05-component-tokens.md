---
sidebar:
  anchors: true
---

# Component token reference

Every component token (Tier 3) with its default. They point at the global tokens in the
[token reference](./tokens.md), so most themes never touch them; override one to change a single
component, on `:root`, on a section or on one element. **Per scheme** tokens point at colors of the
color scheme: override them with the
[scheme-aware pattern](./css-overrides.md#scheme-aware-overrides).

## Alert

Tokens of alerts (and toasts, which are alerts).

| Token                       | Default                                | Scope  | Note |
| --------------------------- | -------------------------------------- | ------ | ---- |
| `--ms-alert-gap`            | `var(--ms-spacing-scale-element-xl)`   | global |      |
| `--ms-alert-padding-block`  | `var(--ms-spacing-scale-component-xs)` | global |      |
| `--ms-alert-padding-inline` | `var(--ms-spacing-scale-component-xs)` | global |      |
| `--ms-alert-radius`         | `var(--ms-border-radius-sm)`           | global |      |
| `--ms-alert-icon-size`      | `1.25em`                               | global |      |

## Animate

Tokens of entrances and exits (`ms-animate`).

| Token                         | Default                       | Scope  | Note |
| ----------------------------- | ----------------------------- | ------ | ---- |
| `--ms-animate-duration`       | `var(--ms-duration-slower)`   | global |      |
| `--ms-animate-easing-enter`   | `var(--ms-easing-emphasized)` | global |      |
| `--ms-animate-easing-exit`    | `var(--ms-easing-exit)`       | global |      |
| `--ms-animate-slide-distance` | `1.5rem`                      | global |      |
| `--ms-animate-zoom-in-scale`  | `0.95`                        | global |      |
| `--ms-animate-zoom-out-scale` | `1.05`                        | global |      |

## Avatar

Tokens of avatars.

| Token                          | Default                      | Scope      | Note                                                            |
| ------------------------------ | ---------------------------- | ---------- | --------------------------------------------------------------- |
| `--ms-avatar-size-xs`          | `1.5rem`                     | global     |                                                                 |
| `--ms-avatar-size-sm`          | `1.75rem`                    | global     | as tall as the controls of the same size                        |
| `--ms-avatar-size-base`        | `2.25rem`                    | global     |                                                                 |
| `--ms-avatar-size-lg`          | `2.75rem`                    | global     |                                                                 |
| `--ms-avatar-size-xl`          | `4rem`                       | global     |                                                                 |
| `--ms-avatar-radius-square`    | `var(--ms-border-radius-sm)` | global     |                                                                 |
| `--ms-avatar-font-scale`       | `0.36`                       | global     | initials, relative to the avatar size                           |
| `--ms-avatar-group-overlap`    | `0.15`                       | global     | the share of an avatar hidden under the previous one in a group |
| `--ms-avatar-group-ring-width` | `var(--ms-border-width-lg)`  | global     |                                                                 |
| `--ms-avatar-background`       | `var(--ms-color-bg-fill)`    | per scheme | initials without a tone of their own                            |
| `--ms-avatar-color`            | `var(--ms-color-text-muted)` | per scheme |                                                                 |
| `--ms-avatar-group-ring-color` | `var(--ms-color-bg-default)` | per scheme |                                                                 |

## Backdrop

Tokens of the backdrop behind dialogs and drawers.

| Token                 | Default                      | Scope  | Note |
| --------------------- | ---------------------------- | ------ | ---- |
| `--ms-backdrop-color` | `var(--ms-palette-gray-950)` | global |      |

## Badge

Tokens of badges.

| Token                            | Default                                | Scope      | Note                                                               |
| -------------------------------- | -------------------------------------- | ---------- | ------------------------------------------------------------------ |
| `--ms-badge-radius`              | `var(--ms-border-radius-xs)`           | global     |                                                                    |
| `--ms-badge-gap`                 | `var(--ms-spacing-scale-element-sm)`   | global     |                                                                    |
| `--ms-badge-padding-block`       | `var(--ms-spacing-scale-element-xs)`   | global     | sm: 16 + 2×2 = 20px · base: 20 + 2×2 = 24px (the border counts in) |
| `--ms-badge-padding-inline-sm`   | `var(--ms-spacing-scale-element-base)` | global     |                                                                    |
| `--ms-badge-padding-inline-base` | `var(--ms-spacing-scale-element-lg)`   | global     |                                                                    |
| `--ms-badge-background`          | `var(--ms-color-bg-fill)`              | per scheme |                                                                    |
| `--ms-badge-color`               | `var(--ms-color-text-muted)`           | per scheme |                                                                    |

## Breadcrumb

Tokens of breadcrumbs.

| Token                             | Default                                | Scope      | Note |
| --------------------------------- | -------------------------------------- | ---------- | ---- |
| `--ms-breadcrumb-gap`             | `var(--ms-spacing-scale-element-base)` | global     |      |
| `--ms-breadcrumb-color`           | `var(--ms-color-text-muted)`           | per scheme |      |
| `--ms-breadcrumb-color-hover`     | `var(--ms-color-text-base)`            | per scheme |      |
| `--ms-breadcrumb-color-current`   | `var(--ms-color-text-base)`            | per scheme |      |
| `--ms-breadcrumb-separator-color` | `var(--ms-color-text-subtle)`          | per scheme |      |

## Button

Tokens of buttons. Size and radius: the `--ms-control-*` ones.

| Token                          | Default                                         | Scope      | Note                                                                                |
| ------------------------------ | ----------------------------------------------- | ---------- | ----------------------------------------------------------------------------------- |
| `--ms-button-font-weight`      | `var(--ms-font-weight-medium)`                  | global     |                                                                                     |
| `--ms-button-icon-size`        | `1.143em`                                       | global     | 16px beside the 14px label of an everyday button, the size most icons are drawn for |
| `--ms-button-press-scale`      | `0.98`                                          | global     | the press: the button gives a little. 1 for a flat press                            |
| `--ms-button-edge-shadow`      | `inset 0 0.0625rem 0 0 rgb(255 255 255 / 16%)`  | global     | a solid button's own light: a soft line along its upper edge                        |
| `--ms-button-pressed-shadow`   | `inset 0 0.0625rem 0.125rem 0 rgb(0 0 0 / 16%)` | global     |                                                                                     |
| `--ms-button-background`       | `var(--ms-color-bg-raised)`                     | per scheme | the plain button: one without a `srfVariant`                                        |
| `--ms-button-background-hover` | `var(--ms-color-bg-fill)`                       | per scheme |                                                                                     |
| `--ms-button-border-color`     | `var(--ms-color-border-default)`                | per scheme |                                                                                     |
| `--ms-button-shadow`           | `var(--ms-shadow-xs)`                           | per scheme |                                                                                     |

## Button group

Tokens of button groups.

| Token                                  | Default                       | Scope      | Note                                                                                                                                                                 |
| -------------------------------------- | ----------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--ms-button-group-radius`             | `var(--ms-control-radius)`    | global     |                                                                                                                                                                      |
| `--ms-button-group-line-width`         | `var(--ms-border-width-base)` | global     |                                                                                                                                                                      |
| `--ms-button-group-line-opacity`       | `0.18`                        | global     | how much of their color the frame and the lines between the buttons take: on a light fill they look like a plain button's hairline, on a solid one like a quiet edge |
| `--ms-button-group-solid-line-opacity` | `0.32`                        | global     | the lines between solid buttons, in the color of their label                                                                                                         |
| `--ms-button-group-line-color`         | `var(--ms-color-text-base)`   | per scheme |                                                                                                                                                                      |

## Calendar

Tokens of calendars.

| Token                                         | Default                              | Scope                 | Note                                                                          |
| --------------------------------------------- | ------------------------------------ | --------------------- | ----------------------------------------------------------------------------- |
| `--ms-calendar-day-size`                      | `2.25rem`                            | global                |                                                                               |
| `--ms-calendar-day-radius`                    | `var(--ms-border-radius-sm)`         | global                |                                                                               |
| `--ms-calendar-week-gap`                      | `var(--ms-spacing-scale-element-xs)` | global                | between two weeks; the days of one stand side by side, so a range is one band |
| `--ms-calendar-arrow-size`                    | `0.75em`                             | global                |                                                                               |
| `--ms-calendar-today-size`                    | `0.25rem`                            | global                |                                                                               |
| `--ms-calendar-day-size`                      | `2.5rem`                             | global, touch screens |                                                                               |
| `--ms-calendar-weekday-color`                 | `var(--ms-color-text-subtle)`        | per scheme            |                                                                               |
| `--ms-calendar-day-color`                     | `var(--ms-color-text-base)`          | per scheme            |                                                                               |
| `--ms-calendar-day-color-outside`             | `var(--ms-color-text-subtle)`        | per scheme            |                                                                               |
| `--ms-calendar-day-background-hover`          | `var(--ms-color-bg-fill)`            | per scheme            |                                                                               |
| `--ms-calendar-day-color-selected`            | `var(--ms-tone-on-solid)`            | per scheme            |                                                                               |
| `--ms-calendar-day-background-selected`       | `var(--ms-tone-solid)`               | per scheme            |                                                                               |
| `--ms-calendar-day-background-selected-hover` | `var(--ms-tone-solid-hover)`         | per scheme            |                                                                               |
| `--ms-calendar-range-background`              | `var(--ms-tone-subtle)`              | per scheme            |                                                                               |
| `--ms-calendar-range-background-hover`        | `var(--ms-tone-subtle-hover)`        | per scheme            |                                                                               |

## Card

Tokens of cards.

| Token                            | Default                                | Scope      | Note |
| -------------------------------- | -------------------------------------- | ---------- | ---- |
| `--ms-card-padding`              | `var(--ms-spacing-scale-component-lg)` | global     |      |
| `--ms-card-radius`               | `var(--ms-border-radius-base)`         | global     |      |
| `--ms-card-border-width`         | `var(--ms-border-width-base)`          | global     |      |
| `--ms-card-footer-padding-block` | `var(--ms-spacing-scale-component-xs)` | global     |      |
| `--ms-card-background`           | `var(--ms-color-bg-raised)`            | per scheme |      |
| `--ms-card-border-color`         | `var(--ms-color-border-subtle)`        | per scheme |      |
| `--ms-card-footer-background`    | `var(--ms-color-bg-default)`           | per scheme |      |

## Choice

Tokens of checkboxes, radios and switches.

| Token                                   | Default                                                             | Scope      | Note                                                                                          |
| --------------------------------------- | ------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------- |
| `--ms-choice-size`                      | `1rem`                                                              | global     |                                                                                               |
| `--ms-switch-width`                     | `2.25rem`                                                           | global     | 36px                                                                                          |
| `--ms-switch-height`                    | `1.25rem`                                                           | global     | 20px                                                                                          |
| `--ms-switch-thumb-offset`              | `0.125rem`                                                          | global     | 2px: a 16px thumb                                                                             |
| `--ms-switch-thumb-size`                | `calc(var(--ms-switch-height) - 2 * var(--ms-switch-thumb-offset))` | global     |                                                                                               |
| `--ms-switch-duration`                  | `var(--ms-duration-base)`                                           | global     | the thumb slides with a soft, springy landing                                                 |
| `--ms-switch-easing`                    | `var(--ms-easing-emphasized)`                                       | global     |                                                                                               |
| `--ms-choice-card-padding-block`        | `0.625rem`                                                          | global     | a radio as a card                                                                             |
| `--ms-choice-card-padding-inline`       | `0.75rem`                                                           | global     |                                                                                               |
| `--ms-choice-card-radio-offset`         | `0.125rem`                                                          | global     | a 16px radio in the middle of a 20px line                                                     |
| `--ms-choice-card-border-radius`        | `var(--ms-border-radius-base)`                                      | global     |                                                                                               |
| `--ms-choice-card-checked-border-width` | `0.125rem`                                                          | global     |                                                                                               |
| `--ms-choice-border-color`              | `var(--ms-color-border-strong)`                                     | per scheme |                                                                                               |
| `--ms-switch-track-color`               | `var(--ms-color-border-strong)`                                     | per scheme |                                                                                               |
| `--ms-switch-thumb-color`               | `var(--ms-tone-on-solid)`                                           | per scheme | light in both states and both schemes (the tone's on-solid), so it reads as one physical knob |
| `--ms-switch-thumb-shadow`              | `var(--ms-shadow-xs)`                                               | per scheme |                                                                                               |
| `--ms-choice-card-border-color`         | `var(--ms-color-border-default)`                                    | per scheme |                                                                                               |
| `--ms-choice-card-background`           | `var(--ms-color-bg-raised)`                                         | per scheme |                                                                                               |
| `--ms-choice-card-background-hover`     | `var(--ms-color-bg-fill)`                                           | per scheme |                                                                                               |

## Code

Tokens of inline code. In `em`, so it fits the text around it.

| Token                      | Default                         | Scope      | Note |
| -------------------------- | ------------------------------- | ---------- | ---- |
| `--ms-code-padding-block`  | `0.125em`                       | global     |      |
| `--ms-code-padding-inline` | `0.375em`                       | global     |      |
| `--ms-code-font-size`      | `0.875em`                       | global     |      |
| `--ms-code-border-width`   | `var(--ms-border-width-base)`   | global     |      |
| `--ms-code-border-radius`  | `var(--ms-border-radius-xxs)`   | global     |      |
| `--ms-code-bg`             | `var(--ms-color-bg-fill)`       | per scheme |      |
| `--ms-code-border-color`   | `var(--ms-color-border-subtle)` | per scheme |      |

## Code block

Tokens of code blocks.

| Token                            | Default                                | Scope      | Note         |
| -------------------------------- | -------------------------------------- | ---------- | ------------ |
| `--ms-code-block-font-size`      | `0.8125rem`                            | global     |              |
| `--ms-code-block-line-height`    | `1.54`                                 | global     | 20px at 13px |
| `--ms-code-block-padding-block`  | `var(--ms-spacing-scale-component-xs)` | global     |              |
| `--ms-code-block-padding-inline` | `var(--ms-spacing-scale-component-sm)` | global     |              |
| `--ms-code-block-tab-size`       | `2`                                    | global     |              |
| `--ms-code-block-border-width`   | `var(--ms-border-width-base)`          | global     |              |
| `--ms-code-block-border-radius`  | `var(--ms-border-radius-sm)`           | global     |              |
| `--ms-code-block-bg`             | `var(--ms-color-bg-sunken)`            | per scheme |              |
| `--ms-code-block-border-color`   | `var(--ms-color-border-subtle)`        | per scheme |              |
| `--ms-code-block-color`          | `var(--ms-color-text-base)`            | per scheme |              |
| `--ms-code-block-title-color`    | `var(--ms-color-text-muted)`           | per scheme |              |

## Combobox

Tokens of comboboxes. The field's look: the `--ms-input-*` and `--ms-control-*` ones, the popup's: `--ms-popover-*` and `--ms-menu-*`.

| Token                           | Default                              | Scope  | Note                                                                           |
| ------------------------------- | ------------------------------------ | ------ | ------------------------------------------------------------------------------ |
| `--ms-combobox-tag-gap`         | `var(--ms-spacing-scale-element-sm)` | global |                                                                                |
| `--ms-combobox-tag-height-sm`   | `1.25rem`                            | global | A row of tags inside the field (`ms-tag`): small ones in the fields up to `sm` |
| `--ms-combobox-tag-height-base` | `1.5rem`                             | global |                                                                                |

## Command palette

Tokens of command palettes. The panel: the `--ms-dialog-*` ones, the rows: `--ms-menu-item-*`.

| Token                                    | Default                              | Scope      | Note                                                                           |
| ---------------------------------------- | ------------------------------------ | ---------- | ------------------------------------------------------------------------------ |
| `--ms-command-palette-width`             | `35rem`                              | global     | 560px                                                                          |
| `--ms-command-palette-max-height`        | `min(28rem, 50vh)`                   | global     | NOTE: half of the screen at most: on a phone the keyboard takes the other half |
| `--ms-command-palette-offset`            | `12vh`                               | global     | How far from the top it is, where the screen is wider than the palette         |
| `--ms-command-palette-search-height`     | `3rem`                               | global     |                                                                                |
| `--ms-command-palette-padding`           | `var(--ms-spacing-scale-element-lg)` | global     | Around the rows. NOTE: with their 8px radius it makes the 16px of the panel    |
| `--ms-command-palette-icon-color`        | `var(--ms-color-text-muted)`         | per scheme |                                                                                |
| `--ms-command-palette-placeholder-color` | `var(--ms-color-text-subtle)`        | per scheme |                                                                                |
| `--ms-command-palette-separator-color`   | `var(--ms-color-border-subtle)`      | per scheme |                                                                                |

## Control

Tokens shared by every interactive control: buttons, inputs, selects and textareas, so all controls of a size line up. No fixed heights: a control is as tall as its text (font size × line height) plus its block padding. The padding counts the border in (`.ms-control` subtracts the border width), so a bordered and a borderless control of one size are equally tall: xs 16 + 2×4 = 24 · sm 20 + 2×4 = 28 · base 20 + 2×8 = 36 · lg 24 + 2×10 = 44 · xl 28 + 2×12 = 52 On a touch screen the two everyday sizes grow for fingers: sm 32, base 40. Resize a control through these, e.g. `--ms-control-padding-block-base: var(--ms-space-1_5)` (32px).

| Token                              | Default                                                         | Scope                 | Note       |
| ---------------------------------- | --------------------------------------------------------------- | --------------------- | ---------- |
| `--ms-control-radius`              | `var(--ms-border-radius-sm)`                                    | global                |            |
| `--ms-control-gap`                 | `var(--ms-spacing-scale-element-base)`                          | global                |            |
| `--ms-control-border-width`        | `var(--ms-border-width-base)`                                   | global                |            |
| `--ms-control-padding-block-xs`    | `var(--ms-spacing-scale-element-sm)`                            | global                | xs: 24px   |
| `--ms-control-padding-inline-xs`   | `var(--ms-spacing-scale-element-lg)`                            | global                |            |
| `--ms-control-font-size-xs`        | `var(--ms-font-size-text-xs)`                                   | global                |            |
| `--ms-control-line-height-xs`      | `var(--ms-line-height-text-xs)`                                 | global                |            |
| `--ms-control-letter-spacing-xs`   | `var(--ms-letter-spacing-text-xs)`                              | global                |            |
| `--ms-control-padding-block-sm`    | `var(--ms-spacing-scale-element-sm)`                            | global                | sm: 28px   |
| `--ms-control-padding-inline-sm`   | `var(--ms-spacing-scale-element-xl)`                            | global                |            |
| `--ms-control-font-size-sm`        | `var(--ms-font-size-text-sm)`                                   | global                |            |
| `--ms-control-line-height-sm`      | `var(--ms-line-height-text-sm)`                                 | global                |            |
| `--ms-control-letter-spacing-sm`   | `var(--ms-letter-spacing-text-sm)`                              | global                |            |
| `--ms-control-padding-block-base`  | `var(--ms-spacing-scale-element-lg)`                            | global                | base: 36px |
| `--ms-control-padding-inline-base` | `var(--ms-spacing-scale-component-xs)`                          | global                |            |
| `--ms-control-font-size-base`      | `var(--ms-font-size-text-sm)`                                   | global                |            |
| `--ms-control-line-height-base`    | `var(--ms-line-height-text-sm)`                                 | global                |            |
| `--ms-control-letter-spacing-base` | `var(--ms-letter-spacing-text-sm)`                              | global                |            |
| `--ms-control-padding-block-lg`    | `var(--ms-spacing-scale-element-xl)`                            | global                | lg: 44px   |
| `--ms-control-padding-inline-lg`   | `var(--ms-spacing-scale-component-sm)`                          | global                |            |
| `--ms-control-font-size-lg`        | `var(--ms-font-size-text-base)`                                 | global                |            |
| `--ms-control-line-height-lg`      | `var(--ms-line-height-text-base)`                               | global                |            |
| `--ms-control-letter-spacing-lg`   | `var(--ms-letter-spacing-text-base)`                            | global                |            |
| `--ms-control-padding-block-xl`    | `var(--ms-spacing-scale-component-xs)`                          | global                | xl: 52px   |
| `--ms-control-padding-inline-xl`   | `var(--ms-spacing-scale-component-base)`                        | global                |            |
| `--ms-control-font-size-xl`        | `var(--ms-font-size-text-lg)`                                   | global                |            |
| `--ms-control-line-height-xl`      | `var(--ms-line-height-text-lg)`                                 | global                |            |
| `--ms-control-letter-spacing-xl`   | `var(--ms-letter-spacing-text-lg)`                              | global                |            |
| `--ms-control-padding-block-sm`    | `var(--ms-spacing-scale-element-base)`                          | global, touch screens |            |
| `--ms-control-padding-block-base`  | `var(--ms-spacing-scale-element-xl)`                            | global, touch screens |            |
| `--ms-control-height-{size}`       | `calc({line-box} + 2 * var(--ms-control-padding-block-{size}))` | global                |            |

## Date picker

Tokens of date pickers. The day grid: the `--ms-calendar-*` ones.

| Token                                      | Default                                | Scope      | Note |
| ------------------------------------------ | -------------------------------------- | ---------- | ---- |
| `--ms-date-picker-gap`                     | `var(--ms-popover-padding)`            | global     |      |
| `--ms-date-picker-preset-padding-block`    | `var(--ms-spacing-scale-element-base)` | global     |      |
| `--ms-date-picker-preset-padding-inline`   | `var(--ms-spacing-scale-element-lg)`   | global     |      |
| `--ms-date-picker-preset-radius`           | `var(--ms-border-radius-sm)`           | global     |      |
| `--ms-date-picker-divider-color`           | `var(--ms-color-border-subtle)`        | per scheme |      |
| `--ms-date-picker-preset-background-hover` | `var(--ms-color-bg-fill)`              | per scheme |      |

## Description list

Tokens of description lists.

| Token                                   | Default                                | Scope      | Note                                                                        |
| --------------------------------------- | -------------------------------------- | ---------- | --------------------------------------------------------------------------- |
| `--ms-description-list-term-width`      | `10rem`                                | global     |                                                                             |
| `--ms-description-list-value-min-width` | `12rem`                                | global     | a list with less room than this beside the terms puts the values under them |
| `--ms-description-list-gap`             | `var(--ms-spacing-scale-component-xs)` | global     |                                                                             |
| `--ms-description-list-column-gap`      | `var(--ms-spacing-scale-component-sm)` | global     | between a term and its value: side by side, one over the other              |
| `--ms-description-list-row-gap`         | `var(--ms-spacing-scale-element-xs)`   | global     |                                                                             |
| `--ms-description-list-border-width`    | `var(--ms-border-width-base)`          | global     |                                                                             |
| `--ms-description-list-term-color`      | `var(--ms-color-text-muted)`           | per scheme |                                                                             |
| `--ms-description-list-value-color`     | `var(--ms-color-text-base)`            | per scheme |                                                                             |
| `--ms-description-list-border-color`    | `var(--ms-color-border-subtle)`        | per scheme |                                                                             |

## Dialog

Tokens of dialogs and drawers.

| Token                        | Default                                | Scope      | Note                                                                                                     |
| ---------------------------- | -------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------- |
| `--ms-dialog-size-xs`        | `20rem`                                | global     | 320px; Widths per `dlgSize` (a drawer's depth: its width at `start` / `end`, height at `top` / `bottom`) |
| `--ms-dialog-size-sm`        | `25rem`                                | global     | 400px                                                                                                    |
| `--ms-dialog-size-base`      | `32rem`                                | global     | 512px                                                                                                    |
| `--ms-dialog-size-lg`        | `48rem`                                | global     | 768px                                                                                                    |
| `--ms-dialog-size-xl`        | `64rem`                                | global     | 1024px                                                                                                   |
| `--ms-dialog-size-full`      | `100%`                                 | global     |                                                                                                          |
| `--ms-dialog-padding`        | `var(--ms-spacing-scale-component-lg)` | global     |                                                                                                          |
| `--ms-dialog-gap`            | `var(--ms-spacing-scale-element-lg)`   | global     |                                                                                                          |
| `--ms-dialog-radius`         | `var(--ms-border-radius-lg)`           | global     |                                                                                                          |
| `--ms-dialog-enter-distance` | `var(--ms-space-12)`                   | global     | How far a drawer slides in from its edge                                                                 |
| `--ms-dialog-background`     | `var(--ms-color-bg-raised)`            | per scheme |                                                                                                          |
| `--ms-dialog-color`          | `var(--ms-color-text-base)`            | per scheme |                                                                                                          |
| `--ms-dialog-border-color`   | `var(--ms-color-border-subtle)`        | per scheme |                                                                                                          |
| `--ms-dialog-shadow`         | `var(--ms-shadow-xl)`                  | per scheme |                                                                                                          |

## Disclosure

Tokens of disclosures (accordion items).

| Token                            | Default                                | Scope      | Note |
| -------------------------------- | -------------------------------------- | ---------- | ---- |
| `--ms-disclosure-gap`            | `var(--ms-spacing-scale-component-xs)` | global     |      |
| `--ms-disclosure-padding-block`  | `var(--ms-spacing-scale-component-xs)` | global     |      |
| `--ms-disclosure-padding-inline` | `0`                                    | global     |      |
| `--ms-disclosure-icon-size`      | `0.5em`                                | global     |      |
| `--ms-disclosure-border-width`   | `var(--ms-border-width-base)`          | global     |      |
| `--ms-disclosure-duration`       | `var(--ms-duration-slow)`              | global     |      |
| `--ms-disclosure-border-color`   | `var(--ms-color-border-subtle)`        | per scheme |      |
| `--ms-disclosure-icon-color`     | `var(--ms-color-text-muted)`           | per scheme |      |

## Empty state

Tokens of empty states.

| Token                                  | Default                                | Scope      | Note                                                              |
| -------------------------------------- | -------------------------------------- | ---------- | ----------------------------------------------------------------- |
| `--ms-empty-state-text-width`          | `20em`                                 | global     | In `em`, like `--ms-text-readable-width`: about 42 characters     |
| `--ms-empty-state-icon-size`           | `1.25rem`                              | global     |                                                                   |
| `--ms-empty-state-icon-gap`            | `var(--ms-spacing-scale-component-xs)` | global     | under the icon, between the title and the text, above the actions |
| `--ms-empty-state-text-gap`            | `var(--ms-spacing-scale-element-sm)`   | global     |                                                                   |
| `--ms-empty-state-actions-gap`         | `var(--ms-spacing-scale-component-sm)` | global     |                                                                   |
| `--ms-empty-state-padding-block-sm`    | `var(--ms-spacing-scale-component-lg)` | global     |                                                                   |
| `--ms-empty-state-padding-inline-sm`   | `var(--ms-spacing-scale-component-xs)` | global     |                                                                   |
| `--ms-empty-state-padding-block-base`  | `var(--ms-spacing-scale-block-base)`   | global     |                                                                   |
| `--ms-empty-state-padding-inline-base` | `var(--ms-spacing-scale-component-lg)` | global     |                                                                   |
| `--ms-empty-state-icon-color`          | `var(--ms-color-text-muted)`           | per scheme |                                                                   |
| `--ms-empty-state-title-color`         | `var(--ms-color-text-base)`            | per scheme |                                                                   |
| `--ms-empty-state-text-color`          | `var(--ms-color-text-muted)`           | per scheme |                                                                   |

## Fieldset

Tokens of fieldsets. Their type is the field's.

| Token                       | Default                                | Scope  | Note                                                      |
| --------------------------- | -------------------------------------- | ------ | --------------------------------------------------------- |
| `--ms-fieldset-gap`         | `var(--ms-spacing-scale-component-xs)` | global | between the choices or fields of the group                |
| `--ms-fieldset-legend-gap`  | `var(--ms-spacing-scale-element-xs)`   | global | from the legend to its hint, and from either to the group |
| `--ms-fieldset-content-gap` | `var(--ms-spacing-scale-element-xl)`   | global |                                                           |

## File upload

Tokens of file uploads. The edge and the fill: the `--ms-input-*` ones.

| Token                                    | Default                                | Scope      | Note                                                |
| ---------------------------------------- | -------------------------------------- | ---------- | --------------------------------------------------- |
| `--ms-file-upload-padding`               | `var(--ms-spacing-scale-component-sm)` | global     |                                                     |
| `--ms-file-upload-gap`                   | `var(--ms-spacing-scale-element-xl)`   | global     |                                                     |
| `--ms-file-upload-icon-size`             | `1.25rem`                              | global     | as tall as the title's line, so it's centered on it |
| `--ms-file-upload-radius`                | `var(--ms-control-radius)`             | global     |                                                     |
| `--ms-file-upload-item-padding-block`    | `var(--ms-spacing-scale-element-lg)`   | global     |                                                     |
| `--ms-file-upload-icon-color`            | `var(--ms-color-text-muted)`           | per scheme |                                                     |
| `--ms-file-upload-hint-color`            | `var(--ms-color-text-muted)`           | per scheme |                                                     |
| `--ms-file-upload-border-color-dragging` | `var(--ms-tone-accent)`                | per scheme |                                                     |
| `--ms-file-upload-background-dragging`   | `var(--ms-tone-subtle)`                | per scheme |                                                     |
| `--ms-file-upload-separator-color`       | `var(--ms-color-border-subtle)`        | per scheme |                                                     |

## Grid

| Token                      | Default                                 | Scope  | Note |
| -------------------------- | --------------------------------------- | ------ | ---- |
| `--ms-grid-columns-number` | `#{msVariable.$grid-number-of-columns}` | global |      |

## Hover

Tokens of hover effects (`ms-hover`).

| Token                       | Default                     | Scope  | Note |
| --------------------------- | --------------------------- | ------ | ---- |
| `--ms-hover-duration`       | `var(--ms-duration-base)`   | global |      |
| `--ms-hover-easing`         | `var(--ms-easing-standard)` | global |      |
| `--ms-hover-lift-distance`  | `0.25rem`                   | global |      |
| `--ms-hover-zoom-scale`     | `1.05`                      | global |      |
| `--ms-hover-zoom-duration`  | `var(--ms-duration-slower)` | global |      |
| `--ms-hover-nudge-distance` | `0.125rem`                  | global |      |

## Icon tile

Tokens of icon tiles.

| Token                                  | Default                          | Scope      | Note                             |
| -------------------------------------- | -------------------------------- | ---------- | -------------------------------- |
| `--ms-icon-tile-size-sm`               | `2rem`                           | global     |                                  |
| `--ms-icon-tile-size-base`             | `2.5rem`                         | global     |                                  |
| `--ms-icon-tile-size-lg`               | `2.75rem`                        | global     |                                  |
| `--ms-icon-tile-icon-scale`            | `0.5`                            | global     | the icon, as a share of the tile |
| `--ms-icon-tile-radius`                | `var(--ms-border-radius-sm)`     | global     |                                  |
| `--ms-icon-tile-border-width`          | `var(--ms-border-width-base)`    | global     |                                  |
| `--ms-icon-tile-outlined-background`   | `var(--ms-color-bg-raised)`      | per scheme |                                  |
| `--ms-icon-tile-outlined-border-color` | `var(--ms-color-border-default)` | per scheme |                                  |

## Input

Tokens of inputs, textareas and selects.

| Token                              | Default                          | Scope      | Note                                                                                      |
| ---------------------------------- | -------------------------------- | ---------- | ----------------------------------------------------------------------------------------- |
| `--ms-input-focus-border-width`    | `var(--ms-border-width-lg)`      | global     | How thick the border looks while focused (drawn inward, over the border: no layout shift) |
| `--ms-input-border-color`          | `var(--ms-color-border-strong)`  | per scheme | the edge is all that shows where a field is, so it has 3:1 (WCAG 1.4.11)                  |
| `--ms-input-border-color-hover`    | `var(--ms-color-text-subtle)`    | per scheme |                                                                                           |
| `--ms-input-background`            | `var(--ms-color-bg-raised)`      | per scheme |                                                                                           |
| `--ms-input-background-readonly`   | `var(--ms-color-bg-default)`     | per scheme | read-only: still text to read and copy, no longer a field to fill in                      |
| `--ms-input-border-color-readonly` | `var(--ms-color-border-default)` | per scheme |                                                                                           |
| `--ms-input-placeholder-color`     | `var(--ms-color-text-subtle)`    | per scheme |                                                                                           |

## Input group

Tokens of input groups. Border, fill and focus: the `--ms-input-*` ones.

| Token                          | Default                      | Scope      | Note |
| ------------------------------ | ---------------------------- | ---------- | ---- |
| `--ms-input-group-icon-size`   | `1rem`                       | global     |      |
| `--ms-input-group-addon-color` | `var(--ms-color-text-muted)` | per scheme |      |

## Keyboard key

Tokens of keyboard keys.

| Token                              | Default                                | Scope      | Note |
| ---------------------------------- | -------------------------------------- | ---------- | ---- |
| `--ms-keyboard-key-padding-inline` | `var(--ms-spacing-scale-element-base)` | global     |      |
| `--ms-keyboard-key-font-size`      | `var(--ms-font-size-text-xs)`          | global     |      |
| `--ms-keyboard-key-border-width`   | `var(--ms-border-width-base)`          | global     |      |
| `--ms-keyboard-key-border-radius`  | `var(--ms-border-radius-xxs)`          | global     |      |
| `--ms-keyboard-key-color`          | `var(--ms-color-text-subtle)`          | per scheme |      |
| `--ms-keyboard-key-border-color`   | `var(--ms-color-border-default)`       | per scheme |      |

## Layout

Tokens of the layout block.

| Token                                     | Default                                | Scope      | Note                                                                                                                                               |
| ----------------------------------------- | -------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--ms-block-layout-header-height`         | `3.5rem`                               | global     | 56px; The header's height: it holds one row, and the panels stick below it. Override it per breakpoint in app CSS when the header needs more room. |
| `--ms-block-layout-header-padding-inline` | `var(--ms-spacing-scale-component-sm)` | global     |                                                                                                                                                    |
| `--ms-block-layout-header-gap`            | `var(--ms-spacing-scale-component-xs)` | global     |                                                                                                                                                    |
| `--ms-block-layout-navbar-width`          | `15rem`                                | global     | 240px; A panel's width when open, and as a rail (`collapsible: rail`, collapsed)                                                                   |
| `--ms-block-layout-aside-width`           | `20rem`                                | global     | 320px                                                                                                                                              |
| `--ms-block-layout-rail-width`            | `3.5rem`                               | global     | 56px: a nav list's 16px icon in the middle                                                                                                         |
| `--ms-block-layout-panel-padding`         | `var(--ms-spacing-scale-component-xs)` | global     |                                                                                                                                                    |
| `--ms-block-layout-overlay-gutter`        | `3.5rem`                               | global     | 56px; Room left beside an `overlay` panel on a narrow screen, to see (and tap) the page behind it                                                  |
| `--ms-block-layout-footer-padding`        | `var(--ms-spacing-scale-component-sm)` | global     |                                                                                                                                                    |
| `--ms-block-layout-frosted-opacity`       | `0.8`                                  | global     | `frosted` header: how opaque its surface is, and how much it blurs the page under it                                                               |
| `--ms-block-layout-frosted-blur`          | `1.5rem`                               | global     | 24px                                                                                                                                               |
| `--ms-block-layout-duration`              | `var(--ms-duration-slow)`              | global     | How long a panel takes to slide, a header to hide or change its look                                                                               |
| `--ms-block-layout-header-background`     | `var(--ms-color-bg-default)`           | per scheme |                                                                                                                                                    |
| `--ms-block-layout-header-shadow`         | `var(--ms-shadow-base)`                | per scheme |                                                                                                                                                    |
| `--ms-block-layout-panel-background`      | `var(--ms-color-bg-default)`           | per scheme |                                                                                                                                                    |
| `--ms-block-layout-overlay-shadow`        | `var(--ms-shadow-xl)`                  | per scheme |                                                                                                                                                    |
| `--ms-block-layout-border-color`          | `var(--ms-color-border-subtle)`        | per scheme |                                                                                                                                                    |

## Link

Tokens of links.

| Token                        | Default                      | Scope  | Note                                                              |
| ---------------------------- | ---------------------------- | ------ | ----------------------------------------------------------------- |
| `--ms-link-stretched-radius` | `var(--ms-border-radius-lg)` | global | the focus ring of a link that fills its card: round like the card |

## List

Tokens of lists.

| Token                      | Default                                | Scope  | Note                                                                                        |
| -------------------------- | -------------------------------------- | ------ | ------------------------------------------------------------------------------------------- |
| `--ms-list-item-gap`       | `var(--ms-spacing-scale-element-xl)`   | global |                                                                                             |
| `--ms-list-indent`         | `var(--ms-spacing-scale-component-lg)` | global | A marked list (`ordered`, `unordered`): room for the markers, and the space between items   |
| `--ms-list-gap`            | `var(--ms-spacing-scale-element-lg)`   | global |                                                                                             |
| `--ms-list-item-icon-size` | `1em`                                  | global |                                                                                             |
| `--ms-list-item-icon-line` | `1.5em`                                | global | The height of the item's first line, which the icon is centered on: its line height in `em` |

## Menu

Tokens of menus.

| Token                                 | Default                                | Scope      | Note                                                               |
| ------------------------------------- | -------------------------------------- | ---------- | ------------------------------------------------------------------ |
| `--ms-menu-min-width`                 | `10rem`                                | global     |                                                                    |
| `--ms-menu-max-height`                | `20rem`                                | global     |                                                                    |
| `--ms-menu-padding`                   | `var(--ms-spacing-scale-element-sm)`   | global     |                                                                    |
| `--ms-menu-item-gap`                  | `var(--ms-spacing-scale-element-lg)`   | global     |                                                                    |
| `--ms-menu-item-padding-block`        | `var(--ms-spacing-scale-element-base)` | global     |                                                                    |
| `--ms-menu-item-padding-inline`       | `var(--ms-spacing-scale-element-lg)`   | global     |                                                                    |
| `--ms-menu-item-radius`               | `var(--ms-border-radius-sm)`           | global     | concentric with the panel: its 12px minus the 4px around the items |
| `--ms-menu-item-indicator-size`       | `1rem`                                 | global     |                                                                    |
| `--ms-menu-item-icon-size`            | `1rem`                                 | global     |                                                                    |
| `--ms-menu-item-background-highlight` | `var(--ms-color-bg-fill)`              | per scheme |                                                                    |
| `--ms-menu-separator-color`           | `var(--ms-color-border-subtle)`        | per scheme |                                                                    |
| `--ms-menu-group-label-color`         | `var(--ms-color-text-subtle)`          | per scheme |                                                                    |
| `--ms-menu-item-description-color`    | `var(--ms-color-text-muted)`           | per scheme |                                                                    |
| `--ms-menu-item-icon-color`           | `var(--ms-color-text-muted)`           | per scheme |                                                                    |
| `--ms-menu-item-indicator-color`      | `var(--ms-tone-text)`                  | per scheme |                                                                    |

## Meter

Tokens of an amount used against a limit.

| Token                    | Default                                | Scope      | Note                                                           |
| ------------------------ | -------------------------------------- | ---------- | -------------------------------------------------------------- |
| `--ms-meter-gap-inline`  | `var(--ms-spacing-scale-element-xl)`   | global     | between the label and the amount, and between them and the bar |
| `--ms-meter-gap-block`   | `var(--ms-spacing-scale-element-base)` | global     |                                                                |
| `--ms-meter-label-color` | `var(--ms-color-text-base)`            | per scheme |                                                                |
| `--ms-meter-value-color` | `var(--ms-color-text-muted)`           | per scheme |                                                                |

## Nav list

Tokens of navigation lists.

| Token                                    | Default                                | Scope      | Note                                                                |
| ---------------------------------------- | -------------------------------------- | ---------- | ------------------------------------------------------------------- |
| `--ms-nav-list-gap`                      | `var(--ms-spacing-scale-element-xs)`   | global     |                                                                     |
| `--ms-nav-list-indent`                   | `var(--ms-spacing-scale-component-xs)` | global     |                                                                     |
| `--ms-nav-list-link-padding-block`       | `var(--ms-spacing-scale-element-base)` | global     |                                                                     |
| `--ms-nav-list-link-padding-inline`      | `var(--ms-spacing-scale-element-lg)`   | global     |                                                                     |
| `--ms-nav-list-link-gap`                 | `var(--ms-spacing-scale-element-xl)`   | global     |                                                                     |
| `--ms-nav-list-link-icon-size`           | `1rem`                                 | global     |                                                                     |
| `--ms-nav-list-link-border-radius`       | `var(--ms-border-radius-sm)`           | global     |                                                                     |
| `--ms-nav-list-line-link-padding-block`  | `var(--ms-spacing-scale-element-sm)`   | global     | `line`: the indicator replaces the pill, so its rows need less room |
| `--ms-nav-list-line-link-padding-inline` | `var(--ms-spacing-scale-component-xs)` | global     |                                                                     |
| `--ms-nav-list-guide-width`              | `var(--ms-border-width-base)`          | global     |                                                                     |
| `--ms-nav-list-indicator-width`          | `var(--ms-border-width-lg)`            | global     |                                                                     |
| `--ms-nav-list-link-color`               | `var(--ms-color-text-muted)`           | per scheme |                                                                     |
| `--ms-nav-list-link-color-hover`         | `var(--ms-color-text-base)`            | per scheme |                                                                     |
| `--ms-nav-list-link-bg-hover`            | `var(--ms-color-bg-fill)`              | per scheme |                                                                     |
| `--ms-nav-list-link-color-current`       | `var(--ms-color-text-base)`            | per scheme | the current link: neutral, so the brand color stays for actions     |
| `--ms-nav-list-link-bg-current`          | `var(--ms-color-bg-fill)`              | per scheme |                                                                     |
| `--ms-nav-list-group-label-color`        | `var(--ms-color-text-base)`            | per scheme |                                                                     |
| `--ms-nav-list-guide-color`              | `var(--ms-color-border-subtle)`        | per scheme |                                                                     |

## Number input

Tokens of number inputs. Everything else: the `--ms-input-*` ones.

| Token                        | Default                              | Scope  | Note |
| ---------------------------- | ------------------------------------ | ------ | ---- |
| `--ms-number-input-step-gap` | `var(--ms-spacing-scale-element-xs)` | global |      |

## One time code

Tokens of one-time codes. Size: `--ms-control-*`, look: `--ms-input-*`.

| Token                               | Default                                  | Scope  | Note |
| ----------------------------------- | ---------------------------------------- | ------ | ---- |
| `--ms-one-time-code-gap`            | `var(--ms-spacing-scale-element-lg)`     | global |      |
| `--ms-one-time-code-gap-split`      | `var(--ms-spacing-scale-component-base)` | global |      |
| `--ms-one-time-code-caret-duration` | `1s`                                     | global |      |

## Overlay

Tokens of overlays (dialogs, drawers).

| Token                 | Default                                  | Scope  | Note                                                                         |
| --------------------- | ---------------------------------------- | ------ | ---------------------------------------------------------------------------- |
| `--ms-overlay-gutter` | `var(--ms-spacing-scale-component-base)` | global | Space kept around a centered overlay, so it never touches the viewport edges |

## Page header

Tokens of page headers.

| Token                                   | Default                                | Scope  | Note                                                                         |
| --------------------------------------- | -------------------------------------- | ------ | ---------------------------------------------------------------------------- |
| `--ms-block-page-header-text-min-width` | `18rem`                                | global | the actions go under the text where this much of it wouldn't fit beside them |
| `--ms-block-page-header-gap`            | `var(--ms-spacing-scale-component-sm)` | global |                                                                              |
| `--ms-block-page-header-text-gap`       | `var(--ms-spacing-scale-element-sm)`   | global | from the title to the sentence under it, and to the badge beside it          |
| `--ms-block-page-header-title-gap`      | `var(--ms-spacing-scale-element-lg)`   | global |                                                                              |

## Pagination

Tokens of pagination.

| Token                                 | Default                                | Scope      | Note |
| ------------------------------------- | -------------------------------------- | ---------- | ---- |
| `--ms-pagination-gap`                 | `var(--ms-spacing-scale-element-xs)`   | global     |      |
| `--ms-pagination-arrow-size`          | `0.75em`                               | global     |      |
| `--ms-pagination-page-padding-inline` | `var(--ms-spacing-scale-element-base)` | global     |      |
| `--ms-pagination-ellipsis-color`      | `var(--ms-color-text-subtle)`          | per scheme |      |

## Popover

Tokens of popovers (and menus, which are popovers).

| Token                       | Default                                | Scope      | Note                                            |
| --------------------------- | -------------------------------------- | ---------- | ----------------------------------------------- |
| `--ms-popover-max-width`    | `20rem`                                | global     |                                                 |
| `--ms-popover-padding`      | `var(--ms-spacing-scale-component-xs)` | global     |                                                 |
| `--ms-popover-radius`       | `var(--ms-border-radius-base)`         | global     |                                                 |
| `--ms-popover-gutter`       | `var(--ms-spacing-scale-element-xl)`   | global     | Kept between the popover and the viewport edges |
| `--ms-popover-background`   | `var(--ms-color-bg-raised)`            | per scheme |                                                 |
| `--ms-popover-border-color` | `var(--ms-color-border-default)`       | per scheme |                                                 |
| `--ms-popover-shadow`       | `var(--ms-shadow-lg)`                  | per scheme |                                                 |
| `--ms-popover-color`        | `var(--ms-color-text-base)`            | per scheme |                                                 |

## Pricing

Tokens of the pricing block.

| Token                                       | Default                                  | Scope  | Note                                                       |
| ------------------------------------------- | ---------------------------------------- | ------ | ---------------------------------------------------------- |
| `--ms-block-pricing-plan-min-width`         | `15rem`                                  | global | plans that would get narrower than this go to the next row |
| `--ms-block-pricing-gap`                    | `var(--ms-spacing-scale-component-base)` | global |                                                            |
| `--ms-block-pricing-highlight-border-width` | `0.125rem`                               | global |                                                            |

## Progress

Tokens of progress bars.

| Token                                  | Default                         | Scope      | Note |
| -------------------------------------- | ------------------------------- | ---------- | ---- |
| `--ms-progress-height-sm`              | `0.25rem`                       | global     |      |
| `--ms-progress-height-base`            | `0.375rem`                      | global     |      |
| `--ms-progress-height-lg`              | `0.5rem`                        | global     |      |
| `--ms-progress-indeterminate-width`    | `40%`                           | global     |      |
| `--ms-progress-indeterminate-duration` | `1.5s`                          | global     |      |
| `--ms-progress-track-background`       | `var(--ms-color-border-subtle)` | per scheme |      |

## Prose

Tokens of prose (rich text).

| Token                            | Default                                | Scope      | Note                                                                                    |
| -------------------------------- | -------------------------------------- | ---------- | --------------------------------------------------------------------------------------- |
| `--ms-prose-flow-space`          | `var(--ms-spacing-scale-component-sm)` | global     | Between blocks (paragraphs, lists, code, tables…); headings take more above, less below |
| `--ms-prose-list-indent`         | `var(--ms-spacing-scale-component-lg)` | global     |                                                                                         |
| `--ms-prose-quote-border-width`  | `var(--ms-border-width-xl)`            | global     |                                                                                         |
| `--ms-prose-image-border-radius` | `var(--ms-border-radius-base)`         | global     |                                                                                         |
| `--ms-prose-color`               | `var(--ms-color-text-base)`            | per scheme |                                                                                         |
| `--ms-prose-quote-color`         | `var(--ms-color-text-muted)`           | per scheme |                                                                                         |
| `--ms-prose-quote-border-color`  | `var(--ms-color-border-default)`       | per scheme |                                                                                         |
| `--ms-prose-hr-color`            | `var(--ms-color-border-subtle)`        | per scheme |                                                                                         |

## Scroll area

Tokens of scroll areas.

| Token                          | Default                         | Scope      | Note |
| ------------------------------ | ------------------------------- | ---------- | ---- |
| `--ms-scroll-area-thumb-color` | `var(--ms-color-border-strong)` | per scheme |      |

## Secret value

Tokens of a secret shown on request.

| Token                               | Default                              | Scope      | Note                                                                                                                           |
| ----------------------------------- | ------------------------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `--ms-secret-value-gap`             | `var(--ms-spacing-scale-element-lg)` | global     |                                                                                                                                |
| `--ms-secret-value-padding-block`   | `0.25rem`                            | global     |                                                                                                                                |
| `--ms-secret-value-padding-inline`  | `0.5rem`                             | global     |                                                                                                                                |
| `--ms-secret-value-min-inline-size` | `12ch`                               | global     |                                                                                                                                |
| `--ms-secret-value-border-width`    | `var(--ms-border-width-base)`        | global     |                                                                                                                                |
| `--ms-secret-value-border-radius`   | `var(--ms-border-radius-xs)`         | global     |                                                                                                                                |
| `--ms-secret-value-timer-bar-size`  | `2px`                                | global     |                                                                                                                                |
| `--ms-secret-value-duration`        | `0s`                                 | global     | How long the value stays shown: a bar runs out over it. Set it where the value is shown; `0s` (until it's hidden) draws no bar |
| `--ms-secret-value-bg`              | `var(--ms-color-bg-fill)`            | per scheme |                                                                                                                                |
| `--ms-secret-value-border-color`    | `var(--ms-color-border-subtle)`      | per scheme |                                                                                                                                |
| `--ms-secret-value-mask-color`      | `var(--ms-color-text-muted)`         | per scheme |                                                                                                                                |
| `--ms-secret-value-timer-color`     | `var(--ms-color-text-muted)`         | per scheme |                                                                                                                                |

## Segmented control

Tokens of segmented controls.

| Token                                               | Default                                                                                                                                                 | Scope      | Note                                                                                 |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------ |
| `--ms-segmented-control-padding`                    | `var(--ms-spacing-scale-element-sm)`                                                                                                                    | global     | the gap between the track's edge and its segments, and between segments              |
| `--ms-segmented-control-border-width`               | `var(--ms-border-width-base)`                                                                                                                           | global     |                                                                                      |
| `--ms-segmented-control-radius`                     | `var(--ms-control-radius)`                                                                                                                              | global     |                                                                                      |
| `--ms-segmented-control-item-radius`                | `max(var(--ms-border-radius-xxs), var(--ms-segmented-control-radius) - var(--ms-segmented-control-padding) - var(--ms-segmented-control-border-width))` | global     | concentric corners: the track's radius minus the padding and border around a segment |
| `--ms-segmented-control-item-font-weight`           | `var(--ms-font-weight-medium)`                                                                                                                          | global     |                                                                                      |
| `--ms-segmented-control-background`                 | `var(--ms-color-bg-sunken)`                                                                                                                             | per scheme |                                                                                      |
| `--ms-segmented-control-border-color`               | `var(--ms-color-border-subtle)`                                                                                                                         | per scheme |                                                                                      |
| `--ms-segmented-control-item-color`                 | `var(--ms-color-text-muted)`                                                                                                                            | per scheme |                                                                                      |
| `--ms-segmented-control-item-color-hover`           | `var(--ms-color-text-base)`                                                                                                                             | per scheme |                                                                                      |
| `--ms-segmented-control-item-selected-background`   | `var(--ms-color-bg-raised)`                                                                                                                             | per scheme |                                                                                      |
| `--ms-segmented-control-item-selected-border-color` | `var(--ms-color-border-subtle)`                                                                                                                         | per scheme |                                                                                      |
| `--ms-segmented-control-item-selected-color`        | `var(--ms-color-text-base)`                                                                                                                             | per scheme |                                                                                      |
| `--ms-segmented-control-item-selected-shadow`       | `var(--ms-shadow-xs)`                                                                                                                                   | per scheme |                                                                                      |

## Selection bar

Tokens of selection bars.

| Token                             | Default                                | Scope      | Note                            |
| --------------------------------- | -------------------------------------- | ---------- | ------------------------------- |
| `--ms-selection-bar-offset`       | `var(--ms-spacing-scale-component-sm)` | global     | From the bottom of the viewport |
| `--ms-selection-bar-padding`      | `var(--ms-spacing-scale-element-lg)`   | global     |                                 |
| `--ms-selection-bar-radius`       | `var(--ms-border-radius-base)`         | global     |                                 |
| `--ms-selection-bar-background`   | `var(--ms-color-bg-raised)`            | per scheme |                                 |
| `--ms-selection-bar-border-color` | `var(--ms-color-border-default)`       | per scheme |                                 |
| `--ms-selection-bar-shadow`       | `var(--ms-shadow-lg)`                  | per scheme |                                 |

## Sign in

Tokens of the sign-in block.

| Token                                     | Default                                | Scope      | Note  |
| ----------------------------------------- | -------------------------------------- | ---------- | ----- |
| `--ms-block-sign-in-width`                | `25rem`                                | global     | 400px |
| `--ms-block-sign-in-gap`                  | `var(--ms-spacing-scale-component-lg)` | global     |       |
| `--ms-block-sign-in-providers-gap`        | `var(--ms-spacing-scale-element-lg)`   | global     |       |
| `--ms-block-sign-in-divider-color`        | `var(--ms-color-text-muted)`           | per scheme |       |
| `--ms-block-sign-in-divider-border-color` | `var(--ms-color-border-subtle)`        | per scheme |       |

## Skeleton

Tokens of skeletons.

| Token                           | Default                      | Scope      | Note |
| ------------------------------- | ---------------------------- | ---------- | ---- |
| `--ms-skeleton-text-height`     | `0.75em`                     | global     |      |
| `--ms-skeleton-text-gap`        | `0.375em`                    | global     |      |
| `--ms-skeleton-text-last-width` | `60%`                        | global     |      |
| `--ms-skeleton-rect-min-height` | `1rem`                       | global     |      |
| `--ms-skeleton-circle-size`     | `2.5rem`                     | global     |      |
| `--ms-skeleton-radius`          | `var(--ms-border-radius-xs)` | global     |      |
| `--ms-skeleton-duration`        | `1.5s`                       | global     |      |
| `--ms-skeleton-background`      | `var(--ms-color-bg-fill)`    | per scheme |      |

## Slider

Tokens of sliders.

| Token                            | Default                          | Scope      | Note |
| -------------------------------- | -------------------------------- | ---------- | ---- |
| `--ms-slider-track-height`       | `0.25rem`                        | global     | 4px  |
| `--ms-slider-thumb-size`         | `1rem`                           | global     | 16px |
| `--ms-slider-thumb-border-width` | `var(--ms-border-width-lg)`      | global     |      |
| `--ms-slider-track-color`        | `var(--ms-color-border-default)` | per scheme |      |
| `--ms-slider-thumb-shadow`       | `var(--ms-shadow-sm)`            | per scheme |      |

## Sortable list

Tokens of sortable lists.

| Token                                   | Default                                | Scope      | Note                                    |
| --------------------------------------- | -------------------------------------- | ---------- | --------------------------------------- |
| `--ms-sortable-list-gap`                | `var(--ms-spacing-scale-element-base)` | global     |                                         |
| `--ms-sortable-list-handle-size`        | `1.5rem`                               | global     | The grip an item is moved by            |
| `--ms-sortable-list-handle-radius`      | `var(--ms-border-radius-xs)`           | global     |                                         |
| `--ms-sortable-list-drop-line-size`     | `0.125rem`                             | global     | The line where a dragged item will land |
| `--ms-sortable-list-handle-color`       | `var(--ms-color-text-subtle)`          | per scheme |                                         |
| `--ms-sortable-list-handle-color-hover` | `var(--ms-color-text-base)`            | per scheme |                                         |

## Spinner

Tokens of the spinner.

| Token                    | Default   | Scope  | Note |
| ------------------------ | --------- | ------ | ---- |
| `--ms-spinner-duration`  | `0.75s`   | global |      |
| `--ms-spinner-size-xs`   | `0.75rem` | global |      |
| `--ms-spinner-size-sm`   | `1rem`    | global |      |
| `--ms-spinner-size-base` | `1.25rem` | global |      |
| `--ms-spinner-size-lg`   | `1.5rem`  | global |      |
| `--ms-spinner-size-xl`   | `2rem`    | global |      |

## Stat

Tokens of a labelled number on a dashboard.

| Token                            | Default                                | Scope      | Note                                                                          |
| -------------------------------- | -------------------------------------- | ---------- | ----------------------------------------------------------------------------- |
| `--ms-stat-gap`                  | `var(--ms-spacing-scale-element-sm)`   | global     | between the label, the value and the hint, and between the value and its unit |
| `--ms-stat-unit-gap`             | `var(--ms-spacing-scale-element-base)` | global     |                                                                               |
| `--ms-stat-value-font-size`      | `var(--ms-font-size-text-xl)`          | global     |                                                                               |
| `--ms-stat-value-line-height`    | `var(--ms-line-height-text-xl)`        | global     |                                                                               |
| `--ms-stat-value-letter-spacing` | `var(--ms-letter-spacing-text-xl)`     | global     |                                                                               |
| `--ms-stat-label-color`          | `var(--ms-color-text-muted)`           | per scheme |                                                                               |
| `--ms-stat-value-color`          | `var(--ms-color-text-base)`            | per scheme |                                                                               |
| `--ms-stat-unit-color`           | `var(--ms-color-text-muted)`           | per scheme |                                                                               |
| `--ms-stat-hint-color`           | `var(--ms-color-text-muted)`           | per scheme |                                                                               |

## Steps

Tokens of step indicators.

| Token                            | Default                                | Scope      | Note |
| -------------------------------- | -------------------------------------- | ---------- | ---- |
| `--ms-steps-gap`                 | `var(--ms-spacing-scale-element-base)` | global     |      |
| `--ms-steps-marker-size`         | `1.5rem`                               | global     |      |
| `--ms-steps-line-min-size`       | `1.5rem`                               | global     |      |
| `--ms-steps-color`               | `var(--ms-color-text-muted)`           | per scheme |      |
| `--ms-steps-color-current`       | `var(--ms-color-text-base)`            | per scheme |      |
| `--ms-steps-marker-border-color` | `var(--ms-color-border-strong)`        | per scheme |      |
| `--ms-steps-line-color`          | `var(--ms-color-border-default)`       | per scheme |      |

## Surface

Tokens of surfaces. `--ms-surface-radius` has no default: set it on a surface to change its radius (`--ms-border-radius-sm` otherwise).

| Token                              | Default                                                                 | Scope      | Note                                                                                                                    |
| ---------------------------------- | ----------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------- |
| `--ms-surface-transition-property` | `background-color, border-color, color, box-shadow, opacity, transform` | global     | with `transform`, for the hover effects (`ms-hover--lift`): they move a surface without replacing its color transitions |
| `--ms-surface-rest-border-color`   | `var(--ms-color-border-default)`                                        | per scheme | an outlined surface that colors its border on hover: a neutral line until then                                          |

## Table

Tokens of tables.

| Token                                   | Default                                | Scope      | Note                                                                                   |
| --------------------------------------- | -------------------------------------- | ---------- | -------------------------------------------------------------------------------------- |
| `--ms-table-cell-padding-block-sm`      | `var(--ms-spacing-scale-element-base)` | global     |                                                                                        |
| `--ms-table-cell-padding-inline-sm`     | `var(--ms-spacing-scale-element-lg)`   | global     |                                                                                        |
| `--ms-table-cell-padding-block-base`    | `var(--ms-spacing-scale-element-xl)`   | global     |                                                                                        |
| `--ms-table-cell-padding-inline-base`   | `var(--ms-spacing-scale-component-xs)` | global     |                                                                                        |
| `--ms-table-cell-padding-block-lg`      | `var(--ms-spacing-scale-component-xs)` | global     |                                                                                        |
| `--ms-table-cell-padding-inline-lg`     | `var(--ms-spacing-scale-component-sm)` | global     |                                                                                        |
| `--ms-table-border-width`               | `var(--ms-border-width-base)`          | global     |                                                                                        |
| `--ms-table-radius`                     | `var(--ms-border-radius-base)`         | global     |                                                                                        |
| `--ms-table-sort-icon-size`             | `0.5em`                                | global     |                                                                                        |
| `--ms-table-stacked-label-width`        | `7.5rem`                               | global     | Stacked: the column of labels, and the room around a row and between its lines         |
| `--ms-table-stacked-row-padding-block`  | `var(--ms-spacing-scale-component-xs)` | global     |                                                                                        |
| `--ms-table-stacked-line-padding-block` | `var(--ms-spacing-scale-element-xs)`   | global     |                                                                                        |
| `--ms-table-border-color`               | `var(--ms-color-border-subtle)`        | per scheme |                                                                                        |
| `--ms-table-header-background`          | `var(--ms-color-bg-default)`           | per scheme | the page's color: a quiet strip on a framed table or a card, unseen on the page itself |
| `--ms-table-frame-background`           | `var(--ms-color-bg-raised)`            | per scheme |                                                                                        |
| `--ms-table-header-color`               | `var(--ms-color-text-muted)`           | per scheme |                                                                                        |
| `--ms-table-stripe-background`          | `var(--ms-color-bg-fill)`              | per scheme |                                                                                        |
| `--ms-table-row-background-hover`       | `var(--ms-color-bg-fill)`              | per scheme |                                                                                        |

## Tabs

Tokens of tabs.

| Token                                   | Default                                  | Scope      | Note |
| --------------------------------------- | ---------------------------------------- | ---------- | ---- |
| `--ms-tabs-gap`                         | `var(--ms-spacing-scale-component-base)` | global     |      |
| `--ms-tabs-list-gap`                    | `var(--ms-spacing-scale-component-base)` | global     |      |
| `--ms-tabs-tab-padding-block`           | `var(--ms-spacing-scale-element-lg)`     | global     |      |
| `--ms-tabs-tab-padding-inline`          | `var(--ms-spacing-scale-element-xs)`     | global     |      |
| `--ms-tabs-vertical-tab-padding-inline` | `var(--ms-spacing-scale-component-xs)`   | global     |      |
| `--ms-tabs-indicator-width`             | `var(--ms-border-width-lg)`              | global     |      |
| `--ms-tabs-list-border-width`           | `var(--ms-border-width-base)`            | global     |      |
| `--ms-tabs-list-border-color`           | `var(--ms-color-border-subtle)`          | per scheme |      |
| `--ms-tabs-tab-color`                   | `var(--ms-color-text-muted)`             | per scheme |      |
| `--ms-tabs-tab-color-hover`             | `var(--ms-color-text-base)`              | per scheme |      |
| `--ms-tabs-tab-color-selected`          | `var(--ms-color-text-base)`              | per scheme |      |

## Tag

Tokens of tags.

| Token                          | Default                                | Scope      | Note                                                                       |
| ------------------------------ | -------------------------------------- | ---------- | -------------------------------------------------------------------------- |
| `--ms-tag-radius`              | `var(--ms-border-radius-xs)`           | global     |                                                                            |
| `--ms-tag-gap`                 | `var(--ms-spacing-scale-element-xs)`   | global     |                                                                            |
| `--ms-tag-padding-block`       | `var(--ms-spacing-scale-element-xs)`   | global     | sm: 16 + 2×2 = 20px · base: 20 + 2×2 = 24px                                |
| `--ms-tag-padding-inline-sm`   | `var(--ms-spacing-scale-element-base)` | global     |                                                                            |
| `--ms-tag-padding-inline-base` | `var(--ms-spacing-scale-element-lg)`   | global     |                                                                            |
| `--ms-tag-max-width`           | `15rem`                                | global     | A longer text is cut with an ellipsis                                      |
| `--ms-tag-remove-size`         | `1rem`                                 | global     | The × itself; the area that takes the click is 24px around it (WCAG 2.5.8) |
| `--ms-tag-remove-hit-size`     | `1.5rem`                               | global     |                                                                            |
| `--ms-tag-remove-radius`       | `var(--ms-border-radius-xxs)`          | global     |                                                                            |
| `--ms-tag-background`          | `var(--ms-color-bg-fill)`              | per scheme |                                                                            |
| `--ms-tag-color`               | `var(--ms-color-text-base)`            | per scheme |                                                                            |
| `--ms-tag-remove-color`        | `var(--ms-color-text-muted)`           | per scheme |                                                                            |
| `--ms-tag-remove-color-hover`  | `var(--ms-color-text-base)`            | per scheme |                                                                            |

## Timeline

Tokens of a vertical list of events.

| Token                         | Default                                | Scope      | Note                                                                                                                               |
| ----------------------------- | -------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `--ms-timeline-gap`           | `var(--ms-spacing-scale-component-sm)` | global     | between one event and the next, the marker and the event's text, the title and the time                                            |
| `--ms-timeline-marker-gap`    | `var(--ms-spacing-scale-component-xs)` | global     |                                                                                                                                    |
| `--ms-timeline-content-gap`   | `var(--ms-spacing-scale-element-sm)`   | global     |                                                                                                                                    |
| `--ms-timeline-marker-size`   | `0.625rem`                             | global     |                                                                                                                                    |
| `--ms-timeline-line-width`    | `var(--ms-border-width-base)`          | global     |                                                                                                                                    |
| `--ms-timeline-marker-offset` | `0.3125rem`                            | global     | From the event's top to its marker: centers the marker on the title's first line (20px). Change it together with the marker's size |
| `--ms-timeline-marker-color`  | `var(--ms-color-border-strong)`        | per scheme | the marker of an event without a tone                                                                                              |
| `--ms-timeline-line-color`    | `var(--ms-color-border-default)`       | per scheme |                                                                                                                                    |
| `--ms-timeline-time-color`    | `var(--ms-color-text-muted)`           | per scheme |                                                                                                                                    |
| `--ms-timeline-detail-color`  | `var(--ms-color-text-muted)`           | per scheme |                                                                                                                                    |

## Toast

Tokens of toasts.

| Token                       | Default                                  | Scope      | Note                                          |
| --------------------------- | ---------------------------------------- | ---------- | --------------------------------------------- |
| `--ms-toast-gutter`         | `var(--ms-spacing-scale-component-base)` | global     |                                               |
| `--ms-toast-gap`            | `var(--ms-spacing-scale-element-xl)`     | global     |                                               |
| `--ms-toast-width`          | `24rem`                                  | global     |                                               |
| `--ms-toast-enter-distance` | `var(--ms-space-8)`                      | global     | How far a toast slides in from the inline end |
| `--ms-toast-radius`         | `var(--ms-border-radius-base)`           | global     |                                               |
| `--ms-toast-background`     | `var(--ms-color-bg-raised)`              | per scheme |                                               |
| `--ms-toast-border-color`   | `var(--ms-color-border-default)`         | per scheme |                                               |
| `--ms-toast-shadow`         | `var(--ms-shadow-lg)`                    | per scheme |                                               |

## Tooltip

Tokens of tooltips.

| Token                         | Default                              | Scope      | Note |
| ----------------------------- | ------------------------------------ | ---------- | ---- |
| `--ms-tooltip-max-width`      | `16rem`                              | global     |      |
| `--ms-tooltip-padding-block`  | `var(--ms-spacing-scale-element-sm)` | global     |      |
| `--ms-tooltip-padding-inline` | `var(--ms-spacing-scale-element-lg)` | global     |      |
| `--ms-tooltip-radius`         | `var(--ms-border-radius-xs)`         | global     |      |
| `--ms-tooltip-background`     | `var(--ms-color-base-solid)`         | per scheme |      |
| `--ms-tooltip-color`          | `var(--ms-color-base-on-solid)`      | per scheme |      |
