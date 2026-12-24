# Button group

Buttons that belong together, joined into one.

## Example

```html preview
<div
  class="ms-flex ms-flex--display-flex ms-flex--flex-direction-row ms-flex--flex-wrap-wrap ms-layout ms-layout--align-items-center ms-layout--gap-size-sm"
>
  <div role="group" class="ms-button-group" aria-label="Release">
    <button
      class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-base ms-button"
      type="button"
    >
      View logs
    </button>
    <button
      class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-base ms-button"
      type="button"
    >
      Compare
    </button>
    <button
      class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-base ms-button ms-tone-error"
      type="button"
    >
      Roll back
    </button>
  </div>
  <div role="group" class="ms-button-group" aria-label="Deploy">
    <button
      class="ms-background ms-border ms-surface ms-surface--hover-all ms-surface--variant-solid ms-control ms-control--size-base ms-button"
      type="button"
    >
      Deploy
    </button>
    <button
      class="ms-background ms-border ms-surface ms-surface--hover-all ms-surface--variant-solid ms-control ms-control--size-base ms-button ms-button--icon"
      aria-label="More ways to deploy"
      type="button"
    >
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
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>
  </div>
</div>
```

## Usage

```html
<div class="ms-button-group" role="group" aria-label="Release">
  <button class="… ms-button">View logs</button>
  <button class="… ms-button">Roll back</button>
</div>
```

Buttons of one size that belong together, joined with a hairline between them. The group rounds the
corners and draws the frame, the buttons in it are square; the focus ring lies inside the focused
one, so nothing clips it. `--vertical` puts them one under the other. In a line too short for all of
them the labels wrap. Tokens: `--ms-button-group-radius` (8px; set 6px for `sm` buttons beside
others of that size), `--ms-button-group-line-color` and `-line-opacity` (the frame and the lines).
