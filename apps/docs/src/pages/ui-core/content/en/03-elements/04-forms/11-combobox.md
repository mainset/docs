# Combobox

A field that picks from a list, one value or several. It looks like `ms-input` in every state and has
the chevron of `ms-select`; the list is a [menu](../06-overlays/menu.md) panel with a `listbox` in it. The markup is
below, the behaviour (filtering, `aria-activedescendant`, position) is yours in plain HTML; the React
`Combobox` brings it.

> [!NOTE]
> The list and the search are script: this is the markup alone. The working one is on the [Design system page](/en/docs/ui-core/design-system#combobox).

## Example

```html preview
<div
  class="ms-grid ms-grid--display-grid ms-grid--columns-1 ms-grid--columns@md ms-layout ms-layout--gap-size-base"
  style="--ms-grid-columns-at-md: repeat(2, minmax(0, 1fr))"
>
  <div class="ms-field">
    <label class="ms-label" for="combobox-1">Region</label>
    <div class="ms-select ms-combobox">
      <div class="ms-combobox__field ms-control ms-control--size-base">
        <div class="ms-combobox__values">
          <input
            autocomplete="off"
            autocorrect="off"
            spellcheck="false"
            id="combobox-1"
            role="combobox"
            class="ms-combobox__input"
            aria-expanded="false"
            type="text"
            aria-autocomplete="list"
            value="Frankfurt"
          />
          <span class="ms-combobox__box"></span>
        </div>
        <button
          class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-xs ms-button ms-button--icon"
          aria-label="Clear"
          tabindex="-1"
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
      </div>
    </div>
  </div>
  <div class="ms-field">
    <label class="ms-label" for="combobox-2">Notify</label>
    <div class="ms-select ms-combobox ms-combobox--multiple">
      <div class="ms-combobox__field ms-control ms-control--size-base">
        <div class="ms-combobox__values">
          <span class="ms-tag ms-tag--size-base">
            <span class="ms-tag__label" id="combobox-3-label">
              Olena Marchuk
            </span>
            <button
              type="button"
              class="ms-tag__remove"
              id="combobox-3-remove"
              aria-label="Remove"
              aria-labelledby="combobox-3-remove combobox-3-label"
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
            <span class="ms-tag__label" id="combobox-4-label">Priya Raman</span>
            <button
              type="button"
              class="ms-tag__remove"
              id="combobox-4-remove"
              aria-label="Remove"
              aria-labelledby="combobox-4-remove combobox-4-label"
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
          <input
            autocomplete="off"
            autocorrect="off"
            spellcheck="false"
            id="combobox-2"
            role="combobox"
            class="ms-combobox__input"
            aria-expanded="false"
            type="text"
            aria-autocomplete="list"
            size="1"
            value=""
          />
          <span class="ms-combobox__box"></span>
        </div>
      </div>
    </div>
  </div>
</div>
```

## Usage

```html
<div class="ms-select ms-combobox ms-combobox--multiple">
  <div class="ms-combobox__field ms-control ms-control--size-base">
    <div class="ms-combobox__values">
      <span class="ms-tag ms-tag--size-base">
        <span class="ms-tag__label">Warsaw</span>
      </span>
      <input
        class="ms-combobox__input"
        role="combobox"
        aria-label="Regions"
        aria-autocomplete="list"
        aria-expanded="true"
        aria-controls="regions"
        aria-activedescendant="regions-fra"
        size="1"
      />
      <span class="ms-combobox__box"></span>
    </div>
  </div>
  <div class="ms-popover ms-menu ms-combobox__popup">
    <div
      role="listbox"
      id="regions"
      aria-label="Regions"
      aria-multiselectable="true"
    >
      <div class="ms-menu__item" role="option" aria-selected="true">
        <span class="ms-menu__item-text">Warsaw</span>
        <svg
          class="ms-menu__item-indicator"
          viewBox="0 0 16 16"
          aria-hidden="true"
        >
          <path d="M3.75 8.25l2.75 2.75 5.75-6" />
        </svg>
      </div>
      <div
        class="ms-menu__item"
        id="regions-fra"
        role="option"
        aria-selected="false"
        data-active="true"
      >
        <span class="ms-menu__item-text">
          Frankfurt
          <span class="ms-menu__item-description">eu-central-1 · 19 ms</span>
        </span>
      </div>
    </div>
  </div>
</div>
```

- `__box`, after the input, draws the field (edge, fill, focus ring) from the input's own state:
  `:focus`, `aria-invalid="true"`, `:user-invalid`, `aria-readonly="true"`. Keep it last in `__values`.
- `--multiple` (`cmbIsMultiple`): the tags wrap and the field grows by whole rows. Small tags
  (`ms-tag--size-sm`) in the sizes `xs` and `sm`.
- `--disabled` (`cmbIsDisabled`) dims the whole field; a disabled `<fieldset>` does it too.
- `__icon` before the input is the chosen option's icon. A custom select has a `<button>` for its
  `__input`, with a `__placeholder` in it while nothing is chosen.
- The popup is as wide as `--ms-popover-anchor-width` and at most `--ms-popover-available-height`
  tall: set them where you position it.
