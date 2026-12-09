# Usage and Integration

Nicolabz Design System provides shared CSS tokens and components, light and dark
themes, and a framework-independent Lucide SVG sprite. Interactive helpers have
no runtime dependencies and are optional. The package is private and is not
published to the public npm registry.

## Installation

Install a tagged release or commit from GitHub and keep the lockfile in the
consuming application:

```sh
npm install "github:Diuxx/nicolabz-design-system#REF"
```

Replace `REF` with a verified tag or commit SHA. The package exports
`theme.css`, `components.css`, `tables.css`, `typography.css`, `decorations.css`, `icons.css`,
`icons.svg`, `theme.js`, `components.js`, `calendar.js`, and `layout.css`.

## CSS and Theme

Import the required styles through the application's bundler:

```js
import "@nicolabz/design-system/theme.css";
import "@nicolabz/design-system/components.css";
import "@nicolabz/design-system/icons.css";
```

`typography.css` and `decorations.css` are optional. In Angular, add global
styles through the build configuration rather than importing them per
component. `theme.js` accesses `window` and `document`; run it only in the
browser. For static HTML, load it synchronously in `<head>` if the theme should
be applied before first paint.

## Application layout

To adopt the Pécule-inspired application layout, also load the following
after theme and component styles:

```js
import "@nicolabz/design-system/typography.css";
import "@nicolabz/design-system/decorations.css";
import "@nicolabz/design-system/layout.css";
```

Use `class="nz-base"` on the body and the shared shell, navigation,
profile/settings disclosure and page structures described in
[APP-SHELL.md](APP-SHELL.md) and [PAGE-PATTERNS.md](PAGE-PATTERNS.md).
The [shell demo](../demo/app-shell.html) and [pattern demo](../demo/page-patterns.html)
show real markup with no framework dependency. The layout stylesheet is opt-in;
existing applications are unaffected unless they adopt its classes.

Initialize the theme action with
`window.nicolabzTheme.initializeToggle(button)` after mounting the markup;
call the returned cleanup function on unmount. Load `theme.js` once before paint.
Initialize the settings disclosure using the existing dropdown helper.

## Using Icons

Serve `src/icons/icons.svg` as a static asset in the consuming application.
Copy it into the application's public assets directory (for example
`assets/nicolabz/icons.svg`) and reference its URL from any framework or plain
HTML:

```html
<svg class="nz-icon" aria-hidden="true">
  <use href="/assets/nicolabz/icons.svg#search"></use>
</svg>
```

The curated names are grouped in [`tokens/icons.json`](../tokens/icons.json);
all are shown in the component gallery.

Icons inherit `currentColor`. `.nz-icon` defaults to 20px; `.nz-icon-sm` and
`.nz-icon-lg` use 16px and 24px. Decorative icons should use
`aria-hidden="true"`. Give a meaningful standalone icon an accessible name:

```html
<svg class="nz-icon" role="img" aria-labelledby="search-icon-title">
  <title id="search-icon-title">Search</title>
  <use href="/assets/nicolabz/icons.svg#search"></use>
</svg>
```

No icon runtime or framework wrapper is required. Native `<svg>` and `<use>`
work in HTML, Angular, React, Vue, Eleventy, and other environments that serve
the sprite and allow same-origin SVG references.

## Components and Accessibility

Use the `nz-` prefix for new integrations. The component catalog is
[`tokens/components.json`](../tokens/components.json), and examples are shown
in the [component gallery](../demo/index.html). Associate form labels with
their controls, use native `disabled` and `readonly` attributes, and connect
validation messages using `aria-invalid` and `aria-describedby`.

### Ghost buttons, list rows and badges

Use one appearance modifier with `.nz-button`: primary, secondary, or
`.nz-button-ghost`. Ghost buttons have no resting border or background; they
are suited to low-emphasis actions, including icon buttons. They retain the
shared focus, disabled, loading and size behavior.

Compose a full-width data row with
`.nz-button.nz-button-secondary.nz-list-row`. Contents are left-aligned and
distributed between the two edges. Add a shared size modifier if necessary.
Use a native button for an action, `disabled` when unavailable, and
`aria-pressed="true|false"` only when the row actually toggles selection.
Keep the accessible name stable and provide a visible selection indicator.
Update the pressed state in the consuming application. Do not nest buttons,
links or other interactive elements inside the row; use separate controls
when a data item has independent actions.

```html
<button class="nz-button nz-button-ghost nz-control-sm" type="button">Today</button>
<button class="nz-button nz-button-secondary nz-list-row" type="button" aria-pressed="true">
  <span>Reports</span><span aria-hidden="true">Selected</span>
</button>
<span class="nz-badge nz-badge-warning">Attention required</span>
```

