# Code block

A command or a file, with a button that copies it.

> [!NOTE]
> Copying is script: this is the markup alone. The working one is on the [Design system page](/en/docs/ui-core/design-system#code-block).

## Example

```html preview
<div class="ms-code-block">
  <pre
    dir="ltr"
    class="ms-code-block__pre"
  ><code class="ms-code-block__code" translate="no">kolvane deploy --prod</code></pre>
  <div class="ms-code-block__copy">
    <button
      class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-sm ms-button ms-button--icon"
      type="button"
      aria-label="Copy the command"
    >
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
        <path
          d="M10.5 3.5v-.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h.5"
        />
      </svg>
    </button>
  </div>
</div>
<div class="ms-code-block">
  <div class="ms-code-block__header">
    <span id="code-block-1" class="ms-code-block__title">kolvane.toml</span>
    <button
      class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-sm ms-button ms-button--icon"
      type="button"
      aria-label="Copy the file"
    >
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
        <path
          d="M10.5 3.5v-.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h.5"
        />
      </svg>
    </button>
  </div>
  <pre
    dir="ltr"
    class="ms-code-block__pre"
  ><code class="ms-code-block__code" translate="no">region = &quot;fra&quot;
replicas = 2</code></pre>
</div>
```

## Usage

```html
<div class="ms-code-block">
  <div class="ms-code-block__header">
    <span class="ms-code-block__title" id="config">kolvane.toml</span>
    <button class="… ms-button ms-button--icon" aria-label="Copy">…</button>
  </div>
  <pre
    class="ms-code-block__pre"
    dir="ltr"
    tabindex="0"
    role="region"
    aria-labelledby="config"
  ><code class="ms-code-block__code" translate="no">region = "fra"</code></pre>
</div>

<!-- no header: the copy button after the code, in a column of its own -->
<div class="ms-code-block">
  <pre
    class="ms-code-block__pre"
    dir="ltr"
  ><code class="ms-code-block__code" translate="no">kolvane deploy --prod</code></pre>
  <div class="ms-code-block__copy">
    <button class="… ms-button ms-button--icon" aria-label="Copy">…</button>
  </div>
</div>
```

Mono text on a sunken panel. Long lines scroll inside it; `ms-code-block--wrapped` wraps them. The copy
button never covers the code. Give the `pre` a `tabindex`, a `role` and a name where the code scrolls,
so a keyboard can scroll it (the React `CodeBlock` does it when needed). It has no colors for syntax:
put a highlighter's markup in the `code`. Tokens: `--ms-code-block-*`.
