# Pagination

## Example

```html preview
<nav aria-label="Pagination" class="ms-pagination ms-pagination--size-sm">
  <ul class="ms-pagination__list">
    <li>
      <a
        class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-sm ms-button ms-button--icon"
        href="#example"
        aria-label="Previous page"
      >
        <span
          class="ms-pagination__arrow ms-pagination__arrow--start"
          aria-hidden="true"
        ></span>
      </a>
    </li>
    <li>
      <a
        class="ms-pagination__page ms-background ms-border ms-surface ms-surface--hover-all ms-surface--variant-ghost ms-control ms-control--size-sm ms-button ms-tone-base"
        href="#example"
        aria-label="Page 1"
      >
        1
      </a>
    </li>
    <li><span class="ms-pagination__ellipsis" aria-hidden="true">…</span></li>
    <li>
      <a
        class="ms-pagination__page ms-background ms-border ms-surface ms-surface--hover-all ms-surface--variant-ghost ms-control ms-control--size-sm ms-button ms-tone-base"
        href="#example"
        aria-label="Page 5"
      >
        5
      </a>
    </li>
    <li>
      <a
        class="ms-pagination__page ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-sm ms-button"
        href="#example"
        aria-label="Page 6"
        aria-current="page"
      >
        6
      </a>
    </li>
    <li>
      <a
        class="ms-pagination__page ms-background ms-border ms-surface ms-surface--hover-all ms-surface--variant-ghost ms-control ms-control--size-sm ms-button ms-tone-base"
        href="#example"
        aria-label="Page 7"
      >
        7
      </a>
    </li>
    <li><span class="ms-pagination__ellipsis" aria-hidden="true">…</span></li>
    <li>
      <a
        class="ms-pagination__page ms-background ms-border ms-surface ms-surface--hover-all ms-surface--variant-ghost ms-control ms-control--size-sm ms-button ms-tone-base"
        href="#example"
        aria-label="Page 20"
      >
        20
      </a>
    </li>
    <li>
      <a
        class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-sm ms-button ms-button--icon"
        href="#example"
        aria-label="Next page"
      >
        <span
          class="ms-pagination__arrow ms-pagination__arrow--end"
          aria-hidden="true"
        ></span>
      </a>
    </li>
  </ul>
</nav>
```

## Usage

```html
<nav class="ms-pagination ms-pagination--size-sm" aria-label="Pagination">
  <ul class="ms-pagination__list">
    <li>
      <button class="ms-button ms-button--icon …" aria-label="Previous page">
        <span
          class="ms-pagination__arrow ms-pagination__arrow--start"
          aria-hidden="true"
        ></span>
      </button>
    </li>
    <li>
      <button class="ms-button ms-pagination__page …" aria-label="Page 1">
        1
      </button>
    </li>
    <li><span class="ms-pagination__ellipsis" aria-hidden="true">…</span></li>
    <li>
      <button
        class="ms-button ms-pagination__page …"
        aria-current="page"
        aria-label="Page 6"
      >
        6
      </button>
    </li>
    …
  </ul>
</nav>
```

Pages are buttons (`buttonRecipe()`, or links with `btnAs="a"`) at least as wide as they are
tall; give them the `ctlSize` of `ms-pagination--size-*`, which sizes the ellipses. The current
page is a plain button, the others are `ghost` ones in the `base` tone, so only one looks pressed
in. The arrows (`__arrow--start`, `__arrow--end`) are drawn in CSS and turn with the direction.
`paginationRange({ page, pageCount, siblingCount, boundaryCount })` returns which pages to show,
with `'ellipsis'` for the gaps, for any template. Its length doesn't change between pages, so the
buttons don't move under the pointer.