Badges are static indicators: use `.nz-badge` alone for neutral status or
combine it with `.nz-badge-success`, `.nz-badge-warning`, `.nz-badge-error`,
or `.nz-badge-info`. Use meaningful visible text; do not communicate status
through color alone. Warning and error have separate semantic theme tokens.

### Progress

For a single determinate value, use native `<progress class="nz-progress">`
with a label and valid `value` and `max`. Show the value in visible text.

```html
<label for="upload-progress">Files imported (6/10)</label>
<progress class="nz-progress" id="upload-progress" value="6" max="10">60%</progress>
```

For two values on the same scale, use `.nz-progress.nz-progress-dual`. The
hatched forecast is behind the solid actual fill, so the two are distinguishable
without relying on color alone. Both start at zero; they are overlaid, not added.

```html
<span id="project-progress-label">Project completion</span>
<div class="nz-progress nz-progress-dual" role="progressbar"
     aria-labelledby="project-progress-label" aria-valuemin="0" aria-valuemax="100"
     aria-valuenow="45" aria-valuetext="45% complete, 75% forecast"
     style="--nz-progress-value: 45%; --nz-progress-forecast: 75%;">
  <span class="nz-progress-forecast" aria-hidden="true"></span>
  <span class="nz-progress-fill" aria-hidden="true"></span>
</div>
<p>Complete: 45% · Forecast: 75% · Target: 100%</p>
```

Set the two custom properties to percentages calculated from the same
positive maximum. The stylesheet clips visual fills to 0–100%; the actual
fill is always in front, including when actual exceeds forecast. If forecast
is below actual, its value remains available in the text. Do not use the visual
clamp as input validation: the application must validate numeric values,
keep `aria-valuenow` in range, and update the CSS, accessible value text and
visible labels together. This component does not compute forecasts or domain
metrics itself. Use the existing spinner for indeterminate loading.

### Alerts, dialogs and notifications

Combine `.nz-alert` with `.nz-alert-info`, `.nz-alert-success`,
`.nz-alert-warning`, or `.nz-alert-error`. Include a text label so the meaning
does not depend on color. For dynamically inserted urgent errors, use an
appropriate live region; do not make every static alert assertive.

Use `<dialog class="nz-dialog" aria-labelledby="dialog-title">` with a visible
heading and open it with `showModal()`. A `<form method="dialog">` can provide
close and confirmation buttons; inspect `dialog.returnValue` in the `close`
event. For forms that submit data, validate and submit normally before closing
the dialog. Native modal behavior handles focus containment and Escape. Return
focus to the opening control if it is still available.

Load `components.js` as a browser script for its optional helpers:

```html
<script src="/assets/nicolabz/components.js" defer></script>
<div id="notifications" role="status" aria-live="polite" tabindex="-1"></div>
```

With a browser bundler, import `@nicolabz/design-system/components.js` instead.
This script attaches its API to `window` and must not run during server-side
rendering.

```js
const region = document.getElementById("notifications");
const dismiss = window.nicolabzComponents.showToast(region, "Saved", {
  duration: 0,
  dismissLabel: "Dismiss"
});
// Call dismiss() to remove it programmatically.
```

`duration` is in milliseconds; zero (the default) keeps the toast until
dismissed. The helper adds a dismissal button and treats the message as text.
Use a persistent toast for important information or actions so users have
enough time to read it. The live region must exist before a toast is inserted
and be focusable to receive focus if its dismissal button had focus.

### Form controls, loading and icon buttons

By default, buttons, form inputs, selects, tabs, and other shared controls use a 40px
minimum height, increasing to at least 44px for coarse pointers. The values come from
`--control-height` and `--control-touch-height`. Long text and larger fonts may
increase the rendered height.

Apply one optional size modifier directly to a button or icon button, or to a
single-line input or select inside `.nz-form-panel`. Sizes use shared height and spacing
tokens; button colors, states and form semantics remain unchanged.

| Modifier | Minimum height | Intended use |
| --- | --- | --- |
| `.nz-control-sm` | `--control-height-sm` (32px) | Dense tables, filters and compact actions |
| `.nz-control-md` | `--control-height` (40px) | Default forms and actions; omitting the class is equivalent |
| `.nz-control-lg` | `--control-height-lg` (48px) | Prominent actions and key input fields |

Use matching sizes for related controls. On coarse pointers the small and medium
minimum heights become 44px, while large remains at least 48px. Icon buttons
also adapt their width. The size modifiers do not replace the textarea, checkbox,
radio, tab or switch layout.

