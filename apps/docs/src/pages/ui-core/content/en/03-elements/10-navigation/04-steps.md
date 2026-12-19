# Steps

Where a person is in a short flow, such as a wizard or an onboarding: numbered steps in a row,
joined by a line.

## Example

```html preview
<ol class="ms-steps" aria-label="Setup">
  <li class="ms-steps__item" data-state="complete">
    <span class="ms-steps__marker" aria-hidden="true"
      ><svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M3.5 8.5l3 3 6-7" /></svg
    ></span>
    <span class="ms-steps__label">Your name</span
    ><span class="ms-visually-hidden">, completed</span>
  </li>
  <li class="ms-steps__item" data-state="current" aria-current="step">
    <span class="ms-steps__marker" aria-hidden="true">2</span>
    <span class="ms-steps__label">Your workspace</span>
  </li>
  <li class="ms-steps__item" data-state="upcoming">
    <span class="ms-steps__marker" aria-hidden="true">3</span>
    <span class="ms-steps__label">Your first app</span>
  </li>
</ol>
```

## Usage

```html
<ol class="ms-steps" aria-label="Setup">
  <li class="ms-steps__item" data-state="complete">
    <span class="ms-steps__marker" aria-hidden="true"><svg>…check</svg></span>
    <span class="ms-steps__label">Your name</span>
    <span class="ms-visually-hidden">, completed</span>
  </li>
  <li class="ms-steps__item" data-state="current" aria-current="step">
    <span class="ms-steps__marker" aria-hidden="true">2</span>
    <span class="ms-steps__label">Your workspace</span>
  </li>
</ol>
```

- `data-state` on each item: `complete`, `current` or `upcoming`. The current one also has
  `aria-current="step"`.
- The markers are `aria-hidden`: the list says the order, `aria-current` the current step, and a
  visually hidden word the completed ones.
- The complete steps and the lines after them take the tone (`ms-tone-*` on the list re-colors
  them).
- The labels truncate, so keep them to a few words.

The flow's state is yours: the classes only draw it. In React it's `<Steps stpCurrent={2}>` with
`<Steps.Item>` children
([`@mainset/react`](https://github.com/mainset/ui-stack/blob/main/packages/react/docs/components.md#steps)).
