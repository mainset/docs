# Command palette

A dialog near the top of the screen: a search field over a list of [menu](./menu.md) rows.

> [!NOTE]
> It needs a script, so there is no example here. The working one is on the [Design system page](/en/docs/ui-core/design-system#command-palette).

## Usage

```html
<div class="ms-overlay ms-overlay--placement-center">
  <div
    class="ms-dialog ms-command-palette"
    role="dialog"
    aria-modal="true"
    aria-label="Command palette"
    data-state="open"
  >
    <div class="ms-command-palette__search">
      <svg viewBox="0 0 16 16" aria-hidden="true">…</svg>
      <input
        class="ms-command-palette__input"
        role="combobox"
        aria-label="Search"
        aria-expanded="true"
        aria-controls="commands"
        aria-activedescendant="command-deploys"
        placeholder="Search…"
      />
      <button class="… ms-button ms-button--icon" aria-label="Close">…</button>
    </div>
    <div class="ms-command-palette__list">
      <div role="listbox" id="commands" aria-label="Commands">
        <div role="group" aria-labelledby="go-to">
          <div class="ms-menu__group-label" id="go-to" aria-hidden="true">
            Go to
          </div>
          <a
            class="ms-menu__item"
            role="option"
            id="command-deploys"
            tabindex="-1"
            aria-selected="true"
            data-active="true"
            href="/deploys"
          >
            <span class="ms-menu__item-text">Deploys</span>
            <span class="ms-menu__item-shortcut">
              <kbd class="ms-keyboard-key">D</kbd>
            </span>
          </a>
        </div>
      </div>
    </div>
  </div>
</div>
```

- 560px wide and 12% of the screen from its top (`--ms-command-palette-width`, `-offset`); on a phone it
  fills the width right at the top. It is half the screen high at most, the keyboard has the other half.
- `ms-menu__item-shortcut` holds the keys at a row's end; on a touch screen it isn't shown.