```html
<div class="nz-form-panel">
  <label class="nz-field-label" for="query">Search</label>
  <input class="nz-control-sm" id="query" type="search">
  <button class="nz-button nz-button-primary nz-control-sm" type="button">Search</button>
</div>
```

Use `.nz-field-label` on a field label for consistent spacing. Fields in an
`.nz-form-panel` remain full width; add `.nz-form-panel-compact` to the panel
when a short field, such as a position selector, should use a narrower width.
Use `.nz-control-row` to align related controls and wrap them on small screens.

Use `<label class="nz-switch"><input type="checkbox" role="switch"> …</label>`
for a switch. Native checkbox state and `disabled` remain available. Use
`<input class="nz-radio" type="radio">` in a labelled `<fieldset>` with a
shared `name`. Use `.nz-choice` on a wrapping label to align a checkbox or
radio with its text and provide a larger interaction target. Native keyboard
and form behavior apply.

Place `.nz-spinner` inside a `.nz-loading` status with a text label and mark
the spinner `aria-hidden="true"`. The optional `.nz-spinner-sm` and
`.nz-spinner-lg` classes provide smaller and larger sizes. Mark decorative
`.nz-skeleton` placeholders as hidden from
assistive technology and provide a loading status. Reduced-motion preferences
disable spinner animation.

Combine `.nz-button`, a button variant, and `.nz-icon-button`; provide an
accessible name on the button and hide its decorative SVG from assistive
technology. Native `disabled` is supported.

### Segmented control and calendar

Use a segmented control for a small group of mutually exclusive choices,
not for navigating unrelated pages. It uses native radio buttons and needs
no script. Each group has a unique radio name and an accessible legend.

```html
<fieldset class="nz-segmented-control">
  <legend class="nz-segmented-legend">Display</legend>
  <label><input type="radio" name="display" value="list" checked><span>List</span></label>
  <label><input type="radio" name="display" value="grid"><span>Grid</span></label>
</fieldset>
```

The optional calendar helper generates a standalone date selector from an
empty container. It does not own application state or require a dialog.
Load the shared theme and component CSS, then load `calendar.js` as a
browser script (or import `@nicolabz/design-system/calendar.js` in the
browser).

```html
<div class="nz-calendar" id="date-picker"></div>
<script src="/assets/nicolabz/calendar.js" defer></script>
```

Initialize after the DOM and script are ready:

```js
const element = document.querySelector("#date-picker");
const picker = window.nicolabzCalendar.initializeCalendar(element, {
  locale: "en-GB",
  mode: "week",
  value: "2026-12-09",
  min: "1900-01-01",
  max: "2100-12-31"
});
element.addEventListener("nz-calendar-change", (event) => {
  // event.detail.value is a civil ISO date, not a UTC timestamp.
  console.log(event.detail.value);
});
```

- Default view is week; month view uses six Monday-first rows to keep the
  layout stable. Previous/next moves by the visible period. Month and year
  selectors jump directly without changing the selected value; the day
  is clamped when the target month is shorter. Today selects the current
  local civil date.
- `value` is an ISO date (YYYY-MM-DD) or null. If omitted there is no
  selection; browsing starts today (clamped to bounds). Set `min`/`max`
  to valid ordered ISO dates in years 0002–9998; defaults are 1900–2100.
  Dates outside bounds are disabled. `today` can be overridden with an ISO
  date for deterministic tests.
- Labels are localized in French/English by default from `locale`; use
  `labels` to override week, month, year, today, previous, next and view.
  Weekday, month and full date names follow the locale using Gregorian
  dates. The selected date, today and adjacent-month dates are distinct.
- The grid uses a single tab stop. Arrow keys move by day/week, Home/End
  move to the start/end of the week, Page Up/Down moves by month, and
  Shift+Page Up/Down moves by year. Enter/Space selects the focused day.
  Native radio/select keyboard interaction remains available.
- `getValue()`, `setValue(isoOrNull)`, `getMode()`, `setMode("week"|"month")`
  and `destroy()` are returned. Programmatic changes do not emit user-selection
  events; user selection emits only when the value changes. Reinitializing
  the same container returns its existing instance. Call `destroy()` when
  unmounting if the container will be reused.
- The calendar is fluid; on exceptionally narrow touch containers the grid
  scrolls locally to preserve 44px targets. The consuming application
  controls selection persistence, business rules and optional dialog opening
  or closing. Do not copy date logic into each consuming app.

### Tabs and disclosure controls

