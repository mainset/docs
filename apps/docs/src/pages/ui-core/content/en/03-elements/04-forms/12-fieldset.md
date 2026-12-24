# Fieldset and radio cards

Controls that belong together, under one name.

## Example

```html preview
<fieldset class="ms-fieldset" aria-describedby="fieldset-1-hint">
  <legend class="ms-fieldset__legend ms-label">Notify me about</legend>
  <p class="ms-field__hint" id="fieldset-1-hint">
    Sent to the project’s owner.
  </p>
  <div class="ms-fieldset__content">
    <label class="ms-choice">
      <span class="ms-checkbox">
        <input
          type="checkbox"
          class="ms-checkbox__input"
          name="topics"
          checked
          value="deploys"
        />
        <svg class="ms-checkbox__icon" viewBox="0 0 16 16" aria-hidden="true">
          <path class="ms-checkbox__check" d="M3.75 8.25l2.75 2.75 5.75-6" />
          <path class="ms-checkbox__dash" d="M4.5 8h7" />
        </svg>
      </span>
      <span>Failed deploys</span>
    </label>
    <label class="ms-choice">
      <span class="ms-checkbox">
        <input
          type="checkbox"
          class="ms-checkbox__input"
          name="topics"
          value="billing"
        />
        <svg class="ms-checkbox__icon" viewBox="0 0 16 16" aria-hidden="true">
          <path class="ms-checkbox__check" d="M3.75 8.25l2.75 2.75 5.75-6" />
          <path class="ms-checkbox__dash" d="M4.5 8h7" />
        </svg>
      </span>
      <span>Invoices</span>
    </label>
  </div>
</fieldset>
<fieldset class="ms-fieldset">
  <legend class="ms-fieldset__legend ms-label">Who can see it</legend>
  <div class="ms-fieldset__content">
    <div
      class="ms-grid ms-grid--display-grid ms-grid--columns-1 ms-grid--columns@md ms-layout ms-layout--gap-size-base"
      style="--ms-grid-columns-at-md: repeat(2, minmax(0, 1fr))"
    >
      <label class="ms-choice ms-choice--card">
        <input
          type="radio"
          class="ms-radio"
          name="visibility"
          checked
          value="team"
        />
        <span>
          The team
          <span class="ms-choice__hint">Everyone in the workspace</span>
        </span>
      </label>
      <label class="ms-choice ms-choice--card">
        <input type="radio" class="ms-radio" name="visibility" value="link" />
        <span>
          Anyone with the link
          <span class="ms-choice__hint">No account needed</span>
        </span>
      </label>
    </div>
  </div>
</fieldset>
```

## Usage

```html
<fieldset class="ms-fieldset" aria-describedby="topics-hint topics-error">
  <legend class="ms-fieldset__legend ms-label">Notify me about</legend>
  <p class="ms-field__hint" id="topics-hint">Sent to the project’s owner.</p>
  <div class="ms-fieldset__content">
    <label class="ms-choice">…</label>
    <label class="ms-choice">…</label>
  </div>
  <p class="ms-field__error" id="topics-error">Choose at least one</p>
</fieldset>
```

Controls that belong together (checkboxes, radios, the fields of an address): the browser's frame is
gone, the legend is an [`ms-label`](./field.md), the hint and the error are the field's.
Tokens: `--ms-fieldset-gap` (between the choices), `--ms-fieldset-legend-gap`,
`--ms-fieldset-content-gap`.
