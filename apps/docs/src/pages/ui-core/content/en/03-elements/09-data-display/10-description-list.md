# Description list

The facts of one thing: a term and its value a row.

## Example

```html preview
<dl
  class="ms-description-list ms-description-list--divided ms-description-list--layout-row"
>
  <div class="ms-description-list__item">
    <dt class="ms-description-list__term">Region</dt>
    <dd class="ms-description-list__value">Frankfurt (eu-central)</dd>
  </div>
  <div class="ms-description-list__item">
    <dt class="ms-description-list__term">Status</dt>
    <dd class="ms-description-list__value">
      <span
        class="ms-badge ms-badge--size-sm ms-background ms-border ms-surface ms-surface--variant-soft ms-tone-success"
      >
        Live
      </span>
    </dd>
  </div>
  <div class="ms-description-list__item">
    <dt class="ms-description-list__term">Plan</dt>
    <dd class="ms-description-list__value">Team</dd>
  </div>
</dl>
```

## Usage

```html
<dl class="ms-description-list ms-description-list--layout-row">
  <div class="ms-description-list__item">
    <dt class="ms-description-list__term">Region</dt>
    <dd class="ms-description-list__value">Frankfurt (eu-central)</dd>
  </div>
  <div class="ms-description-list__item">
    <dt class="ms-description-list__term">Plan</dt>
    <dd class="ms-description-list__value">Team</dd>
  </div>
</dl>
```

The facts of one thing: muted terms, values in the text color. `--layout-row`: the terms are a
column `--ms-description-list-term-width` wide; where less than
`--ms-description-list-value-min-width` is left beside it (a phone, a narrow card), every value goes
under its term. `--layout-stacked`: always under it. `--divided`: a hairline between rows. A long value
(a URL, a key) breaks anywhere. Tokens: `--ms-description-list-*`.
