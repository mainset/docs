# Badge

A short label in one line: a status, a count, “New”.

## Example

```html preview
<span
  class="ms-badge ms-badge--size-sm ms-background ms-border ms-surface ms-surface--variant-soft ms-tone-success"
>
  Live
</span>
<span
  class="ms-badge ms-badge--size-sm ms-background ms-border ms-surface ms-surface--variant-soft ms-tone-warning"
>
  Pending
</span>
<span
  class="ms-badge ms-badge--size-sm ms-background ms-border ms-surface ms-surface--variant-soft ms-tone-error"
>
  Failed
</span>
<span
  class="ms-badge ms-badge--size-sm ms-background ms-border ms-surface ms-surface--variant-soft ms-tone-info"
>
  Building
</span>
<span class="ms-badge ms-badge--size-sm ms-background ms-border ms-surface">
  Draft
</span>
<span
  class="ms-badge ms-badge--size-sm ms-background ms-border ms-surface ms-surface--variant-solid"
>
  3
</span>
```

## Usage

```html
<span
  class="ms-badge ms-badge--size-sm ms-background ms-border ms-surface ms-surface--variant-soft ms-tone-success"
>
  Live
</span>
```

A short label in one line: a status, a count, "New". `badgeRecipe({ srfTheme, srfVariant, bdgSize })`
returns the classes. Without a variant it's neutral (`--ms-badge-background`, `--ms-badge-color`).
`bdgSize`: `base` 24px · `sm` 20px, for a table row or beside a heading. Use `soft` for statuses;
`solid` shouts, so keep it for a count that asks for attention.
