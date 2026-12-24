# Tag

A small value a person chose and can take away.

## Example

```html preview
<span class="ms-tag ms-tag--size-base">
  <span class="ms-tag__label" id="tag-1-label">Production</span>
  <button
    type="button"
    class="ms-tag__remove"
    id="tag-1-remove"
    aria-label="Remove"
    aria-labelledby="tag-1-remove tag-1-label"
  >
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
    >
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  </button>
</span>
<span class="ms-tag ms-tag--size-base">
  <span class="ms-tag__label" id="tag-2-label">Failed deploys</span>
  <button
    type="button"
    class="ms-tag__remove"
    id="tag-2-remove"
    aria-label="Remove"
    aria-labelledby="tag-2-remove tag-2-label"
  >
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
    >
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  </button>
</span>
<span class="ms-tag ms-tag--size-sm">
  <span class="ms-tag__label" id="tag-3-label">node 22</span>
</span>
```

## Usage

```html
<span class="ms-tag ms-tag--size-base">
  <span class="ms-tag__label" id="env-label">Production</span>
  <button
    type="button"
    class="ms-tag__remove"
    id="env-remove"
    aria-label="Remove"
    aria-labelledby="env-remove env-label"
  >
    <!-- CLOSE_ICON__SVG from @mainset/ui-core -->
  </button>
</span>
```

A small value the person chose and can take away: a filter, a recipient, a chosen option. A
**badge** says what state something is in, and nobody removes it; a **tag** is a value somebody
put there. So a tag is always neutral, however many stand in a row, and a badge may take a tone.

- `tagSize`: `base` 24px · `sm` 20px.
- The × takes clicks on 24px in both sizes, without making the tag taller: keep 4px between tags.
- A text longer than `--ms-tag-max-width` (15rem) is cut with an ellipsis; give the tag a `title`
  where that can happen.
