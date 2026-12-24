# Meter

An amount used against a limit.

## Example

```html preview
<div
  role="meter"
  aria-labelledby="meter-1"
  aria-valuemin="0"
  aria-valuemax="25"
  aria-valuenow="18"
  aria-valuetext="18 / 25"
  class="ms-meter"
>
  <span class="ms-meter__label" id="meter-1">Seats</span>
  <span class="ms-meter__value">18 / 25</span>
  <div
    class="ms-progress ms-progress--size-sm"
    style="--ms-progress-value: 0.72"
  >
    <span class="ms-progress__bar"></span>
  </div>
</div>
<div
  role="meter"
  aria-labelledby="meter-2"
  aria-valuemin="0"
  aria-valuemax="5000"
  aria-valuenow="4200"
  aria-valuetext="4,200 / 5,000 recipients"
  class="ms-meter"
>
  <span class="ms-meter__label" id="meter-2">Recipients this month</span>
  <span class="ms-meter__value">4,200 / 5,000 recipients</span>
  <div
    class="ms-progress ms-progress--size-sm ms-tone-warning"
    style="--ms-progress-value: 0.84"
  >
    <span class="ms-progress__bar"></span>
  </div>
</div>
```

## Usage

```html
<div
  class="ms-meter"
  role="meter"
  aria-labelledby="recipients-label"
  aria-valuemin="0"
  aria-valuemax="5000"
  aria-valuenow="4200"
  aria-valuetext="4,200 / 5,000 recipients"
>
  <span class="ms-meter__label" id="recipients-label">This month</span>
  <span class="ms-meter__value">4,200 / 5,000 recipients</span>
  <div
    class="ms-progress ms-progress--size-sm ms-tone-warning"
    style="--ms-progress-value: 0.84"
  >
    <span class="ms-progress__bar"></span>
  </div>
</div>
```

An amount used against a limit (recipients this month, storage): the label and the amount on one
row, an `ms-progress` bar under them in a tone (`warning` from 80% of the limit, `error` at it).
It's a `meter`, not a `progressbar`: a measurement within a range, not a task that finishes. Its
label and amount are inside it, so it's named by the label and read once, with the amount as its
`aria-valuetext`. Over the limit, `aria-valuenow` stays at the maximum and the text tells the
real amount ("5,500 / 5,000"). Without a limit it's the label and the amount only, with no role
and no bar. Tokens: `--ms-meter-*`.
