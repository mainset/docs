# Table

## Example

```html preview
<div
  class="ms-table-wrapper ms-table-wrapper--framed"
  tabindex="0"
  role="region"
  aria-label="Invoices"
>
  <table class="ms-table ms-table--hoverable ms-table--size-sm">
    <thead>
      <tr>
        <th class="ms-table__cell" scope="col" aria-sort="ascending">
          <button class="ms-table__sort" type="button">
            Invoice<span class="ms-table__sort-icon" aria-hidden="true"></span>
          </button>
        </th>
        <th class="ms-table__cell" scope="col">Customer</th>
        <th class="ms-table__cell ms-table__cell--align-end" scope="col">
          Amount
        </th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th class="ms-table__cell" scope="row">INV-001</th>
        <td class="ms-table__cell">Ada Lovelace</td>
        <td class="ms-table__cell ms-table__cell--align-end">1,250.00</td>
      </tr>
      <tr aria-selected="true">
        <th class="ms-table__cell" scope="row">INV-002</th>
        <td class="ms-table__cell">Alan Turing</td>
        <td class="ms-table__cell ms-table__cell--align-end">310.50</td>
      </tr>
      <tr>
        <th class="ms-table__cell" scope="row">INV-003</th>
        <td class="ms-table__cell">Grace Hopper</td>
        <td class="ms-table__cell ms-table__cell--align-end">89.99</td>
      </tr>
    </tbody>
  </table>
</div>
```

## Usage

```html
<div class="ms-table-wrapper" tabindex="0" role="region" aria-label="Invoices">
  <table class="ms-table ms-table--hoverable ms-table--size-sm">
    <thead>
      <tr>
        <th class="ms-table__cell" scope="col" aria-sort="ascending">
          <button class="ms-table__sort" type="button">
            Invoice<span class="ms-table__sort-icon" aria-hidden="true"></span>
          </button>
        </th>
        <th class="ms-table__cell ms-table__cell--align-end" scope="col">
          Amount
        </th>
      </tr>
    </thead>
    <tbody>
      <tr aria-selected="true">
        <th class="ms-table__cell" scope="row">INV-001</th>
        <td class="ms-table__cell ms-table__cell--align-end">1,250.00</td>
      </tr>
    </tbody>
  </table>
</div>
```

The wrapper scrolls a table wider than its container (and, with a `max-block-size`, taller: then
`ms-table--sticky-header` keeps the header row in view). Modifiers: `--size-{sm|base|lg}`
(density), `--striped`, `--hoverable`, `--bordered` (lines between columns too).
`ms-table-wrapper--framed` (`tblIsFramed`) puts a rounded frame on the wrapper, whose overflow clips
the header's corners; a grid with lines on every side is both. A visible `<caption>` in a frame sits
at the cells' padding. A caption that only names the table for screen readers is
`<caption class="ms-visually-hidden">`, so it takes no room.
`ms-table__cell--align-{start|center|end}` aligns a column; `end` is the one for numbers: tabular
figures, on one line.
A selected row is `tr[aria-selected="true"]`, in the current tone.

```html
<div class="ms-table-wrapper ms-table-wrapper--framed">
  <table class="ms-table ms-table--stacked-below-md" role="table">
    <thead role="rowgroup">
      <tr role="row">
        <th class="ms-table__cell" role="columnheader" scope="col">Release</th>
        <th class="ms-table__cell" role="columnheader" scope="col">Started</th>
        <th class="ms-table__cell" role="columnheader" scope="col">
          <span class="ms-visually-hidden">Actions</span>
        </th>
      </tr>
    </thead>
    <tbody role="rowgroup">
      <tr role="row">
        <th class="ms-table__cell" role="rowheader" scope="row">
          Retry failed card payments
        </th>
        <td class="ms-table__cell" role="cell" data-label="Started">
          <div class="ms-table__value">1 hour ago</div>
        </td>
        <td class="ms-table__cell" role="cell">
          <button class="… ms-button">Redeploy</button>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

`--stacked-below-{sm|md|lg}` is for a table that doesn't fit a phone: below that breakpoint every row
is a block. Its row header (or its first cell) is the title; the last cell, without a `data-label`,
sits at the end of the title (the actions); every other cell is a line, its `data-label` in a column
`--ms-table-stacked-label-width` wide and its `__value` beside it. An empty cell takes no line, a cell
across the table (`colspan`) takes the whole width. The header row is visually hidden; a column's name shows only
while the keyboard is on its sort button.
Write the roles: a changed `display` takes a table's own semantics away.

Sorting: the header label is a `__sort` button; only the sorted column has `aria-sort`, which
turns its `__sort-icon` into a chevron up (`ascending`) or down (`descending`). Sorting the rows
is yours.

A row to select starts with a `__selection` cell: its checkbox in a label with room around it.

```html
<tr role="row" aria-selected="true">
  <td class="ms-table__selection ms-table__cell" role="cell">
    <label class="ms-table__selection-target" data-label="Select INV-001">
      <span class="ms-checkbox">
        <input
          class="ms-checkbox__input"
          type="checkbox"
          aria-label="Select INV-001"
          checked
        />
        <svg class="ms-checkbox__icon">…</svg>
      </span>
    </label>
  </td>
  <th class="ms-table__cell" role="rowheader" scope="row">INV-001</th>
</tr>
```

The same cell as a `th` in the header selects all rows (`indeterminate` while some are). A stacked
table keeps it on the page, with its `data-label` beside it.
