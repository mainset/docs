# Settings section

A group of settings: a [page header](./page-header.md) in the body of a [card](../03-elements/01-layout/card.md), the buttons in the card's footer.

## Example

```html preview
<section
  class="ms-card ms-card--flush ms-background ms-border ms-surface"
  aria-labelledby="settings-section-1"
>
  <div class="ms-card__body">
    <div
      class="ms-flex ms-flex--display-flex ms-flex--flex-direction-column ms-layout ms-layout--gap-size-base"
    >
      <header class="ms-block-page-header">
        <div class="ms-block-page-header__text">
          <div class="ms-block-page-header__title">
            <h3
              class="ms-heading ms-text ms-text--size-base"
              id="settings-section-1"
            >
              Project
            </h3>
          </div>
          <p
            class="ms-text ms-text--color-muted ms-text--size-sm ms-text--readable-width"
          >
            Shown to everyone in the workspace.
          </p>
        </div>
      </header>
      <div class="ms-field">
        <label class="ms-label" for="settings-section-2">Name</label>
        <input
          class="ms-control ms-control--size-base ms-input"
          type="text"
          id="settings-section-2"
          value="storefront"
        />
      </div>
    </div>
  </div>
  <div class="ms-card__footer">
    <div
      class="ms-flex ms-flex--display-flex ms-flex--flex-direction-row ms-flex--flex-wrap-wrap ms-layout ms-layout--align-items-center ms-layout--gap-size-xs"
    >
      <div class="ms-flex__item ms-flex__item--flex-grow-1">
        <span class="ms-text ms-text--color-muted ms-text--size-sm">
          Last saved yesterday
        </span>
      </div>
      <div
        class="ms-flex ms-flex--display-flex ms-flex--flex-direction-row ms-flex--flex-wrap-wrap ms-layout ms-layout--align-items-center ms-layout--gap-size-xs"
      >
        <button
          class="ms-background ms-border ms-surface ms-surface--hover-all ms-surface--variant-solid ms-control ms-control--size-base ms-button"
          type="button"
        >
          Save changes
        </button>
      </div>
    </div>
  </div>
</section>
```

## Usage

There are no classes of its own: it is `ms-block-page-header` inside `ms-card__body`, with the
actions and a note in `ms-card__footer`. Name the card with `aria-labelledby`, by its title. In React
it is the `SettingsSection` of `@mainset/react/blocks`.

Give a dangerous action a section to itself, with its button in the footer and nothing in between:
the title says what it does, the sentence under it what goes away.
