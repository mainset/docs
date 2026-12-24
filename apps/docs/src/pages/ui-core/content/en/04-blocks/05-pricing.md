# Pricing

Plans side by side, one of them highlighted at most.

## Example

```html preview
<ul role="list" class="ms-block-pricing">
  <li class="ms-block-pricing__plan ms-card ms-background ms-border ms-surface">
    <div
      class="ms-block-pricing__header ms-flex ms-flex--display-flex ms-flex--flex-direction-column ms-layout ms-layout--gap-size-xs"
    >
      <div class="ms-block-pricing__title">
        <h3 class="ms-heading ms-text ms-text--size-base">Hobby</h3>
      </div>
      <p class="ms-text ms-text--color-muted ms-text--size-sm">
        For a first project.
      </p>
    </div>
    <p class="ms-block-pricing__price">
      <span class="ms-text ms-text--size-xxl ms-text--weight-semibold">€0</span>
    </p>
    <div class="ms-block-pricing__action">
      <button
        class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-base ms-button ms-button--full-width"
        type="button"
      >
        Start free
      </button>
    </div>
    <ul
      class="ms-block-pricing__features ms-tone-muted ms-flex ms-flex--display-flex ms-flex--flex-direction-column ms-layout ms-layout--gap-size-xs"
      role="list"
    >
      <li class="ms-list__item">
        <span class="ms-list__item-icon">
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M3.5 8.4l3 3 6-6.4" />
          </svg>
        </span>
        <span><span class="ms-text ms-text--size-sm">One project</span></span>
      </li>
      <li class="ms-list__item">
        <span class="ms-list__item-icon">
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M3.5 8.4l3 3 6-6.4" />
          </svg>
        </span>
        <span>
          <span class="ms-text ms-text--size-sm">Logs for a day</span>
        </span>
      </li>
    </ul>
  </li>
  <li
    class="ms-block-pricing__plan ms-block-pricing__plan--highlighted ms-card ms-background ms-border ms-surface"
  >
    <div
      class="ms-block-pricing__header ms-flex ms-flex--display-flex ms-flex--flex-direction-column ms-layout ms-layout--gap-size-xs"
    >
      <div class="ms-block-pricing__title">
        <h3 class="ms-heading ms-text ms-text--size-base">Team</h3>
      </div>
      <p class="ms-text ms-text--color-muted ms-text--size-sm">
        For a product that people rely on.
      </p>
    </div>
    <p class="ms-block-pricing__price">
      <span class="ms-text ms-text--size-xxl ms-text--weight-semibold">
        €24
      </span>
      <span class="ms-text ms-text--color-muted ms-text--size-sm">a month</span>
    </p>
    <div class="ms-block-pricing__action">
      <button
        class="ms-background ms-border ms-surface ms-surface--hover-all ms-surface--variant-solid ms-control ms-control--size-base ms-button ms-button--full-width"
        type="button"
      >
        Try it for 14 days
      </button>
    </div>
    <ul
      class="ms-block-pricing__features ms-tone-muted ms-flex ms-flex--display-flex ms-flex--flex-direction-column ms-layout ms-layout--gap-size-xs"
      role="list"
    >
      <li class="ms-list__item">
        <span class="ms-list__item-icon">
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M3.5 8.4l3 3 6-6.4" />
          </svg>
        </span>
        <span><span class="ms-text ms-text--size-sm">Ten projects</span></span>
      </li>
      <li class="ms-list__item">
        <span class="ms-list__item-icon">
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M3.5 8.4l3 3 6-6.4" />
          </svg>
        </span>
        <span>
          <span class="ms-text ms-text--size-sm">Logs for 30 days</span>
        </span>
      </li>
    </ul>
  </li>
</ul>
```

## Usage

As many plans in a row as fit (`--ms-block-pricing-plan-min-width`), all of one height. A plan is a
card with four rows; browsers with `subgrid` (2023) line them up from plan to plan.

```html
<ul class="ms-block-pricing" role="list">
  <li
    class="ms-card ms-surface ms-block-pricing__plan ms-block-pricing__plan--highlighted"
  >
    <div class="ms-block-pricing__header">
      <div class="ms-block-pricing__title">
        <h3 class="ms-heading">Team</h3>
        <span class="ms-badge …">Most teams</span>
      </div>
      <p class="…">For a product that people rely on.</p>
    </div>
    <p class="ms-block-pricing__price">
      <span class="ms-text--size-xxl …">€24</span> a month
    </p>
    <div class="ms-block-pricing__action">…</div>
    <ul class="ms-block-pricing__features">
      <li class="ms-list__item">…</li>
    </ul>
  </li>
</ul>
```

`--highlighted` frames the plan to look at first in the tone.
