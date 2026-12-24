# Sign in

Signing in or up: a logo, other ways in and your own form in a card.

## Example

```html preview
<div class="ms-block-sign-in">
  <div class="ms-card ms-card--flush ms-background ms-border ms-surface">
    <div class="ms-card__body">
      <div
        class="ms-flex ms-flex--display-flex ms-flex--flex-direction-column ms-layout ms-layout--gap-size-base"
      >
        <header class="ms-block-page-header">
          <div class="ms-block-page-header__text">
            <div class="ms-block-page-header__title">
              <h2 class="ms-heading ms-text">Sign in</h2>
            </div>
          </div>
        </header>
        <div class="ms-block-sign-in__providers">
          <button
            class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-base ms-button ms-button--full-width"
            type="button"
          >
            Continue with a passkey
          </button>
        </div>
        <div class="ms-block-sign-in__divider">or</div>
        <div
          class="ms-flex ms-flex--display-flex ms-flex--flex-direction-column ms-layout ms-layout--gap-size-base"
        >
          <div class="ms-field">
            <label class="ms-label" for="sign-in-1">Email</label>
            <input
              class="ms-control ms-control--size-base ms-input"
              type="email"
              placeholder="you@example.com"
              id="sign-in-1"
            />
          </div>
          <button
            class="ms-background ms-border ms-surface ms-surface--hover-all ms-surface--variant-solid ms-control ms-control--size-base ms-button ms-button--full-width"
            type="button"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  </div>
</div>
```

## Usage

A narrow column (`--ms-block-sign-in-width`) with a `__logo` over a card. In the card: a page header,
`__providers` (full-width buttons), a `__divider` and the form.

```html
<div class="ms-block-sign-in">
  <div class="ms-block-sign-in__logo">…</div>
  <div class="ms-card ms-surface">
    <header class="ms-block-page-header">…</header>
    <div class="ms-block-sign-in__providers">…</div>
    <div class="ms-block-sign-in__divider">or</div>
    <form>…</form>
  </div>
</div>
```
