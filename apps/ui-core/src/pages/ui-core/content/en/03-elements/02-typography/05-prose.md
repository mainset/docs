# Prose

## Example

```html preview
<div class="ms-prose">
  <h3>Install</h3>
  <p>
    Add the package, then <a href="#example">import the styles</a>. Press
    <kbd>⌘K</kbd> to search.
  </p>
  <ul>
    <li>Plain HTML: <code>styles/index.css</code></li>
    <li>A bundler: <code>import 'styles/index.css'</code></li>
  </ul>
  <blockquote>One stylesheet styles every element.</blockquote>
</div>
```

## Usage

```html
<article class="ms-prose">
  <h2>Install</h2>
  <p>Add the package, then <a href="/docs/usage">import the styles</a>.</p>
</article>
```

`ms-prose` styles rich text whose markup has no classes, like rendered markdown or CMS content:

- an even flow of blocks (`--ms-prose-flow-space`)
- headings set apart from the section above
- lists, quotes, rules and images
- inline code, keyboard keys (`<kbd>`) and links in the `ms-code`, `ms-keyboard-key` and `ms-link` look

Only class-less lists and links are styled, so a component inside (an `ms-table`, a live
example) keeps its own look. Its text blocks (paragraphs, lists, headings, quotes) stop at
`--ms-text-readable-width`, about 70 characters, the longest comfortable line for reading;
tables, code and images keep the full width. This page's text is an `ms-prose`.
