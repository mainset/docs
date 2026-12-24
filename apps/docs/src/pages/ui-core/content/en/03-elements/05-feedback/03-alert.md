# Alert and toast

## Example

```html preview
<div
  role="alert"
  class="ms-alert ms-background ms-border ms-surface ms-surface--variant-soft ms-tone-warning"
>
  <span class="ms-alert__icon" aria-hidden="true">
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path
        d="M8 6v2.75M8 11v.05M7.1 2.4 1.6 11.9a1.05 1.05 0 0 0 .9 1.6h11a1.05 1.05 0 0 0 .9-1.6L8.9 2.4a1.05 1.05 0 0 0-1.8 0Z"
      />
    </svg>
  </span>
  <div class="ms-alert__body">
    <div class="ms-alert__content">
      <p class="ms-alert__title">Payment failed</p>
      <div class="ms-alert__description">Your card was declined.</div>
    </div>
    <div class="ms-alert__actions">
      <button
        type="button"
        class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-sm ms-button"
      >
        Update card
      </button>
    </div>
  </div>
</div>
<div
  role="status"
  class="ms-alert ms-background ms-border ms-surface ms-surface--variant-soft ms-tone-success"
>
  <span class="ms-alert__icon" aria-hidden="true">
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <circle cx="8" cy="8" r="6.25" />
      <path d="M5.5 8.2l1.75 1.75L10.6 6.4" />
    </svg>
  </span>
  <div class="ms-alert__body">
    <div class="ms-alert__content">
      <p class="ms-alert__title">Saved</p>
      <div class="ms-alert__description">Your changes are live.</div>
    </div>
  </div>
</div>
```

## Usage

```html
<div
  class="ms-alert ms-background ms-border ms-surface ms-surface--variant-soft ms-tone-warning"
  role="alert"
>
  <span class="ms-alert__icon" aria-hidden="true">…</span>
  <div class="ms-alert__body">
    <div class="ms-alert__content">
      <p class="ms-alert__title">Payment failed</p>
      <div class="ms-alert__description">Your card was declined.</div>
    </div>
    <div class="ms-alert__actions">…</div>
  </div>
</div>
```

Colors come from the surface + tone (`surfaceRecipe({ srfTheme, srfVariant })`): the fill and the
icon take the tone, the text stays dark. Give every alert an icon (or say the kind in words), so
the tone isn't told by color alone. Use `role="alert"` for urgent messages, `role="status"` for the
rest. Where the alert is narrow — on a phone, in a dialog or a card — the actions go under the text;
that's what `ms-alert__body` is for.

Toasts are alerts with `ms-toast` (a raised panel with a shadow, enter / exit animations) in an
`<ol class="ms-toast-region">`, fixed in the block-end / inline-end corner. Announce them through
a live region that is already in the page: one added together with its content may not be read.
