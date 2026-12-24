# Page header

The top of a page or of a section. The actions sit beside the text, and go under it where less than
`--ms-block-page-header-text-min-width` would be left for it.

## Example

```html preview
<header class="ms-block-page-header">
  <div class="ms-block-page-header__text">
    <div class="ms-block-page-header__title">
      <h2 class="ms-heading ms-text">Deploys</h2>
      <span
        class="ms-badge ms-badge--size-sm ms-background ms-border ms-surface"
      >
        Paused
      </span>
    </div>
    <p
      class="ms-text ms-text--color-muted ms-text--size-sm ms-text--readable-width"
    >
      Every release of this project, newest first.
    </p>
  </div>
  <div class="ms-block-page-header__actions">
    <button
      class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-base ms-button"
      type="button"
    >
      Settings
    </button>
    <button
      class="ms-background ms-border ms-surface ms-surface--hover-all ms-surface--variant-solid ms-control ms-control--size-base ms-button"
      type="button"
    >
      Deploy
    </button>
  </div>
</header>
```

## Usage

```html
<header class="ms-block-page-header">
  <div class="ms-block-page-header__breadcrumb">…</div>
  <div class="ms-block-page-header__text">
    <div class="ms-block-page-header__title">
      <h1 class="ms-heading">Deploys</h1>
      <span class="ms-badge …">Paused</span>
    </div>
    <p class="…">Every release of this project, newest first.</p>
  </div>
  <div class="ms-block-page-header__actions">
    <button class="… ms-button">Deploy</button>
  </div>
</header>
```

It has no look of its own: the parts inside are elements. A settings section is one in the `__body`
of a [card](../03-elements/01-layout/card.md), the buttons in the card's `__footer`.
