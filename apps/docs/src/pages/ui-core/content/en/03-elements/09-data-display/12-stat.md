# Stat

A labelled number for a dashboard.

## Example

```html preview
<div
  class="ms-grid ms-grid--display-grid ms-grid--columns-1 ms-grid--columns@md ms-layout ms-layout--gap-size-base"
  style="--ms-grid-columns-at-md: repeat(2, minmax(0, 1fr))"
>
  <div class="ms-card ms-background ms-border ms-surface">
    <dl class="ms-stat">
      <dt class="ms-stat__label">Delivered</dt>
      <dd class="ms-stat__value">
        12,480
        <span class="ms-stat__unit">emails</span>
      </dd>
      <dd class="ms-stat__hint ms-stat__hint--toned ms-tone-success">
        +4% on last week
      </dd>
    </dl>
  </div>
  <div class="ms-card ms-background ms-border ms-surface">
    <dl class="ms-stat">
      <dt class="ms-stat__label">Bounce rate</dt>
      <dd class="ms-stat__value">0.4%</dd>
      <dd class="ms-stat__hint">Last 30 days</dd>
    </dl>
  </div>
</div>
```

## Usage

```html
<div
  class="ms-grid ms-grid--display-grid ms-grid--columns-1 ms-grid--columns@sm ms-layout ms-layout--gap-size-base"
  style="--ms-grid-columns-at-sm: repeat(2, minmax(0, 1fr))"
>
  <dl class="ms-card ms-surface ms-stat">
    <dt class="ms-stat__label">Delivered</dt>
    <dd class="ms-stat__value">
      12,480 <span class="ms-stat__unit">emails</span>
    </dd>
    <dd class="ms-stat__hint ms-stat__hint--toned ms-tone-success">
      +4% on last week
    </dd>
  </dl>
  <dl class="ms-card ms-surface ms-stat">
    <dt class="ms-stat__label">Bounce rate</dt>
    <dd class="ms-stat__value">0.4%</dd>
    <dd class="ms-stat__hint">Last 30 days</dd>
  </dl>
</div>
```

A labelled number for a dashboard: a muted label over a large value, an optional unit after it
and a hint under it (a period, a change). It's a `dl` of its own (the label is the term, the
value and the hint describe it), so a screen reader reads "Delivered, 12,480 emails", and one
stat needs no list around it. `__hint--toned` with a tone colors a change that is good or bad
news; its words carry the news ("+4%", "−2%"), the color only adds to them. Lay several out with
the [grid](../01-layout/grid.md), on [cards](../01-layout/card.md) or not. Tokens: `--ms-stat-*`.
