# Date picker and calendar

A field for a day or a period, and the calendar its button opens.

> [!NOTE]
> The calendar and reading the typed date are script: this is the markup alone. The working one is on the [Design system page](/en/docs/ui-core/design-system#numbers-and-dates).

## Example

```html preview
<div
  class="ms-grid ms-grid--display-grid ms-grid--columns-1 ms-grid--columns@md ms-layout ms-layout--gap-size-base"
  style="--ms-grid-columns-at-md: repeat(2, minmax(0, 1fr))"
>
  <div class="ms-field">
    <label class="ms-label" for="date-picker-1">Due date</label>
    <div class="ms-control ms-control--size-base ms-input-group">
      <input
        class="ms-control ms-control--size-base ms-input"
        type="text"
        autocomplete="off"
        inputmode="numeric"
        placeholder="DD/MM/YYYY"
        id="date-picker-1"
        value="14/01/2027"
      />
      <span class="ms-input-group__frame" aria-hidden="true"></span>
      <span class="ms-input-group__end">
        <button
          class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-xs ms-button ms-button--icon"
          aria-label="Choose a date"
          aria-haspopup="dialog"
          aria-expanded="false"
          type="button"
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
            <path
              d="M4 3h8a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 12 13H4a1.5 1.5 0 0 1-1.5-1.5v-7A1.5 1.5 0 0 1 4 3ZM2.5 6.5h11M5.5 1.75V4M10.5 1.75V4"
            />
          </svg>
        </button>
      </span>
    </div>
  </div>
  <div class="ms-field">
    <label class="ms-label" for="date-picker-2">Billing period</label>
    <div class="ms-control ms-control--size-base ms-input-group">
      <input
        class="ms-control ms-control--size-base ms-input"
        type="text"
        autocomplete="off"
        placeholder="DD/MM/YYYY – DD/MM/YYYY"
        id="date-picker-2"
        value="01/01/2027 – 31/01/2027"
      />
      <span class="ms-input-group__frame" aria-hidden="true"></span>
      <span class="ms-input-group__end">
        <button
          class="ms-background ms-border ms-surface ms-surface--hover-all ms-control ms-control--size-xs ms-button ms-button--icon"
          aria-label="Choose dates"
          aria-haspopup="dialog"
          aria-expanded="false"
          type="button"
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
            <path
              d="M4 3h8a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 12 13H4a1.5 1.5 0 0 1-1.5-1.5v-7A1.5 1.5 0 0 1 4 3ZM2.5 6.5h11M5.5 1.75V4M10.5 1.75V4"
            />
          </svg>
        </button>
      </span>
    </div>
  </div>
</div>
```

## Usage

A month to choose a day or a range from. Your script fills the grid, moves the focus and sets the
states; the styles draw them.

```html
<div class="ms-calendar" role="group" aria-label="Period">
  <div class="ms-calendar__header">
    <span class="ms-calendar__title" id="month" aria-live="polite">
      December 2026
    </span>
    <!-- buttonRecipe({ btnIsIcon: true, ctlSize: 'sm' }); the next one has `--end` -->
    <button type="button" aria-label="Previous month" …>
      <span class="ms-calendar__arrow ms-calendar__arrow--start"></span>
    </button>
    …
  </div>
  <table class="ms-calendar__grid" role="grid" aria-labelledby="month">
    <thead>
      <tr>
        <th class="ms-calendar__weekday" scope="col" aria-label="Monday">M</th>
        …
      </tr>
    </thead>
    <tbody>
      <tr>
        <td
          class="ms-calendar__cell"
          role="gridcell"
          aria-selected="true"
          data-range="start"
        >
          <button
            type="button"
            class="ms-calendar__day"
            tabindex="0"
            aria-label="Thursday, December 10, 2026"
          >
            10
          </button>
        </td>
        …
      </tr>
    </tbody>
  </table>
</div>
```

- On a cell: `aria-selected="true"` selects its day; `data-range` (`start`, `middle`, `end`) draws
  the band of a range. Set `aria-selected` on every day of it; a range of one day has no
  `data-range`.
- On a day: `aria-current="date"` is today (a dot), `data-outside` a day of another month,
  `aria-disabled="true"` one that can't be chosen.
- Six rows whatever the month, so a panel around it keeps its height.
- Customize: `--ms-calendar-*` [tokens](../../02-theming/component-tokens.md#calendar), e.g.
  `--ms-calendar-day-size`.

A date picker is an [input group](./input-group.md) with a calendar button at its end, and a panel:

```html
<div class="ms-popover ms-date-picker" role="dialog" aria-label="Choose dates">
  <div class="ms-date-picker__presets" role="group" aria-label="Presets">
    <button type="button" class="ms-date-picker__preset" aria-pressed="true">
      Last 30 days
    </button>
    …
  </div>
  <div class="ms-calendar" …>…</div>
</div>
```

The presets stand beside the calendar, on a phone over it.
