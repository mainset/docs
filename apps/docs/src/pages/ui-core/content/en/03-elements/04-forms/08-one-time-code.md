# One-time code

A short code (from an SMS, an authenticator app) in one cell per character. There is **one** real
input, laid over the cells with its text transparent, so pasting, autofill from a message,
password managers and screen readers work as with any input.

> [!NOTE]
> Writing into the cells is script: this is the markup alone. The working one is on the [Design system page](/en/docs/ui-core/design-system#numbers-and-dates).

## Example

```html preview
<div class="ms-field">
  <label class="ms-label" for="one-time-code-1">Code from the email</label>
  <div dir="ltr" class="ms-control ms-control--size-lg ms-one-time-code">
    <input
      autocomplete="one-time-code"
      autocorrect="off"
      spellcheck="false"
      inputmode="numeric"
      pattern=".{6}"
      id="one-time-code-1"
      type="text"
      class="ms-one-time-code__input"
      value="482"
    />
    <span aria-hidden="true" data-active class="ms-one-time-code__cell">4</span>
    <span aria-hidden="true" class="ms-one-time-code__cell">8</span>
    <span aria-hidden="true" class="ms-one-time-code__cell">2</span>
    <span aria-hidden="true" class="ms-one-time-code__cell">
      <span class="ms-one-time-code__caret"></span>
    </span>
    <span aria-hidden="true" class="ms-one-time-code__cell">
      <span class="ms-one-time-code__caret"></span>
    </span>
    <span aria-hidden="true" class="ms-one-time-code__cell">
      <span class="ms-one-time-code__caret"></span>
    </span>
  </div>
</div>
```

## Usage

```html
<div class="ms-control ms-control--size-lg ms-one-time-code" dir="ltr">
  <input
    class="ms-one-time-code__input"
    name="code"
    inputmode="numeric"
    autocomplete="one-time-code"
    pattern=".{6}"
    aria-label="Code"
    value="48"
  />
  <span class="ms-one-time-code__cell" aria-hidden="true">4</span>
  <span class="ms-one-time-code__cell" aria-hidden="true">8</span>
  <span class="ms-one-time-code__cell" aria-hidden="true" data-active>
    <span class="ms-one-time-code__caret"></span>
  </span>
  <!-- … one per character -->
</div>
```

- Your script writes the characters into the cells and moves `data-active` with the caret
  (`OneTimeCodeInput` in React). The cells take every other state from the input: `:focus`,
  `:disabled`, `[readonly]`, `aria-invalid`, `:user-invalid`.
- `__cell--split` on the first cell of the second half leaves a wider gap before it.
- `dir="ltr"`: a code reads left to right in every language. The row still starts at the start
  side of an RTL section.
- Cells are squares of the control's height that give way on a narrow screen. Customize:
  `--ms-one-time-code-*` [tokens](../../02-theming/component-tokens.md#one-time-code), and `--ms-input-*` for the
  look.
