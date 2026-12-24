# Secret value

A secret that is shown on request.

> [!NOTE]
> Revealing it is script: this is the markup alone. In React the `SecretValue` does it.

## Example

```html preview
<div
  role="group"
  aria-label="API_KEY"
  class="ms-secret-value"
  data-state="hidden"
  style="--ms-secret-value-duration: 30s"
>
  <span class="ms-secret-value__value" translate="no">
    <span class="ms-secret-value__mask" aria-hidden="true">••••••••••••</span>
    <span class="ms-visually-hidden">Hidden</span>
  </span>
  <button
    class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-sm ms-button"
    type="button"
  >
    Reveal
  </button>
  <button
    class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-sm ms-button ms-button--icon"
    type="button"
    aria-label="Copy"
  >
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
      <path
        d="M10.5 3.5v-.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h.5"
      />
    </svg>
  </button>
</div>
```

## Usage

```html
<div
  class="ms-secret-value"
  data-state="hidden"
  role="group"
  aria-label="API_KEY"
>
  <span class="ms-secret-value__value" translate="no">
    <span class="ms-secret-value__mask" aria-hidden="true">••••••••••••</span>
    <span class="ms-visually-hidden">Hidden</span>
  </span>
  <button class="ms-button …" type="button">Reveal</button>
</div>

<div
  class="ms-secret-value"
  data-state="revealed"
  role="group"
  aria-label="API_KEY"
  style="--ms-secret-value-duration: 30s"
>
  <span class="ms-secret-value__value" translate="no">sk_live_…</span>
  <span class="ms-secret-value__timer" role="timer">Hides in 30 s</span>
  <button class="ms-button …" type="button">Hide</button>
</div>
```

A secret shown on request: `data-state` is `hidden`, `revealing` or `revealed`. While hidden,
the box holds a fixed-length `__mask` (it must not tell the value's length) and a visually hidden
word for screen readers. Once revealed, the value is the box's text (never an attribute: no
`title`, no input `value`) and a click selects all of it. When it hides by itself, a `__timer` tells
the time left, and a bar along the box's bottom edge runs out over `--ms-secret-value-duration`, in
the tone (`ms-tone-*`): the script hides the value and removes it from the page, the bar only
shows the time. Without a duration there's no bar.
