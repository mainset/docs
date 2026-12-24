# Input group

One field frame around an input and what belongs to it: an icon, a prefix, a unit, a keyboard key,
a small button. As tall as an input of the same size, and it looks like one in every state.

## Example

```html preview
<div
  class="ms-grid ms-grid--display-grid ms-grid--columns-1 ms-grid--columns@md ms-layout ms-layout--gap-size-base"
  style="--ms-grid-columns-at-md: repeat(2, minmax(0, 1fr))"
>
  <div class="ms-field">
    <label class="ms-label" for="input-group-1">Search</label>
    <div class="ms-control ms-control--size-base ms-input-group">
      <span class="ms-input-group__start">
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
          <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4" />
        </svg>
      </span>
      <input
        class="ms-control ms-control--size-base ms-input"
        type="search"
        placeholder="Name or number"
        id="input-group-1"
      />
      <span class="ms-input-group__frame" aria-hidden="true"></span>
    </div>
  </div>
  <div class="ms-field">
    <label class="ms-label" for="input-group-2">Address</label>
    <div class="ms-control ms-control--size-base ms-input-group">
      <span id="input-group-3-start" class="ms-input-group__start">
        https://
      </span>
      <input
        class="ms-control ms-control--size-base ms-input"
        type="text"
        id="input-group-2"
        aria-describedby="input-group-3-start input-group-3-end"
        value="shop"
      />
      <span class="ms-input-group__frame" aria-hidden="true"></span>
      <span class="ms-input-group__end">
        <span id="input-group-3-end">.kolvane.example</span>
      </span>
    </div>
  </div>
</div>
```

## Usage

```html
<div class="ms-control ms-control--size-base ms-input-group">
  <span class="ms-input-group__start" id="domain-prefix">https://</span>
  <input
    class="ms-control ms-control--size-base ms-input"
    name="domain"
    placeholder="example.com"
    aria-label="Domain"
    aria-describedby="domain-prefix"
  />
  <span class="ms-input-group__frame" aria-hidden="true"></span>
  <span class="ms-input-group__end">
    <button type="button" class="ms-input-group__clear …" aria-label="Clear">
      <!-- buttonRecipe({ btnIsIcon: true, ctlSize: 'xs' }), CLOSE_ICON__SVG -->
    </button>
  </span>
</div>
```

- The `__frame` after the input draws the border, the fill and the focus ring from the input's own
  state (`:focus`, `:disabled`, `[readonly]`, `aria-invalid`, `:user-invalid`), so keep that order.
  `ms-input-group--disabled` (`ingIsDisabled`) beside `disabled` on the input fades the rest too; a
  disabled `<fieldset>` does it by itself.
- `__start` and `__end` take an icon (`svg`), text or small buttons (`ms-button`), which get a
  size that fits the frame.
- `__clear` shows while the input has a value: it hides with `:placeholder-shown`, so the input
  needs a `placeholder` (a space will do). Emptying the input is your script's.
- Customize: `--ms-input-*` for the frame,
  `--ms-input-group-*` [tokens](../../02-theming/component-tokens.md#input-group) for the add-ons.
