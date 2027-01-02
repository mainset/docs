# Sortable list

A list that people put in order: stages, columns, the filters of a page.

## Example

The look of it, while "Draft" is dragged over "Review". Moving an item needs a script, so nothing moves
here.

```html preview
<div class="ms-sortable-list" style="inline-size: 100%; max-inline-size: 20rem">
  <ul class="ms-sortable-list__items" role="list" aria-label="Stages">
    <li class="ms-sortable-list__item" data-state="dragging">
      <div
        class="ms-flex ms-flex--display-flex ms-flex--flex-direction-row ms-layout ms-layout--align-items-center ms-layout--gap-size-xs"
      >
        <span class="ms-sortable-list__handle" aria-hidden="true"
          ><svg viewBox="0 0 16 16" fill="currentColor">
            <path
              d="M5 3.25a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0ZM8.5 3.25a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0ZM5 8a1.25 1.25 0 1 0 2.5 0A1.25 1.25 0 0 0 5 8ZM8.5 8A1.25 1.25 0 1 0 11 8a1.25 1.25 0 0 0-2.5 0ZM5 12.75a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0ZM8.5 12.75a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0Z"
            /></svg
        ></span>
        Draft
      </div>
    </li>
    <li class="ms-sortable-list__item" data-drop="after">
      <div
        class="ms-flex ms-flex--display-flex ms-flex--flex-direction-row ms-layout ms-layout--align-items-center ms-layout--gap-size-xs"
      >
        <span class="ms-sortable-list__handle" aria-hidden="true"
          ><svg viewBox="0 0 16 16" fill="currentColor">
            <path
              d="M5 3.25a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0ZM8.5 3.25a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0ZM5 8a1.25 1.25 0 1 0 2.5 0A1.25 1.25 0 0 0 5 8ZM8.5 8A1.25 1.25 0 1 0 11 8a1.25 1.25 0 0 0-2.5 0ZM5 12.75a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0ZM8.5 12.75a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0Z"
            /></svg
        ></span>
        Review
      </div>
    </li>
    <li class="ms-sortable-list__item">
      <div
        class="ms-flex ms-flex--display-flex ms-flex--flex-direction-row ms-layout ms-layout--align-items-center ms-layout--gap-size-xs"
      >
        <span class="ms-sortable-list__handle" aria-hidden="true"
          ><svg viewBox="0 0 16 16" fill="currentColor">
            <path
              d="M5 3.25a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0ZM8.5 3.25a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0ZM5 8a1.25 1.25 0 1 0 2.5 0A1.25 1.25 0 0 0 5 8ZM8.5 8A1.25 1.25 0 1 0 11 8a1.25 1.25 0 0 0-2.5 0ZM5 12.75a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0ZM8.5 12.75a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0Z"
            /></svg
        ></span>
        Published
      </div>
    </li>
  </ul>
</div>
```

## Usage

```html
<div class="ms-sortable-list">
  <ul class="ms-sortable-list__items" role="list" aria-label="Stages">
    <li class="ms-sortable-list__item" data-state="dragging">
      <span
        class="ms-sortable-list__handle"
        role="button"
        tabindex="0"
        aria-label="Move Draft"
        aria-keyshortcuts="ArrowUp ArrowDown"
      >
        <svg aria-hidden="true">…</svg>
      </span>
      Draft
    </li>
    <li class="ms-sortable-list__item" data-drop="after">…</li>
  </ul>
  <span class="ms-visually-hidden" role="status">Draft: 2 of 3</span>
</div>
```

ui-core has the look, your script does the moving:

| Attribute                      | On       | When                                                       |
| ------------------------------ | -------- | ---------------------------------------------------------- |
| `draggable="true"`             | the item | its handle is pressed, so its text can still be selected   |
| `data-state="dragging"`        | the item | it is being dragged                                        |
| `data-drop="before"` · `after` | the item | another one is over it: a line on the side it will land on |

- **The handle is a `span`** with `role="button"`: Firefox starts no drag from a `<button>`.
- **The keyboard moves an item too:** ↑ and ↓ on its handle. Say where it went in the `role="status"`.
- **Dragging needs a mouse or a trackpad:** it is the browser's own, which a touch screen may not start.
  Where a list has to be sorted on a phone, add "Move up" and "Move down" to the item's menu.

In React, `<SortableList>` does all of it, see the
[`@mainset/react` components](https://github.com/mainset/ui-stack/blob/main/packages/react/docs/components.md#sortable-list).

Tokens: `--ms-sortable-list-*` (`-gap`: between the items).
