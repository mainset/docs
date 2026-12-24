# Number input

A number typed as text, with − / + buttons in the frame of an [input group](./input-group.md).

> [!NOTE]
> Stepping and reading the number are script: this is the markup alone. The working one is on the [Design system page](/en/docs/ui-core/design-system#numbers-and-dates).

## Example

```html preview
<div
  class="ms-grid ms-grid--display-grid ms-grid--columns-1 ms-grid--columns@md ms-layout ms-layout--gap-size-base"
  style="--ms-grid-columns-at-md: repeat(2, minmax(0, 1fr))"
>
  <div class="ms-field">
    <label class="ms-label" for="number-input-1">Replicas</label>
    <div
      class="ms-number-input ms-control ms-control--size-base ms-input-group"
    >
      <input
        class="ms-control ms-control--size-base ms-input"
        type="text"
        inputmode="numeric"
        autocomplete="off"
        aria-describedby="number-input-1-hint"
        id="number-input-1"
        role="spinbutton"
        aria-valuenow="2"
        aria-valuetext="2"
        aria-valuemin="1"
        aria-valuemax="10"
        value="2"
      />
      <span class="ms-input-group__frame" aria-hidden="true"></span>
      <span class="ms-input-group__end">
        <button
          class="ms-number-input__step ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-xs ms-button ms-button--icon"
          aria-controls="number-input-1"
          aria-label="Decrease"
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
            <path d="M3.5 8h9" />
          </svg>
        </button>
        <button
          class="ms-number-input__step ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-xs ms-button ms-button--icon"
          aria-controls="number-input-1"
          aria-label="Increase"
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
            <path d="M3.5 8h9M8 3.5v9" />
          </svg>
        </button>
      </span>
    </div>
    <p class="ms-field__hint" id="number-input-1-hint">From 1 to 10</p>
  </div>
  <div class="ms-field">
    <label class="ms-label" for="number-input-2">Monthly budget</label>
    <div
      class="ms-number-input ms-control ms-control--size-base ms-input-group"
    >
      <input
        class="ms-control ms-control--size-base ms-input"
        type="text"
        autocomplete="off"
        id="number-input-2"
        role="spinbutton"
        aria-valuenow="1250"
        aria-valuetext="€1,250.00"
        value="€1,250.00"
      />
      <span class="ms-input-group__frame" aria-hidden="true"></span>
      <span class="ms-input-group__end">
        <button
          class="ms-number-input__step ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-xs ms-button ms-button--icon"
          aria-controls="number-input-2"
          aria-label="Decrease"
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
            <path d="M3.5 8h9" />
          </svg>
        </button>
        <button
          class="ms-number-input__step ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-xs ms-button ms-button--icon"
          aria-controls="number-input-2"
          aria-label="Increase"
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
            <path d="M3.5 8h9M8 3.5v9" />
          </svg>
        </button>
      </span>
    </div>
  </div>
</div>
```

## Usage

```html
<div class="ms-control ms-control--size-base ms-input-group ms-number-input">
  <input
    class="ms-control ms-control--size-base ms-input"
    role="spinbutton"
    inputmode="numeric"
    aria-label="Replicas"
    aria-valuenow="2"
    aria-valuemin="1"
    aria-valuemax="10"
    value="2"
  />
  <span class="ms-input-group__frame" aria-hidden="true"></span>
  <span class="ms-input-group__end">
    <!-- buttonRecipe({ btnIsIcon: true, ctlSize: 'xs' }) + "ms-number-input__step" -->
    <button type="button" tabindex="-1" aria-label="Decrease" …>…</button>
    <button type="button" tabindex="-1" aria-label="Increase" …>…</button>
  </span>
</div>
```

The stepping, the arrow keys and reading the typed number are your script's (`NumberInput` in
React). Without one, use `<input type="number" class="… ms-input">`.
