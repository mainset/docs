# Selection bar

What to do with the selected rows of a table.

> [!NOTE]
> It needs a script, so there is no example here. The working one is on the [Design system page](/en/docs/ui-core/design-system#selection).

## Usage

```html
<div
  class="ms-selection-bar"
  data-state="open"
  role="group"
  aria-labelledby="selected"
  tabindex="-1"
>
  <div class="ms-selection-bar__summary">
    <span class="ms-selection-bar__count" id="selected" role="status">
      3 selected
    </span>
    <button class="… ms-button" aria-label="Clear the selection">…</button>
  </div>
  <div class="ms-selection-bar__actions">
    <button class="… ms-button">Send a reminder</button>
  </div>
</div>
```

What to do with the selected rows, on a panel at the bottom of the viewport. It goes after the list,
in the same parent: `position: sticky`, so it stays in view as long as the list does, and never
covers its last row. While nothing is selected keep it in the page, empty, with
`data-state="closed"` and no `role`: only a status that was there before is announced. When the
button that emptied the selection had the focus, move it to the bar.
Tokens: `--ms-selection-bar-*` (`-offset`: how far from the bottom).
