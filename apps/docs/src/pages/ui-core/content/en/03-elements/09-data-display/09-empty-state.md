# Empty state

What a list, a table or a card shows when it has nothing.

## Example

```html preview
<div class="ms-empty-state ms-empty-state--size-base">
  <span class="ms-empty-state__icon" aria-hidden="true">
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path
        d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8L9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z"
      />
    </svg>
  </span>
  <p class="ms-empty-state__title">No projects yet</p>
  <div class="ms-empty-state__description">
    A project keeps its files, people and settings together.
  </div>
  <div class="ms-empty-state__actions">
    <button
      class="ms-background ms-border ms-surface ms-surface--hover-all ms-surface--variant-solid ms-control ms-control--size-base ms-button"
      type="button"
    >
      New project
    </button>
  </div>
</div>
```

## Usage

```html
<div class="ms-empty-state ms-empty-state--size-base">
  <span class="ms-empty-state__icon" aria-hidden="true"><svg>…</svg></span>
  <p class="ms-empty-state__title">No domains yet</p>
  <div class="ms-empty-state__description">
    Add the address your customers will type.
  </div>
  <div class="ms-empty-state__actions">
    <button class="… ms-button">Add a domain</button>
  </div>
</div>

<!-- it failed to load: announced, a toned icon, and a way to try again -->
<div class="ms-empty-state ms-empty-state--size-sm" role="alert">
  <span
    class="ms-empty-state__icon ms-empty-state__icon--toned ms-tone-error"
    aria-hidden="true"
    ><svg>…</svg></span
  >
  <p class="ms-empty-state__title">Couldn’t load the activity</p>
  <div class="ms-empty-state__actions">
    <button class="… ms-button">Try again</button>
  </div>
</div>
```

What a list, a table or a card shows when it has nothing: a title, one or two sentences and the
action that changes it, centered, in lines of about 42 characters
(`--ms-empty-state-text-width`). Everything but the title is optional. It has no border or
background: it sits in a card or a table cell (`<td colspan="4">`). `--size-base` fills a page area,
`--size-sm` a card or a cell. Tokens: `--ms-empty-state-*`.