Tabs are progressively enhanced: before initialization all panels remain
visible. Provide uniquely identified buttons and panels as follows, then call
the helper once after inserting the markup:

```html
<div class="nz-tabs" id="settings-tabs">
  <div class="nz-tab-list" aria-label="Settings">
    <button class="nz-tab" id="tab-general" type="button" aria-controls="panel-general">General</button>
    <button class="nz-tab" id="tab-security" type="button" aria-controls="panel-security">Security</button>
  </div>
  <div class="nz-tab-panel" id="panel-general" tabindex="0">General settings</div>
  <div class="nz-tab-panel" id="panel-security" tabindex="0">Security settings</div>
</div>
```

```js
window.nicolabzComponents.initializeTabs(document.getElementById("settings-tabs"));
```

The helper sets tab roles and selection, hides inactive panels, and supports
Left/Right, Home and End. Set `aria-selected="true"` on the initial enabled tab
if it is not the first. Disabled tabs are skipped. Initialize only once per
element. The tab list needs an accessible label.

Use `<details class="nz-accordion"><summary>…</summary><div>…</div></details>`
for an accordion. A `.nz-dropdown` is also a native `<details>` disclosure with
a `<summary>` and a `.nz-dropdown-panel` containing ordinary links or buttons.
It is not an ARIA menu: use normal Tab navigation, not menu arrow-key behavior.
Call `initializeDropdown(details)` once to close it on Escape or an outside
click. The summary remains available without JavaScript.
Selecting an enabled action also closes the disclosure.

### Tables, pagination and tooltips

Wrap a `.nz-table` in a focusable `.nz-table-container` with `role="region"` and
an accessible label for keyboard scrolling, name the table with a `caption`
or `aria-label`, and identify
header cells with `scope`. Add `.nz-table-compact` for denser rows and
`.nz-table-sticky` to keep column headings visible when the container has a
constrained height. Use `.nz-table-align-end` on numeric cells and
`.nz-table-group` on group rows. Table styles are included by `components.css`;
`tables.css` is also available separately when only tables are needed.
Applications decide the container's height and column widths.
Use `.nz-pagination` on a
labelled `<nav>`, links for actual page URLs, and `aria-current="page"` for the
current page. Applications are responsible for fetching and rendering data.

Sorting and filtering are opt-in. Add `data-sortable` to enable buttons on
column headers, and/or `data-filterable` to add a labelled search field that
matches text across the table's rows. `components.js` automatically initializes
opted-in tables already in the document when it loads:

```html
<table id="projects" class="nz-table" data-sortable data-filterable>
  <thead>
    <tr><th scope="col">Project</th><th scope="col" data-sort-type="number">Hours</th></tr>
  </thead>
  <tbody>
    <tr><td>Design system</td><td>12</td></tr>
    <tr><td>Documentation</td><td>4</td></tr>
  </tbody>
</table>
```

Sorting uses a locale-aware comparison by default; add
`data-sort-type="number"` to a `scope="col"` header when its cells contain
plain numbers. If neither opt-in attribute is present, the table is unchanged.
For tables added after `components.js` has initialized, call
`window.nicolabzComponents.initializeTable(table)` after inserting them.

For a tooltip, use a focusable trigger with `aria-describedby` referencing a
unique `.nz-tooltip-text` element with `role="tooltip"`, inside `.nz-tooltip`.
Call `initializeTooltip(container)` once to support dismissal with Escape.
Keep tooltip content short and non-interactive; essential information should
not be available only on hover. The tooltip also appears on keyboard focus and
can be toggled by activating the trigger.

## Development

Node.js 18+ is required. `lucide-static` is a development dependency used only
to generate the curated sprite and is not required by consuming applications.

```sh
npm install
npm run build          # Generate theme tokens and the Lucide sprite
npm run build:icons    # Regenerate the sprite and copy its license
npm run check          # Check generated assets without writing files
npm test               # Run the test suite
```

To add an icon, update a group in
[`tokens/icons.json`](../tokens/icons.json), then run
`npm run build:icons`. The generated `src/icons/icons.svg` and
`src/icons/LICENSE` must not be edited manually. Lucide attribution and license
terms are retained in the generated sprite and [`src/icons/LICENSE`](../src/icons/LICENSE).

## Limitations

Native select option menus and external SVG `<use>` references have browser and
deployment-specific behavior. Serve the sprite from the application's origin
and test in the target browsers. Dialogs require native `<dialog>` support.
Tooltips and dropdowns do not automatically reposition near viewport edges.
The gallery demonstrates local interactions
only; the design system does not provide application backends or
framework-specific components.
