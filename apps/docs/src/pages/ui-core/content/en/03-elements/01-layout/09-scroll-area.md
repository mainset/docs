# Scroll area

A box that scrolls what doesn't fit in it, instead of the page: a column of an app, a long list in a
panel.

## Example

Point at the list to see its scrollbar.

```html preview
<div
  class="ms-scroll-area ms-scroll-area--axis-block ms-scroll-area--scrollbar-hover ms-background ms-background--color-fill ms-border ms-border--radius-base ms-spacing--p-component-xs"
  style="inline-size: 100%; max-block-size: 9rem"
  tabindex="0"
  role="region"
  aria-label="Release notes"
>
  <ul class="ms-list ms-list--list-style-unordered">
    <li>Search in several folders at once</li>
    <li>Keep the last ten searches</li>
    <li>Open a result in its own app</li>
    <li>Export the report as a spreadsheet</li>
    <li>Pick the columns of the report</li>
    <li>Skip the files that did not change</li>
    <li>Show how much is left</li>
    <li>Stop a search and keep what it found</li>
    <li>Use the app in two languages</li>
    <li>Follow the color scheme of the computer</li>
  </ul>
</div>
```

## Usage

```html
<div
  class="ms-scroll-area ms-scroll-area--axis-block ms-scroll-area--scrollbar-hover"
  style="max-block-size: 20rem"
>
  …
</div>
```

| Prop / class                                      | Values                                                                                                 |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `scrAxis` (responsive) / `ms-scroll-area--axis-*` | `block` (default) · `inline` · `both` · `none`: the page scrolls instead                               |
| `scrScrollbar` / `ms-scroll-area--scrollbar-*`    | `auto` (default) · `hover`: a thin bar whose thumb shows while the pointer or the focus is in the area |

It scrolls only when something limits it: a `max-block-size`, or a flex or grid parent with a height. In a
layout where the columns scroll and the page doesn't, every box between that parent and the area needs
`min-block-size: 0`, or it grows with its content and nothing scrolls.

- **Along one axis,** what is wider (or taller) than the area is cut off: use `both` where that can happen.
- **At its end** the page goes on scrolling, as everywhere on the web. Sideways it doesn't, so a swipe never
  leaves the page.
- **`hover`** keeps the bar's room, so nothing moves. Older browsers and touch screens show their own bar.
- **With nothing focusable inside** (a long text), a keyboard can't reach it in every browser: give it
  `tabindex="0"`, `role="region"` and an `aria-label`, as in the example.

On a wide screen the column scrolls by itself, on a phone the page does:

```html
<main
  class="ms-scroll-area ms-scroll-area--axis-none ms-scroll-area--axis-block@lg"
>
  …
</main>
```

In React: `<ScrollArea scrAs="main" scrAxis={{ base: 'none', lg: 'block' }}>`.

Customize: `--ms-scroll-area-thumb-color`.
