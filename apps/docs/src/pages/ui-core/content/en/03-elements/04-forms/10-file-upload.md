# File upload

A place to choose files or drop them. The native input lies over the whole zone, unseen, so it
works with the keyboard, takes drops and submits with its form without a script.

> [!NOTE]
> The list of files is script: this is the markup alone. The working one is on the [Design system page](/en/docs/ui-core/design-system#file-upload).

## Example

```html preview
<div class="ms-field">
  <label class="ms-label" for="file-upload-1">Files to import</label>
  <label class="ms-file-upload">
    <input
      id="file-upload-1"
      type="file"
      title=""
      class="ms-file-upload__input"
      multiple
    />
    <span class="ms-file-upload__frame"></span>
    <svg
      class="ms-file-upload__icon"
      viewBox="0 0 20 20"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path
        d="M10 12.5v-8M6.75 7.25 10 4l3.25 3.25M4 12.5v2A1.5 1.5 0 0 0 5.5 16h9a1.5 1.5 0 0 0 1.5-1.5v-2"
      />
    </svg>
    <span class="ms-file-upload__text">
      <span class="ms-file-upload__title">Choose files or drop them here</span>
      <span class="ms-file-upload__hint">SQL or CSV, up to 1 GB each</span>
    </span>
  </label>
</div>
<ul role="list" class="ms-file-upload__list" aria-label="Files">
  <li class="ms-file-upload__item">
    <span
      id="file-upload-2-name"
      class="ms-file-upload__name"
      title="backup.sql.gz"
    >
      backup.sql.gz
    </span>
    <span class="ms-file-upload__meta">48 MB · 64%</span>
    <button
      class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-xs ms-button ms-button--icon"
      aria-label="Remove"
      id="file-upload-2-remove"
      aria-labelledby="file-upload-2-remove file-upload-2-name"
      type="button"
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
    <div
      role="progressbar"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow="64"
      class="ms-progress ms-progress--size-sm"
      style="--ms-progress-value: 0.64"
      aria-labelledby="file-upload-2-name"
    >
      <span class="ms-progress__bar"></span>
    </div>
  </li>
  <li class="ms-file-upload__item">
    <span
      id="file-upload-3-name"
      class="ms-file-upload__name"
      title="clients.csv"
    >
      clients.csv
    </span>
    <span class="ms-file-upload__meta">12 kB</span>
    <button
      class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-xs ms-button ms-button--icon"
      aria-label="Remove"
      id="file-upload-3-remove"
      aria-labelledby="file-upload-3-remove file-upload-3-name"
      type="button"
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
  </li>
</ul>
```

## Usage

```html
<label class="ms-file-upload">
  <input
    type="file"
    class="ms-file-upload__input"
    name="contract"
    accept=".pdf"
    title=""
  />
  <span class="ms-file-upload__frame"></span>
  <svg class="ms-file-upload__icon" aria-hidden="true">…</svg>
  <span class="ms-file-upload__text">
    <span class="ms-file-upload__title">Choose a file or drop it here</span>
    <span class="ms-file-upload__hint">PDF, up to 5 MB</span>
    <span class="ms-file-upload__files" aria-hidden="true">contract.pdf</span>
  </span>
</label>

<ul class="ms-file-upload__list" role="list" aria-label="Files">
  <li class="ms-file-upload__item">
    <span class="ms-file-upload__name" id="file-1">backup.sql.gz</span>
    <span class="ms-file-upload__meta">48 MB · 64%</span>
    <!-- buttonRecipe({ btnIsIcon: true, ctlSize: 'xs' }), CLOSE_ICON__SVG -->
    <button type="button" aria-label="Remove backup.sql.gz" …>…</button>
    <div class="ms-progress ms-progress--size-sm" role="progressbar" …>…</div>
    <!-- or <span class="ms-file-upload__error" role="alert">…</span> -->
  </li>
</ul>
```

- The `__frame` after the input draws the dashed edge and the focus ring in the input's own state
  (`:focus-visible`, `:disabled`, `aria-invalid`), so keep that order.
- Your script sets `data-dragging` on the label while files are over it, and writes the names of
  the chosen files into `__files`: the input's own text is unseen.
- `title=""` keeps the browser's "No file chosen" tooltip away.
- Customize: `--ms-file-upload-*` [tokens](../../02-theming/component-tokens.md#file-upload).
