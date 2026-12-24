# Timeline

Events one under the other, in order.

## Example

```html preview
<ol class="ms-timeline" aria-label="Delivery">
  <li class="ms-timeline__item ms-timeline__item--toned ms-tone-success">
    <span class="ms-timeline__marker" aria-hidden="true"></span>
    <div class="ms-timeline__content">
      <p class="ms-timeline__title">Delivered</p>
      <time class="ms-timeline__time" datetime="2026-12-21T10:00:06Z">
        10:00:06
      </time>
      <div class="ms-timeline__detail">Accepted by mx.example.com</div>
    </div>
  </li>
  <li class="ms-timeline__item">
    <span class="ms-timeline__marker" aria-hidden="true"></span>
    <div class="ms-timeline__content">
      <p class="ms-timeline__title">Sent</p>
      <time class="ms-timeline__time" datetime="2026-12-21T10:00:04Z">
        10:00:04
      </time>
    </div>
  </li>
</ol>
```

## Usage

```html
<ol class="ms-timeline" aria-label="Delivery">
  <li class="ms-timeline__item">
    <span class="ms-timeline__marker" aria-hidden="true"></span>
    <div class="ms-timeline__content">
      <p class="ms-timeline__title">Sent</p>
      <time class="ms-timeline__time" datetime="2026-12-21T10:00:04Z">
        10:00:04
      </time>
    </div>
  </li>
  <li class="ms-timeline__item ms-timeline__item--toned ms-tone-success">
    <span class="ms-timeline__marker" aria-hidden="true"></span>
    <div class="ms-timeline__content">
      <p class="ms-timeline__title">Delivered</p>
      <time class="ms-timeline__time" datetime="2026-12-21T10:00:06Z">
        10:00:06
      </time>
      <div class="ms-timeline__detail">Accepted by mx.example.com</div>
    </div>
  </li>
</ol>
```

Events one under the other, in order (a message's delivery, an audit log): a round marker at the
inline start, a line from each marker to the next, the title with its time beside it (under it
when there's no room) and an optional detail below. `__item--toned` with a tone (`ms-tone-success`,
`ms-tone-error`…) colors the marker; without it the marker is neutral. The marker is decorative
(`aria-hidden`): the title says what happened ("Bounced", not only a red dot). The time is a
`<time datetime>`, so it's machine-readable whatever its text. For where someone is in a flow (a
wizard), use [Steps](../10-navigation/steps.md). Tokens: `--ms-timeline-*`.
